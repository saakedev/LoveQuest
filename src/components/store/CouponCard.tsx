import React from 'react';
import { motion } from 'framer-motion';
import { Clock, ShoppingCart, Share2, CheckCircle2, Ticket, Coins } from 'lucide-react';
import { PersonalityCoupon } from '../../data/personalityMatchedCoupons';
import type { OwnedCoupon } from '@/store/couponWallet';

interface CouponCardProps {
  coupon: PersonalityCoupon;
  onPurchase?: (coupon: PersonalityCoupon) => void;
  index: number;
  balance: number;
  /** True while an unused copy of this coupon is already in the wallet. */
  owned?: boolean;
}

export const CouponCard: React.FC<CouponCardProps> = ({ coupon, onPurchase, balance, owned = false }) => {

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
          onClick={() => onPurchase?.(coupon)}
          disabled={!affordable || owned}
          title={!affordable && !owned ? `${coupon.cost - balance} more coins needed` : undefined}
          className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
            !affordable || owned
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          }`}
          whileHover={affordable && !owned ? { scale: 1.05 } : {}}
          whileTap={affordable && !owned ? { scale: 0.95 } : {}}
        >
          {owned ? (
            <div className="flex items-center gap-2">
              <Ticket size={16} aria-hidden />
              In your wallet
            </div>
          ) : !affordable ? (
            <div className="flex items-center gap-2">
              {coupon.cost - balance} more coins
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
  entry: OwnedCoupon;
  index: number;
  onRedeem: (entry: OwnedCoupon) => void;
  onShare: (entry: OwnedCoupon) => void;
}

export const PurchasedCouponCard: React.FC<PurchasedCouponCardProps> = ({ coupon, entry, onRedeem, onShare }) => {
  const used = !!entry.redeemedAt;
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
      className={`rounded-2xl p-6 shadow-lg border-2 relative overflow-hidden ${
        used ? 'bg-muted/60 border-border' : 'bg-success/15 border-success/50'
      }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div
        className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${
          used ? 'bg-ink-soft text-paper' : 'bg-success text-success-foreground'
        }`}
      >
        {used ? 'USED' : 'OWNED'}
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
      
      <p className="mt-4 text-xs text-muted-foreground">
        Bought {new Date(entry.purchasedAt).toLocaleDateString()} for {entry.cost} coins
      </p>

      {used ? (
        <div className="mt-3 rounded-xl bg-card/80 border border-border p-3">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CheckCircle2 size={16} className="text-success" aria-hidden />
            Used {new Date(entry.redeemedAt!).toLocaleDateString()}
          </p>
          {entry.note && <p className="text-sm text-muted-foreground mt-1">"{entry.note}"</p>}
          <button
            onClick={() => onShare(entry)}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <Share2 size={14} aria-hidden />
            Share again
          </button>
        </div>
      ) : (
        <button
          onClick={() => onRedeem(entry)}
          className="mt-3 w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-xl font-medium hover:bg-primary/90"
        >
          <Ticket size={16} aria-hidden />
          Use this coupon
        </button>
      )}
    </motion.div>
  );
};