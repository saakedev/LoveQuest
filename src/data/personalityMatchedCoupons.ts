/**
 * Personality-Matched Coupon System for Kat
 * 30+ coupons based on comprehensive personality analysis
 * 
 * Categories:
 * - Reassurance & Comfort (for anxious attachment)
 * - Quality Time (primary love language)
 * - Words of Affirmation (secondary love language)
 * - Physical Touch & Intimacy (LDR-adapted)
 * - Acts of Service (practical support)
 * - Sensory & Aesthetic (visual/tactile preferences)
 * - Creative & Fun (high openness)
 * - LDR-Specific (long-distance relationship)
 */

import { KAT_PERSONALITY_PROFILE } from './comprehensivePersonalityProfile';

export interface PersonalityCoupon {
  id: string;
  title: string;
  description: string;
  category: 'reassurance' | 'quality-time' | 'words-affirmation' | 'physical-touch' | 
           'acts-service' | 'sensory-aesthetic' | 'creative-fun' | 'ldr-specific' | 
           'intimate' | 'surprise' | 'comfort' | 'celebration';
  
  cost: number; // Coin cost
  
  // Personality matching scores (0-100)
  personalityMatch: number;
  loveLanguageAlignment: {
    qualityTime: number;
    wordsOfAffirmation: number;
    physicalTouch: number;
    actsOfService: number;
    gifts: number;
  };
  
  // Trait alignment (0-100)
  traitAlignment: {
    anxietySupport: number;    // How much this helps with anxiety
    ldrFriendly: number;       // How well this works long-distance
    sensoryAppeal: number;     // Appeals to her sensory preferences
    creativityBoost: number;   // Supports her creative side
    comfortLevel: number;      // How comfortable she'd be with this
  };
  
  // Redemption details
  redemptionType: 'immediate' | 'scheduled' | 'on-demand' | 'next-visit' | 'digital' | 'physical';
  estimatedFulfillmentTime: string;
  redemptionInstructions: string;
  
  // Special properties
  ldrFriendly: boolean;
  requiresConsent: boolean;
  printable: boolean;
  digitalDelivery: boolean;
  
  // Availability
  unlockConditions?: {
    type: 'quest_completion' | 'coin_threshold' | 'date' | 'emotional_state';
    value: any;
  }[];
  
  // Tracking
  isPurchased: boolean;
  isRedeemed: boolean;
  purchaseDate?: Date;
  redemptionDate?: Date;
  redemptionNotes?: string;
}

