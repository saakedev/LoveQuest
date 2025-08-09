import { useCurrencyStore } from '../store/currencyStore';
import { useCouponStore } from '../store/couponStore';

export const useCouponPurchase = () => {
  const { spendCoins, canAfford } = useCurrencyStore();
  const { purchaseCoupon, availableCoupons } = useCouponStore();
  
  const handleCouponPurchase = (couponId: string) => {
    const coupon = availableCoupons.find(c => c.id === couponId);
    if (!coupon) {
      return {
        success: false,
        error: 'Coupon not found'
      };
    }
    
    if (!canAfford(coupon.cost)) {
      const shortfall = coupon.cost - useCurrencyStore.getState().balance;
      return {
        success: false,
        error: `Not enough coins, sweetheart! You need ${shortfall} more coins. Complete some quests to earn them! 💕`
      };
    }
    
    const success = spendCoins(coupon.cost, coupon.title, `Purchased coupon: ${coupon.title}`);
    
    if (success) {
      purchaseCoupon(couponId);
      return {
        success: true,
        error: null,
        coupon
      };
    }
    
    return {
      success: false,
      error: 'Purchase failed. Please try again.'
    };
  };
  
  return { 
    handleCouponPurchase, 
    canAfford,
    availableCoupons: useCouponStore(state => state.getAvailableCoupons()),
    redeemedCoupons: useCouponStore(state => state.getRedeemedCoupons())
  };
};