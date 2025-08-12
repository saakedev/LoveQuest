import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Heart, Clock, Gift, Coffee, Sparkles, ShoppingBag } from 'lucide-react';
import { CouponCard } from '../components/store/CouponCard';
import { CoinBalance, CoinEarned } from '../components/currency';
import { useCouponStore } from '../store/couponStore';
import { useCurrencyStore } from '../store/currencyStore';
import { useCouponPurchase } from '../hooks/useCouponPurchase';
import { getNickname } from '../data/personalizedContent';
import { Coupon } from '../store/couponStore';

const CATEGORY_ICONS = {
  romantic: Heart,
  'quality-time': Clock,
  'acts-of-service': Gift,
  intimate: Sparkles,
  surprise: Coffee
};

const CATEGORY_COLORS = {
  romantic: 'bg-pink-100 text-pink-700 border-pink-200',
  'quality-time': 'bg-blue-100 text-blue-700 border-blue-200',
  'acts-of-service': 'bg-green-100 text-green-700 border-green-200',
  intimate: 'bg-purple-100 text-purple-700 border-purple-200',
  surprise: 'bg-yellow-100 text-yellow-700 border-yellow-200'
};

const Store: React.FC = () => {
  const {
    availableCoupons,
    selectedCategory,
    searchQuery,
    setSelectedCategory,
    setSearchQuery,
    getCouponsByCategory
  } = useCouponStore();
  
  const { balance } = useCurrencyStore();
  const { redeemedCoupons } = useCouponPurchase();
  const [showFilters, setShowFilters] = useState(false);
  const [purchasedCoupon, setPurchasedCoupon] = useState<Coupon | null>(null);
  
  const filteredCoupons = selectedCategory 
    ? getCouponsByCategory(selectedCategory)
    : availableCoupons.filter(coupon => 
        coupon.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coupon.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
  
  const categories = [
    { id: 'romantic', name: 'Romantic', count: getCouponsByCategory('romantic').length },
    { id: 'quality-time', name: 'Quality Time', count: getCouponsByCategory('quality-time').length },
    { id: 'acts-of-service', name: 'Acts of Service', count: getCouponsByCategory('acts-of-service').length },
    { id: 'intimate', name: 'Intimate', count: getCouponsByCategory('intimate').length },
    { id: 'surprise', name: 'Surprises', count: getCouponsByCategory('surprise').length }
  ];
  
  const handleCouponPurchase = (coupon: Coupon) => {
    setPurchasedCoupon(coupon);
    // Clear celebration after animation
    setTimeout(() => setPurchasedCoupon(null), 3000);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4 pb-24">
      
      {/* CURRENCY DISPLAY - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-2">
            <div className="text-lg">💕</div>
            <div>
              <div className="text-lg font-semibold text-pink-800">{balance}</div>
              <div className="text-xs text-pink-600">Coins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ELEGANT HEADER */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-playfair text-pink-800 mb-2">
            Love Store 💕
          </h1>
          <p className="text-pink-700 font-caveat text-xl">
            Spend your coins on meaningful rewards, sweetheart
          </p>
        </div>
        
        {/* Search and Filters */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for the perfect reward..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-border hover:bg-white/90 transition-colors"
          >
            <Filter size={20} />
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
                    : 'bg-white/80 text-muted-foreground hover:bg-white/90 border-border'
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
                        : 'bg-white/80 text-muted-foreground hover:bg-white/90 border-border'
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
        
        {/* Redeemed Coupons Summary */}
        {redeemedCoupons.length > 0 && (
          <div className="mb-6 bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingBag size={20} className="text-primary" />
              <h3 className="font-medium text-foreground">Your Purchased Coupons</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              You have {redeemedCoupons.length} coupon{redeemedCoupons.length !== 1 ? 's' : ''} ready to redeem! 
              Check your collection to see redemption instructions.
            </p>
          </div>
        )}
      </div>
      
      {/* Coupon Grid */}
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCoupons.map((coupon, index) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <CouponCard 
                coupon={coupon} 
                onPurchase={handleCouponPurchase}
              />
            </motion.div>
          ))}
        </div>
        
        {filteredCoupons.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              No coupons found matching your search.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="text-primary hover:underline"
            >
              Clear filters and show all coupons
            </button>
          </div>
        )}
      </div>
      
      {/* Purchase Celebration */}
      {purchasedCoupon && (
        <CoinEarned
          amount={-purchasedCoupon.cost} // Negative to show spending
          message={`You purchased "${purchasedCoupon.title}"! Check your collection to redeem it 💕`}
          onComplete={() => setPurchasedCoupon(null)}
        />
      )}
    </div>
  );
};

export default Store;