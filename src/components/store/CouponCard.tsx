import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ShoppingCart, Coins } from 'lucide-react';
import { PersonalityCoupon } from '../../data/personalityMatchedCoupons';

interface CouponCardProps {
  coupon: PersonalityCoupon;
  onPurchase?: (coupon: PersonalityCoupon) => void;
  index: number;
  balance: number;
}

export const CouponCard: React.FC<CouponCardProps> = ({ coupon, onPurchase, balance }) => {
  const [isPurchasing, setIsPurchasing] = useState(false);
  
  const getCategoryIcon = (category: PersonalityCoupon['category']) => {
    switch (category) {
      case 'reassurance': return '🤗';
      case 'quality-time': return '⏰';
      case 'words-affirmation': return '💌';
      case 'physical-touch': return '🤲';
      case 'acts-service': return '🛠️';
      case 'sensory-aesthetic': return '✨';
      case 'creative-fun': return '🎨';
      case 'ldr-specific': return '💕';
      case 'intimate': return '💋';
      case 'surprise': return '🎁';
      case 'comfort': return '🧸';
      case 'celebration': return '🎉';
      default: return '💖';
    }
  };
  
  const getCategoryColor = (category: PersonalityCoupon['category']) => {
    switch (category) {
      case 'reassurance': return 'bg-pink-100 text-pink-700';
      case 'quality-time': return 'bg-rose-100 text-rose-700';
      case 'words-affirmation': return 'bg-purple-100 text-purple-700';
      case 'physical-touch': return 'bg-pink-100 text-pink-700';
      case 'acts-service': return 'bg-blue-100 text-blue-700';
      case 'sensory-aesthetic': return 'bg-indigo-100 text-indigo-700';
      case 'creative-fun': return 'bg-yellow-100 text-yellow-700';
      case 'ldr-specific': return 'bg-red-100 text-red-700';
      case 'intimate': return 'bg-purple-100 text-purple-700';
      case 'surprise': return 'bg-green-100 text-green-700';
      case 'comfort': return 'bg-pink-100 text-pink-700';
      case 'celebration': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  
  const handlePurchase = async () => {
    if (balance < coupon.cost) {
      alert(`Not enough Love Coins! You need ${coupon.cost - balance} more coins.`);
      return;
    }
    
    setIsPurchasing(true);
    
    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    onPurchase?.(coupon);
    setIsPurchasing(false);
  };
  
  const affordable = balance >= coupon.cost;
  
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
      
      {/* Stats - REMOVED MATCH % */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Clock size={16} className="text-pink-500" />
            <span className="text-sm text-pink-600">
              {coupon.estimatedFulfillmentTime}
            </span>
          </div>
        </div>
      </div>
      
      {/* Cost and Purchase */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">💕</span>
          <span className="font-semibold text-xl text-pink-600">
            {coupon.cost}
          </span>
          <span className="text-sm text-pink-500">Love</span>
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
              <span className="text-sm">💕</span>
              Need More Love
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

interface PurchasedCouponCardProps {
  coupon: PersonalityCoupon;
  index: number;
}

export const PurchasedCouponCard: React.FC<PurchasedCouponCardProps> = ({ coupon }) => {
  const getCategoryIcon = (category: PersonalityCoupon['category']) => {
    switch (category) {
      case 'reassurance': return '🤗';
      case 'quality-time': return '⏰';
      case 'words-affirmation': return '💌';
      case 'physical-touch': return '🤲';
      case 'acts-service': return '🛠️';
      case 'sensory-aesthetic': return '✨';
      case 'creative-fun': return '🎨';
      case 'ldr-specific': return '💕';
      case 'intimate': return '💋';
      case 'surprise': return '🎁';
      case 'comfort': return '🧸';
      case 'celebration': return '🎉';
      default: return '💖';
    }
  };
  
  const getCategoryColor = (category: PersonalityCoupon['category']) => {
    switch (category) {
      case 'reassurance': return 'bg-pink-100 text-pink-700';
      case 'quality-time': return 'bg-rose-100 text-rose-700';
      case 'words-affirmation': return 'bg-purple-100 text-purple-700';
      case 'physical-touch': return 'bg-pink-100 text-pink-700';
      case 'acts-service': return 'bg-blue-100 text-blue-700';
      case 'sensory-aesthetic': return 'bg-indigo-100 text-indigo-700';
      case 'creative-fun': return 'bg-yellow-100 text-yellow-700';
      case 'ldr-specific': return 'bg-red-100 text-red-700';
      case 'intimate': return 'bg-purple-100 text-purple-700';
      case 'surprise': return 'bg-green-100 text-green-700';
      case 'comfort': return 'bg-pink-100 text-pink-700';
      case 'celebration': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };
  
  return (
    <motion.div
      className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 shadow-lg border-2 border-green-200 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, scale: 1.01 }}
    >
      {/* PURCHASED BADGE */}
      <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
        ✓ OWNED
      </div>
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4 pr-16">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryIcon(coupon.category)}</span>
          <div>
            <h3 className="font-playfair text-lg font-semibold text-gray-800">
              {coupon.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(coupon.category)}`}>
                {coupon.category.replace('-', ' ')}
              </span>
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
      <p className="text-gray-600 mb-4 leading-relaxed text-sm">
        {coupon.description}
      </p>
      
      {/* Redemption Instructions */}
      <div className="bg-white/80 rounded-xl p-4 border border-green-200">
        <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
          <span className="text-lg">🎫</span>
          How to Redeem:
        </h4>
        <p className="text-sm text-green-700 leading-relaxed">
          {coupon.redemptionInstructions}
        </p>
      </div>
      
      {/* Value Display */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-green-600">
          <span className="text-lg">💕</span>
          <span className="font-semibold">Worth {coupon.cost} Love</span>
        </div>
        <div className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
          Ready to Use
        </div>
      </div>
    </motion.div>
  );
};