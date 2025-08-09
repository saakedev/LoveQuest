# Coupon Store System Specification

## Executive Summary

The Coupon Store System allows Kat to spend earned coins on meaningful romantic rewards that strengthen the relationship. This system provides 30+ personality-matched coupons across five categories, each designed to align with her love languages and preferences. The store creates anticipation and gives purpose to quest completion, transforming digital achievements into real-world romantic experiences.

## Technical Requirements

### Core Functionality
- **Coupon Display**: Show available coupons organized by category with filtering
- **Purchase Flow**: Secure coin-based purchasing with confirmation dialogs
- **Redemption Tracking**: Track purchased coupons and their fulfillment status
- **Personality Matching**: Display coupons that align with Kat's profile and love languages
- **Mobile Optimization**: Touch-friendly interface for mobile shopping experience
- **Printable Options**: Generate PDF versions of select coupons for physical redemption

### Performance Requirements
- **Load Time**: Store page must load in <2 seconds with all coupon data
- **Purchase Speed**: Coupon purchases must complete in <500ms
- **Image Loading**: Coupon images must lazy load for smooth scrolling
- **Memory Usage**: Store system must use <10MB of total memory budget#
# Component Specifications

### CouponStore (Zustand Store)

```typescript
// src/store/couponStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Coupon {
  id: string;
  title: string;
  description: string;
  category: 'romantic' | 'quality-time' | 'acts-of-service' | 'intimate' | 'surprise';
  cost: number;
  personalityMatch: number; // 0-100 based on Kat's profile
  loveLanguageAlignment: {
    qualityTime: number;
    wordsOfAffirmation: number;
    physicalTouch: number;
    actsOfService: number;
    gifts: number;
  };
  redemptionInstructions: string;
  estimatedFulfillmentTime: string;
  ldrFriendly: boolean;
  printable: boolean;
  imageUrl?: string;
  tags: string[];
}

interface RedeemedCoupon extends Coupon {
  purchaseDate: Date;
  redeemed: boolean;
  redemptionDate?: Date;
  redemptionNotes?: string;
  fulfillmentRating?: number; // 1-5 stars
}

interface CouponState {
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
```### StorePa
ge Component

```typescript
// src/components/store/StorePage.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Heart, Clock, Gift, Coffee, Sparkles } from 'lucide-react';
import { CouponCard } from './CouponCard';
import { CoinBalance } from '../currency/CoinBalance';
import { useCouponStore } from '../../store/couponStore';

const CATEGORY_ICONS = {
  romantic: Heart,
  'quality-time': Clock,
  'acts-of-service': Gift,
  intimate: Sparkles,
  surprise: Coffee
};

const CATEGORY_COLORS = {
  romantic: 'bg-pink-100 text-pink-700',
  'quality-time': 'bg-blue-100 text-blue-700',
  'acts-of-service': 'bg-green-100 text-green-700',
  intimate: 'bg-purple-100 text-purple-700',
  surprise: 'bg-yellow-100 text-yellow-700'
};

export const StorePage: React.FC = () => {
  const {
    availableCoupons,
    selectedCategory,
    searchQuery,
    setSelectedCategory,
    setSearchQuery,
    getCouponsByCategory
  } = useCouponStore();
  
  const [showFilters, setShowFilters] = useState(false);
  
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
  
  return (
    <div className="min-h-screen bg-gradient-enchanted p-4 pb-24">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-playfair text-foreground mb-2">
              Love Store 💕
            </h1>
            <p className="text-muted-foreground font-caveat text-xl">
              Spend your coins on meaningful rewards, sweetheart
            </p>
          </div>
          <CoinBalance size="large" />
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
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === null 
                    ? 'bg-primary text-white' 
                    : 'bg-white/80 text-muted-foreground hover:bg-white/90'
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
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedCategory === category.id
                        ? CATEGORY_COLORS[category.id as keyof typeof CATEGORY_COLORS]
                        : 'bg-white/80 text-muted-foreground hover:bg-white/90'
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
              <CouponCard coupon={coupon} />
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
    </div>
  );
};
```