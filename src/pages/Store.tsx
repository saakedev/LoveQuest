import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Heart, Clock, Gift, Coffee, Sparkles, ShoppingBag, Star } from 'lucide-react';
import { useCurrencyStore } from '../store/currencyStore';
import { toast } from 'sonner';
import { PERSONALITY_MATCHED_COUPONS, PersonalityCoupon } from '../data/personalityMatchedCoupons';
import { CouponCard, PurchasedCouponCard } from '../components/store/CouponCard';
import { getContentFilter } from '../utils/contentFilter';
import { useCouponWallet, sortWallet, unusedCouponIds, OwnedCoupon } from '@/store/couponWallet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

async function shareRedemption(entry: OwnedCoupon) {
  const text = `I'm using my LoveQuest coupon: ${entry.title}${entry.note ? ` (${entry.note})` : ''}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'LoveQuest coupon', text });
      return;
    }
    await navigator.clipboard.writeText(text);
    toast.success('Copied', { description: 'Paste it into your chat.' });
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') toast.error("Couldn't share that. Try again.");
  }
}

const CATEGORY_ICONS = {
  reassurance: Heart,
  'quality-time': Clock,
  'acts-service': Gift,
  intimate: Sparkles,
  surprise: Coffee,
  'words-affirmation': Star,
  'physical-touch': Heart,
  'sensory-aesthetic': Sparkles,
  'creative-fun': Star,
  'ldr-specific': Heart,
  comfort: Heart,
  celebration: Gift
};

const CATEGORY_COLORS = {
  reassurance: 'bg-accent text-primary border-border',
  'quality-time': 'bg-accent text-primary border-border',
  'acts-service': 'bg-accent text-primary border-border',
  intimate: 'bg-accent text-primary border-border',
  surprise: 'bg-accent text-primary border-border',
  'words-affirmation': 'bg-accent text-primary border-border',
  'physical-touch': 'bg-accent text-primary border-border',
  'sensory-aesthetic': 'bg-accent text-primary border-border',
  'creative-fun': 'bg-accent text-primary border-border',
  'ldr-specific': 'bg-accent text-primary border-border',
  comfort: 'bg-accent text-primary border-border',
  celebration: 'bg-accent text-primary border-border'
};

const Store: React.FC = () => {
  const { balance, spendCoins } = useCurrencyStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const owned = useCouponWallet(state => state.owned);
  const addPurchase = useCouponWallet(state => state.addPurchase);
  const redeem = useCouponWallet(state => state.redeem);
  const [confirmBuy, setConfirmBuy] = useState<PersonalityCoupon | null>(null);
  const [redeeming, setRedeeming] = useState<OwnedCoupon | null>(null);
  const [redeemNote, setRedeemNote] = useState('');
  const wallet = useMemo(() => sortWallet(owned), [owned]);
  const ownedIds = useMemo(() => unusedCouponIds(owned), [owned]);
  const unusedCount = wallet.filter(entry => !entry.redeemedAt).length;
  const [activeTab, setActiveTab] = useState<'available' | 'purchased'>('available');
  
  // Apply content filtering based on user profile
  const contentFilteredCoupons = useMemo(() => {
    const contentFilter = getContentFilter();
    if (!contentFilter) return PERSONALITY_MATCHED_COUPONS;
    
    return PERSONALITY_MATCHED_COUPONS.map(coupon => {
      const filtered = contentFilter.filterCoupon(coupon);
      return {
        ...coupon,
        title: filtered.title,
        description: filtered.description,
        isVisible: filtered.isVisible
      };
    }).filter(coupon => coupon.isVisible);
  }, []);

  // Get available coupons (filter out purchased ones for available tab)
  const availableCoupons = contentFilteredCoupons.filter(coupon => !coupon.isPurchased);
  
  const filteredCoupons = selectedCategory 
    ? availableCoupons.filter(coupon => coupon.category === selectedCategory)
    : availableCoupons.filter(coupon => 
        coupon.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coupon.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
  
  const categories = [
    { id: 'reassurance', name: 'Comfort', count: availableCoupons.filter(c => c.category === 'reassurance').length },
    { id: 'quality-time', name: 'Quality Time', count: availableCoupons.filter(c => c.category === 'quality-time').length },
    { id: 'words-affirmation', name: 'Sweet Words', count: availableCoupons.filter(c => c.category === 'words-affirmation').length },
    { id: 'acts-service', name: 'Services', count: availableCoupons.filter(c => c.category === 'acts-service').length },
    { id: 'intimate', name: 'Intimate', count: availableCoupons.filter(c => c.category === 'intimate').length },
    { id: 'surprise', name: 'Surprises', count: availableCoupons.filter(c => c.category === 'surprise').length }
  ];
  
  const couponFor = (id: string) =>
    contentFilteredCoupons.find(c => c.id === id) ?? PERSONALITY_MATCHED_COUPONS.find(c => c.id === id);

  const completePurchase = (coupon: PersonalityCoupon) => {
    if (!spendCoins(coupon.cost, `Purchased: ${coupon.title}`)) {
      toast.error('Not enough coins', { description: `You need ${coupon.cost - balance} more.` });
      return;
    }
    addPurchase({ id: coupon.id, title: coupon.title, cost: coupon.cost });
    toast.success(`"${coupon.title}" is in your wallet`, {
      action: { label: 'View', onClick: () => setActiveTab('purchased') }
    });
  };

  const completeRedemption = () => {
    if (!redeeming) return;
    const used = redeem(redeeming.entryId, redeemNote);
    setRedeeming(null);
    setRedeemNote('');
    if (!used) {
      toast.error('That coupon was already used');
      return;
    }
    toast.success(`"${used.title}" is used`, {
      description: 'Share it so it can happen.',
      action: { label: 'Share', onClick: () => void shareRedemption(used) }
    });
  };
  
  return (
    <div className="min-h-screen bg-accent p-4 pb-24">
      
      {/* LOVE CURRENCY DISPLAY - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-10">
        <div className="bg-card/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border border-border">
          <div className="flex items-center gap-2">
            <div className="text-lg">💕</div>
            <div>
              <div className="text-lg font-semibold text-foreground">{balance}</div>
              <div className="text-xs text-primary">Love Coins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ELEGANT HEADER */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-display text-foreground mb-2">
            Love Store 💕
          </h1>
          <p className="text-primary text-xl">
            Spend your Love Coins on meaningful rewards, sweetheart
          </p>
        </div>

        {/* TABS - Available vs Purchased */}
        <div className="flex justify-center mb-6">
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-border">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('available')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === 'available'
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-primary hover:bg-accent'
                }`}
              >
                Available ({availableCoupons.length})
              </button>
              <button
                onClick={() => setActiveTab('purchased')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === 'purchased'
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-primary hover:bg-accent'
                }`}
              >
                My coupons ({unusedCount})
              </button>
            </div>
          </div>
        </div>
        
        {/* Search and Filters - Only for Available tab */}
        {activeTab === 'available' && (
          <>
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary" />
                <input
                  type="text"
                  placeholder="Search for the perfect reward..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-card/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-3 rounded-2xl bg-card/80 backdrop-blur-sm border border-border hover:bg-card/90 transition-colors"
              >
                <Filter size={20} className="text-primary" />
              </button>
            </div>
            
            {/* Category Filters */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6"
              >
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                      selectedCategory === null 
                        ? 'bg-primary text-white border-primary' 
                        : 'bg-card/80 text-primary hover:bg-card/90 border-border'
                    }`}
                  >
                    All ({availableCoupons.length})
                  </button>
                  {categories.map(category => {
                    const Icon = CATEGORY_ICONS[category.id as keyof typeof CATEGORY_ICONS];
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                          selectedCategory === category.id
                            ? CATEGORY_COLORS[category.id as keyof typeof CATEGORY_COLORS]
                            : 'bg-card/80 text-primary hover:bg-card/90 border-border'
                        }`}
                      >
                        <Icon size={16} />
                        {category.name} ({category.count})
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
      
      {/* COUPON GRID */}
      <div className="max-w-6xl mx-auto">
        {activeTab === 'available' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCoupons.map((coupon, index) => (
              <CouponCard 
                key={coupon.id}
                coupon={coupon} 
                onPurchase={setConfirmBuy}
                index={index}
                balance={balance}
                owned={ownedIds.has(coupon.id)}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wallet.map((entry, index) => {
              const coupon = couponFor(entry.couponId);
              return coupon ? (
                <PurchasedCouponCard
                  key={entry.entryId}
                  coupon={coupon}
                  entry={entry}
                  index={index}
                  onRedeem={setRedeeming}
                  onShare={shareRedemption}
                />
              ) : null;
            })}
          </div>
        )}
        
        {/* Empty States */}
        {activeTab === 'available' && filteredCoupons.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💕</div>
            <p className="text-primary text-lg mb-4">
              No coupons found matching your search.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="text-primary hover:underline font-medium"
            >
              Clear filters and show all coupons
            </button>
          </div>
        )}
        
        {activeTab === 'purchased' && wallet.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛍️</div>
            <p className="text-primary text-lg mb-4">
              No purchased coupons yet, sweetheart!
            </p>
            <button
              onClick={() => setActiveTab('available')}
              className="bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
            >
              Browse Available Coupons
            </button>
          </div>
        )}
      </div>

      <AlertDialog open={!!confirmBuy} onOpenChange={open => !open && setConfirmBuy(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Buy "{confirmBuy?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              It costs {confirmBuy?.cost} coins. You'll have {balance - (confirmBuy?.cost ?? 0)} left.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not now</AlertDialogCancel>
            <AlertDialogAction onClick={() => confirmBuy && completePurchase(confirmBuy)}>
              Buy for {confirmBuy?.cost} coins
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={!!redeeming}
        onOpenChange={open => {
          if (!open) {
            setRedeeming(null);
            setRedeemNote('');
          }
        }}
      >
        <DialogContent>
          <form
            onSubmit={event => {
              event.preventDefault();
              completeRedemption();
            }}
            className="space-y-4"
          >
            <DialogHeader>
              <DialogTitle>Use "{redeeming?.title}"?</DialogTitle>
              <DialogDescription>
                {redeeming && couponFor(redeeming.couponId)?.redemptionInstructions}
              </DialogDescription>
            </DialogHeader>
            <div>
              <label htmlFor="redeem-note" className="block text-sm font-medium text-foreground mb-1">
                When or how? <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <input
                id="redeem-note"
                value={redeemNote}
                onChange={event => setRedeemNote(event.target.value)}
                maxLength={140}
                placeholder="Saturday evening"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <DialogFooter className="gap-2">
              <button
                type="button"
                onClick={() => {
                  setRedeeming(null);
                  setRedeemNote('');
                }}
                className="px-4 py-2 rounded-xl border border-border text-foreground hover:bg-muted"
              >
                Keep it for later
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90">
                Use it now
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Store;