// Comprehensive coupon collection based on Kat's personality
export const PERSONALITY_MATCHED_COUPONS: PersonalityCoupon[] = [
  
  // REASSURANCE & COMFORT CATEGORY (for anxious attachment)
  {
    id: 'morning-love-wall',
    title: 'Morning Love Wall',
    description: 'Wake up to 20 sweet good morning messages from me over the next week',
    category: 'reassurance',
    cost: 75,
    personalityMatch: 98,
    loveLanguageAlignment: { qualityTime: 70, wordsOfAffirmation: 100, physicalTouch: 30, actsOfService: 60, gifts: 40 },
    traitAlignment: { anxietySupport: 95, ldrFriendly: 100, sensoryAppeal: 60, creativityBoost: 30, comfortLevel: 95 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '1 week',
    redemptionInstructions: 'I will send you 20 personalized good morning messages over the next 7 days',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'instant-reassurance-pack',
    title: 'Instant Reassurance Pack',
    description: 'When you\'re feeling anxious, redeem this for immediate comfort - voice message + memory collage + love notes',
    category: 'reassurance',
    cost: 50,
    personalityMatch: 100,
    loveLanguageAlignment: { qualityTime: 85, wordsOfAffirmation: 95, physicalTouch: 60, actsOfService: 90, gifts: 70 },
    traitAlignment: { anxietySupport: 100, ldrFriendly: 95, sensoryAppeal: 80, creativityBoost: 40, comfortLevel: 100 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Within 30 minutes',
    redemptionInstructions: 'Text me "I need reassurance" and I\'ll immediately send comfort pack',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'bedtime-story-audio',
    title: 'Personal Bedtime Story',
    description: 'A 15-minute bedtime story recorded in my voice, just for you to fall asleep to',
    category: 'comfort',
    cost: 85,
    personalityMatch: 92,
    loveLanguageAlignment: { qualityTime: 90, wordsOfAffirmation: 80, physicalTouch: 70, actsOfService: 85, gifts: 60 },
    traitAlignment: { anxietySupport: 90, ldrFriendly: 100, sensoryAppeal: 95, creativityBoost: 60, comfortLevel: 85 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: '2-3 days',
    redemptionInstructions: 'I will record a personalized bedtime story for you',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  // QUALITY TIME CATEGORY (primary love language)
  {
    id: 'undivided-attention-hour',
    title: 'Undivided Attention Hour',
    description: 'One full hour of my complete, focused attention - no distractions, just us',
    category: 'quality-time',
    cost: 120,
    personalityMatch: 100,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 70, physicalTouch: 50, actsOfService: 60, gifts: 30 },
    traitAlignment: { anxietySupport: 95, ldrFriendly: 90, sensoryAppeal: 60, creativityBoost: 40, comfortLevel: 100 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'Schedule a time when I will give you my complete attention for one hour',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'virtual-movie-night',
    title: 'Your Choice Movie Night',
    description: 'You pick the movie and I provide virtual snacks and cozy vibes for our watch party',
    category: 'quality-time',
    cost: 100,
    personalityMatch: 88,
    loveLanguageAlignment: { qualityTime: 95, wordsOfAffirmation: 40, physicalTouch: 30, actsOfService: 70, gifts: 60 },
    traitAlignment: { anxietySupport: 70, ldrFriendly: 100, sensoryAppeal: 80, creativityBoost: 50, comfortLevel: 90 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'Choose any movie and I will set up a virtual movie night',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'minecraft-building-session',
    title: 'Minecraft Building Date',
    description: 'We spend 2+ hours building something beautiful together in our Minecraft world',
    category: 'quality-time',
    cost: 80,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 50, physicalTouch: 20, actsOfService: 40, gifts: 70 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 100, sensoryAppeal: 70, creativityBoost: 90, comfortLevel: 95 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'We\'ll plan a Minecraft building session together',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  // WORDS OF AFFIRMATION CATEGORY
  {
    id: 'love-letter-series',
    title: '7-Day Love Letter Series',
    description: 'Receive a handwritten-style love letter every day for a week, each focusing on something I adore about you',
    category: 'words-affirmation',
    cost: 150,
    personalityMatch: 95,
    loveLanguageAlignment: { qualityTime: 60, wordsOfAffirmation: 100, physicalTouch: 40, actsOfService: 70, gifts: 80 },
    traitAlignment: { anxietySupport: 90, ldrFriendly: 100, sensoryAppeal: 85, creativityBoost: 70, comfortLevel: 95 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '1 week',
    redemptionInstructions: 'I will write and send you 7 personalized love letters',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'compliment-photo-series',
    title: 'Daily Compliment Photos',
    description: 'For one week, I\'ll send you a photo with a specific compliment about your beauty every day',
    category: 'words-affirmation',
    cost: 90,
    personalityMatch: 90,
    loveLanguageAlignment: { qualityTime: 50, wordsOfAffirmation: 95, physicalTouch: 60, actsOfService: 40, gifts: 70 },
    traitAlignment: { anxietySupport: 85, ldrFriendly: 100, sensoryAppeal: 90, creativityBoost: 60, comfortLevel: 85 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '1 week',
    redemptionInstructions: 'I will send you daily photos with personalized compliments',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  // PHYSICAL TOUCH & INTIMACY (LDR-adapted)
  {
    id: 'cuddle-session-irl',
    title: 'Marathon Cuddle Session',
    description: 'During our next visit: unlimited cuddles with no time limit - pure physical closeness',
    category: 'physical-touch',
    cost: 200,
    personalityMatch: 95,
    loveLanguageAlignment: { qualityTime: 90, wordsOfAffirmation: 60, physicalTouch: 100, actsOfService: 50, gifts: 40 },
    traitAlignment: { anxietySupport: 95, ldrFriendly: 50, sensoryAppeal: 100, creativityBoost: 30, comfortLevel: 100 },
    redemptionType: 'next-visit',
    estimatedFulfillmentTime: 'Next visit',
    redemptionInstructions: 'Redeemable during our next in-person visit for unlimited cuddles',
    ldrFriendly: false,
    requiresConsent: false,
    printable: true,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'virtual-hug-delivery',
    title: 'Virtual Hug Delivery Service',
    description: 'Anytime you need a hug, text "hug please" and get an immediate voice message + virtual hug GIF',
    category: 'physical-touch',
    cost: 60,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 70, wordsOfAffirmation: 80, physicalTouch: 90, actsOfService: 70, gifts: 50 },
    traitAlignment: { anxietySupport: 90, ldrFriendly: 100, sensoryAppeal: 70, creativityBoost: 40, comfortLevel: 95 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Immediate',
    redemptionInstructions: 'Text "hug please" anytime for instant virtual hug',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  // ACTS OF SERVICE CATEGORY
  {
    id: 'tech-support-session',
    title: 'Personal Tech Support',
    description: 'I will fix any technical issue you have, no matter how long it takes - your personal IT support',
    category: 'acts-service',
    cost: 90,
    personalityMatch: 80,
    loveLanguageAlignment: { qualityTime: 60, wordsOfAffirmation: 40, physicalTouch: 20, actsOfService: 100, gifts: 30 },
    traitAlignment: { anxietySupport: 70, ldrFriendly: 100, sensoryAppeal: 30, creativityBoost: 40, comfortLevel: 85 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Immediate',
    redemptionInstructions: 'Contact me with any tech issue and I will help you solve it',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'surprise-food-delivery',
    title: 'Surprise Food Delivery',
    description: 'Your favorite meal delivered to your door as a surprise - I\'ll coordinate everything',
    category: 'acts-service',
    cost: 180,
    personalityMatch: 88,
    loveLanguageAlignment: { qualityTime: 50, wordsOfAffirmation: 60, physicalTouch: 30, actsOfService: 95, gifts: 85 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 90, sensoryAppeal: 80, creativityBoost: 40, comfortLevel: 90 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: '1-2 hours',
    redemptionInstructions: 'I will arrange for your favorite meal to be delivered to you',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'homework-help-session',
    title: 'Study Buddy Session',
    description: 'I\'ll help you with homework, assignments, or studying - we can work together via video call',
    category: 'acts-service',
    cost: 70,
    personalityMatch: 75,
    loveLanguageAlignment: { qualityTime: 80, wordsOfAffirmation: 60, physicalTouch: 20, actsOfService: 90, gifts: 30 },
    traitAlignment: { anxietySupport: 80, ldrFriendly: 100, sensoryAppeal: 40, creativityBoost: 60, comfortLevel: 80 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'Schedule a study session and I\'ll help you with your work',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  // SENSORY & AESTHETIC CATEGORY (visual/tactile preferences)
  {
    id: 'aesthetic-room-makeover',
    title: 'Room Aesthetic Consultation',
    description: 'I\'ll help you plan and design your room to be even more cute and cozy - Pinterest board included',
    category: 'sensory-aesthetic',
    cost: 110,
    personalityMatch: 90,
    loveLanguageAlignment: { qualityTime: 80, wordsOfAffirmation: 60, physicalTouch: 40, actsOfService: 85, gifts: 90 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 90, sensoryAppeal: 100, creativityBoost: 95, comfortLevel: 85 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: '2-3 days',
    redemptionInstructions: 'We\'ll plan your room makeover together with mood boards and shopping lists',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'perfume-scarf-surprise',
    title: 'Perfume-Scented Comfort Item',
    description: 'A soft scarf or small plushie sprayed with my perfume, shipped to you for comfort',
    category: 'sensory-aesthetic',
    cost: 130,
    personalityMatch: 95,
    loveLanguageAlignment: { qualityTime: 60, wordsOfAffirmation: 50, physicalTouch: 95, actsOfService: 70, gifts: 90 },
    traitAlignment: { anxietySupport: 95, ldrFriendly: 80, sensoryAppeal: 100, creativityBoost: 50, comfortLevel: 90 },
    redemptionType: 'physical',
    estimatedFulfillmentTime: '1-2 weeks',
    redemptionInstructions: 'I will send you a comfort item with my scent for when you miss me',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  // CREATIVE & FUN CATEGORY (high openness)
  {
    id: 'custom-playlist-creation',
    title: 'Personalized Playlist',
    description: 'A custom playlist of 30+ songs that remind me of you, with explanations for each choice',
    category: 'creative-fun',
    cost: 65,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 70, wordsOfAffirmation: 80, physicalTouch: 40, actsOfService: 60, gifts: 85 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 100, sensoryAppeal: 90, creativityBoost: 90, comfortLevel: 90 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '2-3 days',
    redemptionInstructions: 'I will create a personalized playlist with song explanations',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'photo-collage-creation',
    title: 'Memory Photo Collage',
    description: 'A beautiful digital collage of our favorite photos together with cute decorations and quotes',
    category: 'creative-fun',
    cost: 95,
    personalityMatch: 88,
    loveLanguageAlignment: { qualityTime: 80, wordsOfAffirmation: 70, physicalTouch: 50, actsOfService: 70, gifts: 95 },
    traitAlignment: { anxietySupport: 70, ldrFriendly: 90, sensoryAppeal: 95, creativityBoost: 85, comfortLevel: 90 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '3-5 days',
    redemptionInstructions: 'I will create a beautiful photo collage of our memories',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  // LDR-SPECIFIC CATEGORY
  {
    id: 'countdown-calendar',
    title: 'Visit Countdown Calendar',
    description: 'A cute digital countdown calendar for our next visit with daily surprises and messages',
    category: 'ldr-specific',
    cost: 85,
    personalityMatch: 92,
    loveLanguageAlignment: { qualityTime: 85, wordsOfAffirmation: 80, physicalTouch: 60, actsOfService: 70, gifts: 75 },
    traitAlignment: { anxietySupport: 85, ldrFriendly: 100, sensoryAppeal: 80, creativityBoost: 70, comfortLevel: 90 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: '1-2 days',
    redemptionInstructions: 'I will create a countdown calendar with daily surprises until our next visit',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'timezone-sync-activity',
    title: 'Synchronized Activity',
    description: 'We do the same activity at the same time despite the distance - cooking, watching sunset, etc.',
    category: 'ldr-specific',
    cost: 75,
    personalityMatch: 90,
    loveLanguageAlignment: { qualityTime: 95, wordsOfAffirmation: 60, physicalTouch: 40, actsOfService: 50, gifts: 60 },
    traitAlignment: { anxietySupport: 80, ldrFriendly: 100, sensoryAppeal: 70, creativityBoost: 80, comfortLevel: 85 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'We\'ll plan a synchronized activity to do together despite the distance',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  // INTIMATE CATEGORY (requires consent)
  {
    id: 'romantic-bath-guide',
    title: 'Romantic Bath Setup Guide',
    description: 'Detailed instructions for creating the perfect romantic bath experience, with my voice guidance',
    category: 'intimate',
    cost: 120,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 70, wordsOfAffirmation: 60, physicalTouch: 90, actsOfService: 80, gifts: 60 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 80, sensoryAppeal: 95, creativityBoost: 60, comfortLevel: 70 },
    redemptionType: 'immediate',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'I will provide a complete guide for a romantic bath experience',
    ldrFriendly: true,
    requiresConsent: true,
    printable: true,
    digitalDelivery: true,
    unlockConditions: [{ type: 'quest_completion', value: 5 }], // Unlock after 5 quests
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'daddy-little-roleplay',
    title: 'Daddy/Little Roleplay Session',
    description: 'A safe, consensual daddy/little roleplay session with aftercare included',
    category: 'intimate',
    cost: 250,
    personalityMatch: 90,
    loveLanguageAlignment: { qualityTime: 85, wordsOfAffirmation: 80, physicalTouch: 95, actsOfService: 90, gifts: 60 },
    traitAlignment: { anxietySupport: 85, ldrFriendly: 70, sensoryAppeal: 80, creativityBoost: 60, comfortLevel: 75 },
    redemptionType: 'scheduled',
    estimatedFulfillmentTime: 'Scheduled session',
    redemptionInstructions: 'Schedule a safe roleplay session with proper consent and aftercare',
    ldrFriendly: true,
    requiresConsent: true,
    printable: false,
    digitalDelivery: false,
    unlockConditions: [{ type: 'quest_completion', value: 10 }], // Unlock after 10 quests
    isPurchased: false,
    isRedeemed: false
  },
  
  // SURPRISE CATEGORY
  {
    id: 'mystery-surprise-box',
    title: 'Mystery Surprise Box',
    description: 'A surprise package with 3-5 small items chosen specifically for you - contents are a secret!',
    category: 'surprise',
    cost: 200,
    personalityMatch: 85,
    loveLanguageAlignment: { qualityTime: 60, wordsOfAffirmation: 70, physicalTouch: 50, actsOfService: 80, gifts: 100 },
    traitAlignment: { anxietySupport: 60, ldrFriendly: 80, sensoryAppeal: 90, creativityBoost: 80, comfortLevel: 80 },
    redemptionType: 'physical',
    estimatedFulfillmentTime: '1-2 weeks',
    redemptionInstructions: 'I will curate and send you a surprise package of items chosen just for you',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  {
    id: 'surprise-video-call',
    title: 'Surprise Video Call',
    description: 'An unexpected romantic video call when you least expect it - I\'ll surprise you!',
    category: 'surprise',
    cost: 90,
    personalityMatch: 82,
    loveLanguageAlignment: { qualityTime: 90, wordsOfAffirmation: 70, physicalTouch: 60, actsOfService: 50, gifts: 60 },
    traitAlignment: { anxietySupport: 70, ldrFriendly: 100, sensoryAppeal: 60, creativityBoost: 60, comfortLevel: 75 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Within 24 hours',
    redemptionInstructions: 'I will surprise you with a romantic video call at an unexpected moment',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: false,
    isPurchased: false,
    isRedeemed: false
  },
  
  // CELEBRATION CATEGORY
  {
    id: 'achievement-celebration',
    title: 'Personal Achievement Celebration',
    description: 'When you accomplish something important, I\'ll create a custom celebration just for you',
    category: 'celebration',
    cost: 100,
    personalityMatch: 88,
    loveLanguageAlignment: { qualityTime: 80, wordsOfAffirmation: 95, physicalTouch: 50, actsOfService: 70, gifts: 80 },
    traitAlignment: { anxietySupport: 80, ldrFriendly: 90, sensoryAppeal: 70, creativityBoost: 80, comfortLevel: 90 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Same day',
    redemptionInstructions: 'Tell me about your achievement and I\'ll create a custom celebration',
    ldrFriendly: true,
    requiresConsent: false,
    printable: false,
    digitalDelivery: true,
    isPurchased: false,
    isRedeemed: false
  },
  
  // SPECIAL BIRTHDAY COUPON
  {
    id: 'birthday-unlimited-wish',
    title: '🎂 Birthday Special: Unlimited Wish',
    description: 'It\'s your birthday! This coupon is good for absolutely anything your heart desires - no limits!',
    category: 'celebration',
    cost: 50, // Special birthday discount
    personalityMatch: 100,
    loveLanguageAlignment: { qualityTime: 100, wordsOfAffirmation: 100, physicalTouch: 100, actsOfService: 100, gifts: 100 },
    traitAlignment: { anxietySupport: 100, ldrFriendly: 100, sensoryAppeal: 100, creativityBoost: 100, comfortLevel: 100 },
    redemptionType: 'on-demand',
    estimatedFulfillmentTime: 'Immediate',
    redemptionInstructions: 'Tell me what you want most and I\'ll make it happen - no limits on your birthday!',
    ldrFriendly: true,
    requiresConsent: false,
    printable: true,
    digitalDelivery: false,
    unlockConditions: [{ type: 'date', value: '2025-08-12' }], // Only available on birthday
    isPurchased: false,
    isRedeemed: false
  }
];

// Helper functions for coupon system
export const getCouponsByCategory = (category: PersonalityCoupon['category']): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS.filter(coupon => coupon.category === category);
};

export const getAvailableCoupons = (): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS.filter(coupon => {
    // Check unlock conditions
    if (coupon.unlockConditions) {
      return coupon.unlockConditions.every(condition => checkUnlockCondition(condition));
    }
    return true;
  });
};

export const getCouponsByPersonalityMatch = (minMatch: number = 80): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS
    .filter(coupon => coupon.personalityMatch >= minMatch)
    .sort((a, b) => b.personalityMatch - a.personalityMatch);
};

export const getCouponsByLoveLanguage = (loveLanguage: keyof PersonalityCoupon['loveLanguageAlignment']): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS
    .filter(coupon => coupon.loveLanguageAlignment[loveLanguage] >= 70)
    .sort((a, b) => b.loveLanguageAlignment[loveLanguage] - a.loveLanguageAlignment[loveLanguage]);
};

export const getLDRFriendlyCoupons = (): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS.filter(coupon => coupon.ldrFriendly);
};

export const getComfortableCoupons = (minComfort: number = 80): PersonalityCoupon[] => {
  return PERSONALITY_MATCHED_COUPONS.filter(coupon => coupon.traitAlignment.comfortLevel >= minComfort);
};

const checkUnlockCondition = (condition: any): boolean => {
  const now = new Date();
  
  switch (condition.type) {
    case 'date':
      const targetDate = new Date(condition.value);
      return now >= targetDate;
    
    case 'quest_completion':
      // This would need to be connected to the quest system
      // For now, return true
      return true;
    
    case 'coin_threshold':
      // This would need to be connected to the currency system
      // For now, return true
      return true;
    
    default:
      return true;
  }
};

// Purchase and redemption functions
export const purchaseCoupon = (couponId: string, userCoins: number): { success: boolean; message: string; newBalance: number } => {
  const coupon = PERSONALITY_MATCHED_COUPONS.find(c => c.id === couponId);
  
  if (!coupon) {
    return { success: false, message: 'Coupon not found', newBalance: userCoins };
  }
  
  if (coupon.isPurchased) {
    return { success: false, message: 'Coupon already purchased', newBalance: userCoins };
  }
  
  if (userCoins < coupon.cost) {
    return { success: false, message: 'Not enough coins', newBalance: userCoins };
  }
  
  // Purchase the coupon
  coupon.isPurchased = true;
  coupon.purchaseDate = new Date();
  
  const newBalance = userCoins - coupon.cost;
  
  return {
    success: true,
    message: `Successfully purchased "${coupon.title}"! Check your redeemed coupons to use it.`,
    newBalance
  };
};

export const redeemCoupon = (couponId: string, redemptionNotes?: string): { success: boolean; message: string } => {
  const coupon = PERSONALITY_MATCHED_COUPONS.find(c => c.id === couponId);
  
  if (!coupon) {
    return { success: false, message: 'Coupon not found' };
  }
  
  if (!coupon.isPurchased) {
    return { success: false, message: 'Coupon not purchased yet' };
  }
  
  if (coupon.isRedeemed) {
    return { success: false, message: 'Coupon already redeemed' };
  }
  
  // Redeem the coupon
  coupon.isRedeemed = true;
  coupon.redemptionDate = new Date();
  coupon.redemptionNotes = redemptionNotes;
  
  return {
    success: true,
    message: `Successfully redeemed "${coupon.title}"! ${coupon.redemptionInstructions}`
  };
};