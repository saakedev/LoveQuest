import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, ShoppingCart, Coins, Ticket } from 'lucide-react';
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
      case 'reassurance': return 'bg-accent text-primary';
      case 'quality-time': return 'bg-accent text-primary';
      case 'words-affirmation': return 'bg-accent text-primary';
      case 'physical-touch': return 'bg-accent text-primary';
      case 'acts-service': return 'bg-accent text-primary';
      case 'sensory-aesthetic': return 'bg-accent text-primary';
      case 'creative-fun': return 'bg-brass/15 text-brass';
      case 'ldr-specific': return 'bg-destructive/10 text-destructive';
      case 'intimate': return 'bg-accent text-primary';
      case 'surprise': return 'bg-success/15 text-success';
      case 'comfort': return 'bg-accent text-primary';
      case 'celebration': return 'bg-brass/15 text-brass';
      default: return 'bg-muted text-muted-foreground';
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
      className="bg-card/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-border hover:shadow-xl transition-all duration-300 h-80 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.02 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryIcon(coupon.category)}</span>
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              {coupon.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(coupon.category)}`}>
                {coupon.category.replace('-', ' ')}
              </span>
              {coupon.printable && (
                <span className="px-2 py-1 rounded-full text-xs font-medium text-success bg-success/15">
                  Printable
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Description */}
      <p className="text-muted-foreground mb-4 leading-relaxed text-sm flex-grow">
        {coupon.description}
      </p>
      
      {/* Stats - REMOVED MATCH % */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Clock size={16} className="text-primary" />
            <span className="text-sm text-primary">
              {coupon.estimatedFulfillmentTime}
            </span>
          </div>
        </div>
      </div>
      
      {/* Cost and Purchase */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-brass" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-semibold text-xl tabular-nums text-foreground">
            {coupon.cost}
          </span>
          <span className="text-sm text-primary">Love</span>
        </div>
        
        <motion.button
          onClick={handlePurchase}
          disabled={!affordable || isPurchasing}
          className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
            !affordable
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : isPurchasing
              ? 'bg-primary/50 text-primary-foreground cursor-not-allowed'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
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
      case 'reassurance': return 'bg-accent text-primary';
      case 'quality-time': return 'bg-accent text-primary';
      case 'words-affirmation': return 'bg-accent text-primary';
      case 'physical-touch': return 'bg-accent text-primary';
      case 'acts-service': return 'bg-accent text-primary';
      case 'sensory-aesthetic': return 'bg-accent text-primary';
      case 'creative-fun': return 'bg-brass/15 text-brass';
      case 'ldr-specific': return 'bg-destructive/10 text-destructive';
      case 'intimate': return 'bg-accent text-primary';
      case 'surprise': return 'bg-success/15 text-success';
      case 'comfort': return 'bg-accent text-primary';
      case 'celebration': return 'bg-brass/15 text-brass';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  
  return (
    <motion.div
      className="bg-success/15 rounded-2xl p-6 shadow-lg border-2 border-success/50 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, scale: 1.01 }}
    >
      {/* PURCHASED BADGE */}
      <div className="absolute top-4 right-4 bg-success text-white px-3 py-1 rounded-full text-xs font-semibold">
        ✓ OWNED
      </div>
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4 pr-16">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryIcon(coupon.category)}</span>
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              {coupon.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(coupon.category)}`}>
                {coupon.category.replace('-', ' ')}
              </span>
              {coupon.printable && (
                <span className="px-2 py-1 rounded-full text-xs font-medium text-success bg-success/15">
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
      
      {/* Redemption Instructions */}
      <div className="bg-card/80 rounded-xl p-4 border border-success/50">
        <h4 className="font-semibold text-success mb-2 flex items-center gap-2">
          <Ticket className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          How to redeem
        </h4>
        <p className="text-sm text-success leading-relaxed">
          {coupon.redemptionInstructions}
        </p>
      </div>
      
      {/* Value Display */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-success">
          <Coins className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-semibold">Worth {coupon.cost} Love</span>
        </div>
        <div className="text-xs text-success bg-success/15 px-2 py-1 rounded-full">
          Ready to Use
        </div>
      </div>
    </motion.div>
  );
};