import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PERSONALITY_MATCHED_COUPONS, PersonalityCoupon } from '../data/personalityMatchedCoupons';
import { logger } from '../utils/logger';

// Use the enhanced PersonalityCoupon interface
export interface Coupon extends PersonalityCoupon {}

export interface RedeemedCoupon extends Coupon {
  purchaseDate: Date;
  redeemed: boolean;
  redemptionDate?: Date;
  redemptionNotes?: string;
  fulfillmentRating?: number; // 1-5 stars
}

export interface CouponState {
  availableCoupons: Coupon[];
  redeemedCoupons: RedeemedCoupon[];
  selectedCategory: string | null;
  searchQuery: string;
  
  // Actions
  purchaseCoupon: (couponId: string) => boolean;
  redeemCoupon: (couponId: string, notes?: string) => void;
  getAvailableCoupons: () => Coupon[];
  getCouponsByCategory: (category: string) => Coupon[];
  getRedeemedCoupons: () => RedeemedCoupon[];
  setSelectedCategory: (category: string | null) => void;
  setSearchQuery: (query: string) => void;
  rateCouponFulfillment: (couponId: string, rating: number) => void;
}

// Use personality-matched coupons
const INITIAL_COUPONS: Coupon[] = PERSONALITY_MATCHED_COUPONS;

export const useCouponStore = create<CouponState>()(
  persist(
    (set, get) => ({
      availableCoupons: INITIAL_COUPONS,
      redeemedCoupons: [],
      selectedCategory: null,
      searchQuery: '',
      
      purchaseCoupon: (couponId) => {
        const operationId = logger.performanceStart('purchaseCoupon', { couponId });
        
        const coupon = get().availableCoupons.find(c => c.id === couponId);
        if (!coupon) {
          logger.warn('COUPON_STORE', `Attempted to purchase non-existent coupon: ${couponId}`, {
            couponId,
            availableCouponIds: get().availableCoupons.map(c => c.id)
          });
          
          logger.performanceEnd(operationId, 'purchaseCoupon', {
            success: false,
            reason: 'coupon_not_found'
          });
          
          return false;
        }
        
        logger.info('COUPON_STORE', `Purchasing coupon: "${coupon.title}"`, {
          couponId,
          couponTitle: coupon.title,
          cost: coupon.cost,
          category: coupon.category,
          personalityMatch: coupon.personalityMatch
        });
        
        // This will be handled by the useCouponPurchase hook
        // which integrates with the currency store
        const redeemedCoupon: RedeemedCoupon = {
          ...coupon,
          purchaseDate: new Date(),
          redeemed: false
        };
        
        set(state => ({
          redeemedCoupons: [...state.redeemedCoupons, redeemedCoupon]
        }));
        
        logger.couponPurchased(couponId, coupon.title, coupon.cost);
        
        logger.performanceEnd(operationId, 'purchaseCoupon', {
          success: true,
          couponTitle: coupon.title,
          cost: coupon.cost
        });
        
        return true;
      },
      
      redeemCoupon: (couponId, notes) => {
        const operationId = logger.performanceStart('redeemCoupon', { couponId });
        
        const coupon = get().redeemedCoupons.find(c => c.id === couponId);
        if (!coupon) {
          logger.warn('COUPON_STORE', `Attempted to redeem non-existent coupon: ${couponId}`, {
            couponId,
            redeemedCouponIds: get().redeemedCoupons.map(c => c.id)
          });
          
          logger.performanceEnd(operationId, 'redeemCoupon', {
            success: false,
            reason: 'coupon_not_found'
          });
          
          return;
        }
        
        if (coupon.redeemed) {
          logger.warn('COUPON_STORE', `Attempted to redeem already redeemed coupon: "${coupon.title}"`, {
            couponId,
            couponTitle: coupon.title,
            originalRedemptionDate: coupon.redemptionDate
          });
          
          logger.performanceEnd(operationId, 'redeemCoupon', {
            success: false,
            reason: 'already_redeemed'
          });
          
          return;
        }
        
        logger.info('COUPON_STORE', `Redeeming coupon: "${coupon.title}"`, {
          couponId,
          couponTitle: coupon.title,
          notes: notes || 'no notes',
          category: coupon.category
        });
        
        set(state => ({
          redeemedCoupons: state.redeemedCoupons.map(c =>
            c.id === couponId
              ? { ...c, redeemed: true, redemptionDate: new Date(), redemptionNotes: notes }
              : c
          )
        }));
        
        logger.couponRedeemed(couponId, coupon.title);
        
        logger.performanceEnd(operationId, 'redeemCoupon', {
          success: true,
          couponTitle: coupon.title,
          hasNotes: !!notes
        });
      },
      
      getAvailableCoupons: () => {
        const { availableCoupons, searchQuery } = get();
        if (!searchQuery) return availableCoupons;
        
        return availableCoupons.filter(coupon =>
          coupon.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          coupon.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
      },
      
      getCouponsByCategory: (category) => {
        return get().availableCoupons.filter(coupon => coupon.category === category);
      },
      
      getRedeemedCoupons: () => {
        return get().redeemedCoupons;
      },
      
      setSelectedCategory: (category) => {
        logger.debug('COUPON_STORE', `Category filter changed: ${category || 'all'}`, {
          previousCategory: get().selectedCategory,
          newCategory: category
        });
        
        logger.userAction('filter_category', 'CouponStore', {
          category,
          availableCouponsInCategory: category ? get().getCouponsByCategory(category).length : get().availableCoupons.length
        });
        
        set({ selectedCategory: category });
      },
      
      setSearchQuery: (query) => {
        logger.debug('COUPON_STORE', `Search query changed: "${query}"`, {
          previousQuery: get().searchQuery,
          newQuery: query,
          queryLength: query.length
        });
        
        logger.userAction('search_coupons', 'CouponStore', {
          query,
          queryLength: query.length
        });
        
        set({ searchQuery: query });
      },
      
      rateCouponFulfillment: (couponId, rating) => {
        const coupon = get().redeemedCoupons.find(c => c.id === couponId);
        
        logger.info('COUPON_STORE', `Rating coupon fulfillment: "${coupon?.title || couponId}" (${rating}/5 stars)`, {
          couponId,
          couponTitle: coupon?.title,
          rating,
          previousRating: coupon?.fulfillmentRating,
          category: coupon?.category
        });
        
        logger.userAction('rate_coupon', 'CouponStore', {
          couponId,
          rating,
          couponTitle: coupon?.title
        });
        
        set(state => ({
          redeemedCoupons: state.redeemedCoupons.map(c =>
            c.id === couponId
              ? { ...c, fulfillmentRating: rating }
              : c
          )
        }));
      }
    }),
    {
      name: 'coupon-storage',
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (state) {
          logger.dataLoaded('CouponStore', 'localStorage', 
            state.availableCoupons.length + state.redeemedCoupons.length
          );
          
          const categories = [...new Set(state.availableCoupons.map(c => c.category))];
          logger.storeInitialized(state.availableCoupons.length, categories);
          
          logger.info('COUPON_STORE', '🔄 Coupon store rehydrated from localStorage', {
            availableCoupons: state.availableCoupons.length,
            redeemedCoupons: state.redeemedCoupons.length,
            categories: categories.length,
            selectedCategory: state.selectedCategory,
            searchQuery: state.searchQuery
          });
        }
      }
    }
  )
);