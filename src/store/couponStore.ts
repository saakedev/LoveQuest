import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Coupon {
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

// Initial coupon data - personality-matched for Kat
const INITIAL_COUPONS: Coupon[] = [
  // Romantic Category (50-150 coins)
  {
    id: 'morning-text-wall',
    title: 'Good Morning Text Wall',
    description: 'Wake up to 20 sweet good morning messages from me over the next week',
    category: 'romantic',
    cost: 75,
    personalityMatch: 92,
    loveLanguageAlignment: { wordsOfAffirmation: 95, qualityTime: 60, physicalTouch: 30, actsOfService: 40, gifts: 20 },
    redemptionInstructions: 'I will send you 20 personalized good morning messages over the next week',
    estimatedFulfillmentTime: '1 week',
    ldrFriendly: true,
    printable: false,
    tags: ['morning', 'messages', 'sweet']
  },
  {
    id: 'bedtime-story-audio',
    title: 'Bedtime Story Audio',
    description: 'A personalized bedtime story recorded in my voice just for you',
    category: 'romantic',
    cost: 85,
    personalityMatch: 88,
    loveLanguageAlignment: { wordsOfAffirmation: 80, qualityTime: 90, physicalTouch: 60, actsOfService: 70, gifts: 50 },
    redemptionInstructions: 'I will record a 10-15 minute bedtime story in my voice for you',
    estimatedFulfillmentTime: '2-3 days',
    ldrFriendly: true,
    printable: false,
    tags: ['bedtime', 'voice', 'story']
  },
  
  // Quality Time Category (100-200 coins)
  {
    id: 'undivided-attention-hour',
    title: 'Undivided Attention Hour',
    description: 'One full hour of my complete, focused attention - no distractions',
    category: 'quality-time',
    cost: 120,
    personalityMatch: 98,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 70, physicalTouch: 50, actsOfService: 60, gifts: 30 },
    redemptionInstructions: 'Schedule a time when I will give you my complete attention for one hour',
    estimatedFulfillmentTime: 'Immediate',
    ldrFriendly: true,
    printable: true,
    tags: ['attention', 'focus', 'time']
  },
  {
    id: 'movie-night-choice',
    title: 'Movie Night Choice',
    description: 'You pick the movie and I provide virtual snacks and cozy vibes',
    category: 'quality-time',
    cost: 100,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 95, wordsOfAffirmation: 40, physicalTouch: 30, actsOfService: 60, gifts: 70 },
    redemptionInstructions: 'Choose any movie and I will set up a virtual movie night with snacks',
    estimatedFulfillmentTime: 'Same day',
    ldrFriendly: true,
    printable: false,
    tags: ['movie', 'cozy', 'choice']
  },
  
  // Acts of Service Category (75-125 coins)
  {
    id: 'tech-support-session',
    title: 'Tech Support Session',
    description: 'I will fix any technical issue you have, no matter how long it takes',
    category: 'acts-of-service',
    cost: 90,
    personalityMatch: 80,
    loveLanguageAlignment: { actsOfService: 100, qualityTime: 60, wordsOfAffirmation: 40, physicalTouch: 20, gifts: 30 },
    redemptionInstructions: 'Contact me with any tech issue and I will help you solve it',
    estimatedFulfillmentTime: 'Immediate',
    ldrFriendly: true,
    printable: false,
    tags: ['tech', 'help', 'support']
  },
  {
    id: 'surprise-food-delivery',
    title: 'Surprise Food Delivery',
    description: 'Your favorite meal delivered to your door as a surprise',
    category: 'acts-of-service',
    cost: 150,
    personalityMatch: 90,
    loveLanguageAlignment: { actsOfService: 95, gifts: 80, qualityTime: 50, wordsOfAffirmation: 60, physicalTouch: 30 },
    redemptionInstructions: 'I will arrange for your favorite meal to be delivered to you',
    estimatedFulfillmentTime: '1-2 hours',
    ldrFriendly: true,
    printable: true,
    tags: ['food', 'surprise', 'delivery']
  },
  
  // Intimate Category (150-300 coins)
  {
    id: 'cuddle-session-irl',
    title: 'Cuddle Session IRL',
    description: 'A full cuddle marathon during our next visit - no time limits',
    category: 'intimate',
    cost: 200,
    personalityMatch: 95,
    loveLanguageAlignment: { physicalTouch: 100, qualityTime: 90, wordsOfAffirmation: 60, actsOfService: 40, gifts: 30 },
    redemptionInstructions: 'Redeem during our next in-person visit for unlimited cuddles',
    estimatedFulfillmentTime: 'Next visit',
    ldrFriendly: false,
    printable: true,
    tags: ['cuddles', 'physical', 'visit']
  },
  {
    id: 'personal-photo-shoot',
    title: 'Personal Photo Shoot',
    description: 'I will be your personal photographer for a day, capturing your beauty',
    category: 'intimate',
    cost: 180,
    personalityMatch: 87,
    loveLanguageAlignment: { wordsOfAffirmation: 85, qualityTime: 80, physicalTouch: 60, actsOfService: 70, gifts: 90 },
    redemptionInstructions: 'I will take beautiful photos of you during our next visit',
    estimatedFulfillmentTime: 'Next visit',
    ldrFriendly: false,
    printable: true,
    tags: ['photos', 'beauty', 'memories']
  },
  
  // Surprise Category (100-250 coins)
  {
    id: 'mystery-gift-box',
    title: 'Mystery Gift Box',
    description: 'A curated surprise package with items chosen specifically for you',
    category: 'surprise',
    cost: 200,
    personalityMatch: 85,
    loveLanguageAlignment: { gifts: 100, wordsOfAffirmation: 60, qualityTime: 50, actsOfService: 80, physicalTouch: 40 },
    redemptionInstructions: 'I will curate and send you a surprise gift box',
    estimatedFulfillmentTime: '1-2 weeks',
    ldrFriendly: true,
    printable: true,
    tags: ['mystery', 'gifts', 'surprise']
  },
  {
    id: 'custom-playlist',
    title: 'Custom Playlist with Messages',
    description: 'A personalized playlist with voice messages explaining why I chose each song',
    category: 'surprise',
    cost: 140,
    personalityMatch: 88,
    loveLanguageAlignment: { wordsOfAffirmation: 90, qualityTime: 70, gifts: 80, actsOfService: 60, physicalTouch: 40 },
    redemptionInstructions: 'I will create a custom playlist with personal voice messages for each song',
    estimatedFulfillmentTime: '3-5 days',
    ldrFriendly: true,
    printable: false,
    tags: ['music', 'playlist', 'voice']
  },
  
  // Additional Romantic Category Coupons
  {
    id: 'love-letter-series',
    title: 'Love Letter Series',
    description: 'Receive 5 handwritten-style love letters delivered over a week',
    category: 'romantic',
    cost: 120,
    personalityMatch: 94,
    loveLanguageAlignment: { wordsOfAffirmation: 100, qualityTime: 50, physicalTouch: 30, actsOfService: 40, gifts: 70 },
    redemptionInstructions: 'I will write and send you 5 personalized love letters over the next week',
    estimatedFulfillmentTime: '1 week',
    ldrFriendly: true,
    printable: true,
    tags: ['letters', 'romantic', 'words']
  },
  {
    id: 'memory-lane-story',
    title: 'Memory Lane Story',
    description: 'A detailed retelling of our favorite shared memory with all the sweet details',
    category: 'romantic',
    cost: 60,
    personalityMatch: 91,
    loveLanguageAlignment: { wordsOfAffirmation: 85, qualityTime: 95, physicalTouch: 40, actsOfService: 30, gifts: 50 },
    redemptionInstructions: 'I will write a beautiful story about our favorite memory together',
    estimatedFulfillmentTime: '2-3 days',
    ldrFriendly: true,
    printable: true,
    tags: ['memory', 'story', 'nostalgia']
  },
  
  // Additional Quality Time Category Coupons
  {
    id: 'virtual-coffee-date',
    title: 'Virtual Coffee Date',
    description: 'A cozy virtual coffee date where we both make our favorite drinks and chat',
    category: 'quality-time',
    cost: 80,
    personalityMatch: 93,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 60, physicalTouch: 30, actsOfService: 50, gifts: 40 },
    redemptionInstructions: 'Schedule a time for our virtual coffee date - I\'ll prepare my favorite drink too',
    estimatedFulfillmentTime: 'Same day',
    ldrFriendly: true,
    printable: false,
    tags: ['coffee', 'virtual', 'cozy']
  },
  {
    id: 'gaming-session-choice',
    title: 'Gaming Session - Your Choice',
    description: 'Play any co-op game you want together for 2+ hours',
    category: 'quality-time',
    cost: 110,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 95, wordsOfAffirmation: 40, physicalTouch: 20, actsOfService: 60, gifts: 30 },
    redemptionInstructions: 'Choose any co-op game and I\'ll play with you for at least 2 hours',
    estimatedFulfillmentTime: 'Same day',
    ldrFriendly: true,
    printable: false,
    tags: ['gaming', 'fun', 'together']
  },
  
  // Additional Acts of Service Category Coupons
  {
    id: 'photo-editing-service',
    title: 'Photo Editing Magic',
    description: 'I\'ll edit and enhance 10 of your photos to make them look amazing',
    category: 'acts-of-service',
    cost: 80,
    personalityMatch: 82,
    loveLanguageAlignment: { actsOfService: 95, gifts: 60, qualityTime: 40, wordsOfAffirmation: 70, physicalTouch: 20 },
    redemptionInstructions: 'Send me up to 10 photos and I\'ll edit them beautifully for you',
    estimatedFulfillmentTime: '2-3 days',
    ldrFriendly: true,
    printable: false,
    tags: ['photos', 'editing', 'service']
  },
  {
    id: 'research-assistant',
    title: 'Personal Research Assistant',
    description: 'I\'ll research anything you need help with - work, hobbies, or personal projects',
    category: 'acts-of-service',
    cost: 95,
    personalityMatch: 78,
    loveLanguageAlignment: { actsOfService: 100, qualityTime: 50, wordsOfAffirmation: 60, physicalTouch: 10, gifts: 30 },
    redemptionInstructions: 'Tell me what you need researched and I\'ll provide detailed findings',
    estimatedFulfillmentTime: '1-2 days',
    ldrFriendly: true,
    printable: true,
    tags: ['research', 'help', 'support']
  },
  
  // Additional Intimate Category Coupons
  {
    id: 'massage-tutorial',
    title: 'Self-Massage Tutorial',
    description: 'A guided video tutorial for relaxing self-massage techniques',
    category: 'intimate',
    cost: 160,
    personalityMatch: 89,
    loveLanguageAlignment: { physicalTouch: 90, qualityTime: 70, wordsOfAffirmation: 60, actsOfService: 80, gifts: 40 },
    redemptionInstructions: 'I\'ll create a personalized massage tutorial video for you',
    estimatedFulfillmentTime: '3-5 days',
    ldrFriendly: true,
    printable: false,
    tags: ['massage', 'relaxation', 'care']
  },
  {
    id: 'romantic-bath-setup',
    title: 'Romantic Bath Setup Guide',
    description: 'Detailed instructions for creating the perfect romantic bath experience',
    category: 'intimate',
    cost: 220,
    personalityMatch: 86,
    loveLanguageAlignment: { physicalTouch: 80, qualityTime: 85, wordsOfAffirmation: 70, actsOfService: 90, gifts: 60 },
    redemptionInstructions: 'I\'ll provide a complete guide for setting up a romantic bath experience',
    estimatedFulfillmentTime: 'Immediate',
    ldrFriendly: true,
    printable: true,
    tags: ['bath', 'romantic', 'relaxation']
  },
  
  // Additional Surprise Category Coupons
  {
    id: 'surprise-video-call',
    title: 'Surprise Video Call',
    description: 'An unexpected romantic video call when you least expect it',
    category: 'surprise',
    cost: 120,
    personalityMatch: 87,
    loveLanguageAlignment: { qualityTime: 90, wordsOfAffirmation: 80, gifts: 70, actsOfService: 50, physicalTouch: 60 },
    redemptionInstructions: 'I\'ll surprise you with a romantic video call at an unexpected moment',
    estimatedFulfillmentTime: 'Within 24 hours',
    ldrFriendly: true,
    printable: false,
    tags: ['surprise', 'call', 'unexpected']
  },
  {
    id: 'digital-scrapbook',
    title: 'Digital Memory Scrapbook',
    description: 'A beautiful digital scrapbook of our memories with personal notes',
    category: 'surprise',
    cost: 180,
    personalityMatch: 92,
    loveLanguageAlignment: { gifts: 95, wordsOfAffirmation: 85, qualityTime: 80, actsOfService: 70, physicalTouch: 40 },
    redemptionInstructions: 'I\'ll create a beautiful digital scrapbook of our favorite memories',
    estimatedFulfillmentTime: '1 week',
    ldrFriendly: true,
    printable: true,
    tags: ['scrapbook', 'memories', 'digital']
  },
  {
    id: 'birthday-special-surprise',
    title: '🎂 Birthday Special: Anything You Want',
    description: 'It\'s your birthday! This coupon is good for absolutely anything your heart desires',
    category: 'surprise',
    cost: 50, // Special birthday discount
    personalityMatch: 100,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 100, physicalTouch: 100, actsOfService: 100, gifts: 100 },
    redemptionInstructions: 'Tell me what you want most and I\'ll make it happen - no limits on your birthday!',
    estimatedFulfillmentTime: 'Immediate',
    ldrFriendly: true,
    printable: true,
    tags: ['birthday', 'special', 'unlimited', 'surprise']
  }
];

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
          coupon.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          coupon.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      },
      
      getCouponsByCategory: (category) => {
        return get().availableCoupons.filter(coupon => coupon.category === category);
      },
      
      getRedeemedCoupons: () => get().redeemedCoupons,
      
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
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
      name: 'lovequest-coupons',
      version: 1
    }
  )
);