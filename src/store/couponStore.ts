import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PERSONALITY_MATCHED_COUPONS, PersonalityCoupon } from '../data/personalityMatchedCoupons';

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
        const coupon = get().availableCoupons.find(c => c.id === couponId);
        if (!coupon) return false;
        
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
        
        return true;
      },
      
      redeemCoupon: (couponId, notes) => {
        set(state => ({
          redeemedCoupons: state.redeemedCoupons.map(coupon =>
            coupon.id === couponId
              ? { ...coupon, redeemed: true, redemptionDate: new Date(), redemptionNotes: notes }
              : coupon
          )
        }));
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
        set({ selectedCategory: category });
      },
      
      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },
      
      rateCouponFulfillment: (couponId, rating) => {
        set(state => ({
          redeemedCoupons: state.redeemedCoupons.map(coupon =>
            coupon.id === couponId
              ? { ...coupon, fulfillmentRating: rating }
              : coupon
          )
        }));
      }
    }),
    {
      name: 'coupon-storage',
      version: 1
    }
  )
);