import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Heart, Clock, Gift, Coffee, Sparkles, ShoppingBag, Star } from 'lucide-react';
import { useCurrencyStore } from '../store/currencyStore';
import { PERSONALITY_MATCHED_COUPONS, PersonalityCoupon, purchaseCoupon } from '../data/personalityMatchedCoupons';
import { CouponCard, PurchasedCouponCard } from '../components/store/CouponCard';
import { getContentFilter } from '../utils/contentFilter';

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
  reassurance: 'bg-pink-100 text-pink-700 border-pink-200',
  'quality-time': 'bg-rose-100 text-rose-700 border-rose-200',
  'acts-service': 'bg-pink-100 text-pink-700 border-pink-200',
  intimate: 'bg-purple-100 text-purple-700 border-purple-200',
  surprise: 'bg-pink-100 text-pink-700 border-pink-200',
  'words-affirmation': 'bg-rose-100 text-rose-700 border-rose-200',
  'physical-touch': 'bg-pink-100 text-pink-700 border-pink-200',
  'sensory-aesthetic': 'bg-rose-100 text-rose-700 border-rose-200',
  'creative-fun': 'bg-pink-100 text-pink-700 border-pink-200',
  'ldr-specific': 'bg-rose-100 text-rose-700 border-rose-200',
  comfort: 'bg-pink-100 text-pink-700 border-pink-200',
  celebration: 'bg-rose-100 text-rose-700 border-rose-200'
};

const Store: React.FC = () => {
  const { balance, spendCoins } = useCurrencyStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [purchasedCoupons, setPurchasedCoupons] = useState<PersonalityCoupon[]>([]);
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
  
  const handleCouponPurchase = (coupon: PersonalityCoupon) => {
    const result = purchaseCoupon(coupon.id, balance);
    if (result.success) {
      spendCoins(coupon.cost, `Purchased: ${coupon.title}`);
      setPurchasedCoupons(prev => [...prev, coupon]);
      // Show success message
      alert(`Successfully purchased "${coupon.title}"! 💕`);
    } else {
      alert(result.message);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 p-4 pb-24">
      
      {/* LOVE CURRENCY DISPLAY - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg border border-pink-200/50">
          <div className="flex items-center gap-2">
            <div className="text-lg">💕</div>
            <div>
              <div className="text-lg font-semibold text-pink-800">{balance}</div>
              <div className="text-xs text-pink-600">Love Coins</div>
            </div>
          </div>
        </div>
      </div>

      {/* ELEGANT HEADER */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-playfair text-pink-800 mb-2">
            Love Store 💕
          </h1>
          <p className="text-pink-700 font-caveat text-xl">
            Spend your Love Coins on meaningful rewards, sweetheart
          </p>
        </div>

        {/* TABS - Available vs Purchased */}
        <div className="flex justify-center mb-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-pink-200/50">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('available')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === 'available'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg'
                    : 'text-pink-700 hover:bg-pink-50'
                }`}
              >
                Available ({availableCoupons.length})
              </button>
              <button
                onClick={() => setActiveTab('purchased')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === 'purchased'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg'
                    : 'text-pink-700 hover:bg-pink-50'
                }`}
              >
                Purchased ({purchasedCoupons.length})
              </button>
            </div>
          </div>
        </div>
        
        {/* Search and Filters - Only for Available tab */}
        {activeTab === 'available' && (
          <>
            <div className="flex gap-4 mb-6">
              <div className="flex-1 relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-400" />
                <input
                  type="text"
                  placeholder="Search for the perfect reward..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-pink-200 bg-white/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-3 rounded-2xl bg-white/80 backdrop-blur-sm border border-pink-200 hover:bg-white/90 transition-colors"
              >
                <Filter size={20} className="text-pink-600" />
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
                        ? 'bg-pink-500 text-white border-pink-500' 
                        : 'bg-white/80 text-pink-700 hover:bg-white/90 border-pink-200'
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
                            : 'bg-white/80 text-pink-700 hover:bg-white/90 border-pink-200'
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
                onPurchase={handleCouponPurchase}
                index={index}
                balance={balance}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchasedCoupons.map((coupon, index) => (
              <PurchasedCouponCard 
                key={coupon.id}
                coupon={coupon} 
                index={index}
              />
            ))}
          </div>
        )}
        
        {/* Empty States */}
        {activeTab === 'available' && filteredCoupons.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💕</div>
            <p className="text-pink-700 text-lg mb-4">
              No coupons found matching your search.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="text-pink-600 hover:underline font-medium"
            >
              Clear filters and show all coupons
            </button>
          </div>
        )}
        
        {activeTab === 'purchased' && purchasedCoupons.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛍️</div>
            <p className="text-pink-700 text-lg mb-4">
              No purchased coupons yet, sweetheart!
            </p>
            <button
              onClick={() => setActiveTab('available')}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-xl font-medium hover:from-pink-600 hover:to-rose-600 transition-all"
            >
              Browse Available Coupons
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Store;