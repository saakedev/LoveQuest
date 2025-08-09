import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, Heart, Clock, Star, ShoppingCart, Check } from 'lucide-react';
import { Coupon } from '../../store/couponStore';
import { useCouponPurchase } from '../../hooks/useCouponPurchase';

interface CouponCardProps {
  coupon: Coupon;
  onPurchase?: (coupon: Coupon) => void;
}

export const CouponCard: React.FC<CouponCardProps> = ({ coupon, onPurchase }) => {
  const { handleCouponPurchase, canAfford } = useCouponPurchase();
  const [isPurchasing, setIsPurchasing] = useState(false);
  
  const getCategoryColor = (category: Coupon['category']) => {
    switch (category) {
      case 'romantic': return 'text-pink-600 bg-pink-100';
      case 'quality-time': return 'text-blue-600 bg-blue-100';
      case 'acts-of-service': return 'text-green-600 bg-green-100';
      case 'intimate': return 'text-purple-600 bg-purple-100';
      case 'surprise': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };
  
  const getCategoryIcon = (category: Coupon['category']) => {
    switch (category) {
      case 'romantic': return '💕';
      case 'quality-time': return '⏰';
      case 'acts-of-service': return '🤝';
      case 'intimate': return '💋';
      case 'surprise': return '🎁';
      default: return '🎯';
    }
  };
  
  const handlePurchase = async () => {
    setIsPurchasing(true);
    
    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = handleCouponPurchase(coupon.id);
    
    if (result.success) {
      onPurchase?.(coupon);
    } else {
      // Show error message (could be improved with toast)
      alert(result.error);
    }
    
    setIsPurchasing(false);
  };
  
  const affordable = canAfford(coupon.cost);
  
  return (
    <motion.div
      className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-border hover:shadow-xl transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.02 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryIcon(coupon.category)}</span>
          <div>
            <h3 className="font-playfair text-lg font-semibold text-foreground">
              {coupon.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(coupon.category)}`}>
                {coupon.category.replace('-', ' ')}
              </span>
              {coupon.ldrFriendly && (
                <span className="px-2 py-1 rounded-full text-xs font-medium text-blue-600 bg-blue-100">
                  LDR Friendly
                </span>
              )}
              {coupon.printable && (
                <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                  Printable
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Description */}
      <p className="text-muted-foreground mb-4 leading-relaxed text-sm">
        {coupon.description}
      </p>
      
      {/* Stats */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Star size={16} className="text-purple-500" />
            <span className="text-sm text-muted-foreground">
              {coupon.personalityMatch}% match
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            <Clock size={16} className="text-blue-500" />
            <span className="text-sm text-muted-foreground">
              {coupon.estimatedFulfillmentTime}
            </span>
          </div>
        </div>
      </div>
      
      {/* Cost and Purchase */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Coins size={20} className="text-yellow-500" />
          <span className="font-semibold text-xl text-yellow-600">
            {coupon.cost}
          </span>
          <span className="text-sm text-muted-foreground">coins</span>
        </div>
        
        <motion.button
          onClick={handlePurchase}
          disabled={!affordable || isPurchasing}
          className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
            !affordable
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : isPurchasing
              ? 'bg-primary/50 text-white cursor-not-allowed'
              : 'bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg'
          }`}
          whileHover={affordable && !isPurchasing ? { scale: 1.05 } : {}}
          whileTap={affordable && !isPurchasing ? { scale: 0.95 } : {}}
        >
          {isPurchasing ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Purchasing...
            </div>
          ) : !affordable ? (
            <div className="flex items-center gap-2">
              <Coins size={16} />
              Need More Coins
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShoppingCart size={16} />
              Purchase
            </div>
          )}
        </motion.button>
      </div>
      
      {/* Redemption Instructions (preview) */}
      <div className="mt-4 pt-4 border-t border-border/50">
        <p className="text-xs text-muted-foreground">
          <strong>How to redeem:</strong> {coupon.redemptionInstructions}
        </p>
      </div>
    </motion.div>
  );
};