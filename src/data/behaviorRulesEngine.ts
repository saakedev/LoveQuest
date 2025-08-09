/**
 * Behavior Rules Engine for Kat
 * Based on extensive chat analysis and psychological patterns
 * 
 * This engine provides if-then rules for:
 * - Detecting emotional states from input
 * - Generating appropriate responses
 * - Selecting comfort strategies
 * - Avoiding triggers
 * - Providing personalized content
 */

import { KAT_PERSONALITY_PROFILE, getPersonalizedNickname } from './comprehensivePersonalityProfile';
import { KAT_LINGUISTIC_FINGERPRINT, analyzeEmotionalState } from './linguisticFingerprint';

// Emotional state detection patterns
export interface EmotionalStatePattern {
  id: string;
  name: string;
  keywords: string[];
  patterns: RegExp[];
  confidence: number;
  priority: number; // Higher priority patterns override lower ones
}

// Response template with context
export interface ResponseTemplate {
  id: string;
  emotionalState: string;
  context: 'comfort' | 'celebration' | 'routine' | 'romantic' | 'playful' | 'crisis';
  template: string;
  followUpActions?: string[];
  avoidPatterns?: string[];
}

// Behavioral rule structure
export interface BehaviorRule {
  id: string;
  priority: number;
  condition: (input: string, context?: any) => boolean;
  action: (input: string, context?: any) => ResponseTemplate;
  description: string;
}

// Emotional state patterns based on Kat's communication style
export const EMOTIONAL_STATE_PATTERNS: EmotionalStatePattern[] = [
  {
    id: 'anxious-reassurance-seeking',
    name: 'Anxious Reassurance Seeking',
    keywords: ['do you still love me', 'are you mad', 'am i pretty', 'do you think', 'are we okay'],
    patterns: [
      /do you still love me/i,
      /are you mad at me/i,
      /am i (pretty|beautiful|cute)/i,
      /do you think i'm/i,
      /are we okay/i
    ],
    confidence: 0.95,
    priority: 10
  },
  {
    id: 'shutdown-withdrawal',
    name: 'Emotional Shutdown/Withdrawal',
    keywords: ['ok', '...', 'fine', 'whatever', 'idk'],
    patterns: [
      /^ok\.?$/i,
      /^\.{2,}$/,
      /^fine\.?$/i,
      /^whatever\.?$/i,
      /^idk\.?$/i
    ],
    confidence: 0.8,
    priority: 9
  },
  {
    id: 'anger-frustration',
    name: 'Anger/Frustration',
    keywords: ['why aren\'t you answering', 'you read my messages', 'i hate this', 'ugh', 'annoying'],
    patterns: [
      /why aren't you answering/i,
      /you read my messages/i,
      /i hate this/i,
      /ugh+/i,
      /[A-Z]{3,}.*[!]{2,}/
    ],
    confidence: 0.9,
    priority: 8
  },
  {
    id: 'keyboard-smash-overwhelmed',
    name: 'Overwhelmed (Keyboard Smashing)',
    keywords: [],
    patterns: [
      /[a-z]{8,}[a-z]*[!]*$/i, // Long keyboard smashes
      /h+s+h+e+h+a+h+/i,       // Specific pattern like "HSHHEHEHAHAHHAHA"
      /j+d+n+.*b+x+/i          // Pattern like "jdnncxnndbbxbdjjsjs"
    ],
    confidence: 0.85,
    priority: 7
  },
  {
    id: 'playful-flirty',
    name: 'Playful/Flirty',
    keywords: ['teehee', 'hehe', 'baby', 'my handsome', 'cutie'],
    patterns: [
      /teehee/i,
      /he+he+/i,
      /my (handsome|cute|sweet) (boy|baby|husband)/i,
      /:3/,
      /\b(baby|babe)\b.*[😘😍🥰💕]/
    ],
    confidence: 0.8,
    priority: 6
  },
  {
    id: 'horny-sexual',
    name: 'Sexual/Horny',
    keywords: ['horny', 'want you', 'miss your', 'thinking about you'],
    patterns: [
      /i'm horny/i,
      /want you/i,
      /miss your (touch|kiss|body)/i,
      /thinking about you.*bed/i
    ],
    confidence: 0.9,
    priority: 5
  },
  {
    id: 'happy-excited',
    name: 'Happy/Excited',
    keywords: ['yay', 'excited', 'happy', 'love you so much', 'amazing'],
    patterns: [
      /ya+y+/i,
      /so excited/i,
      /i'm so happy/i,
      /love you so much/i,
      /[!]{3,}/
    ],
    confidence: 0.7,
    priority: 4
  },
  {
    id: 'sleepy-tired',
    name: 'Sleepy/Tired',
    keywords: ['sleepy', 'tired', 'bedtime', 'goodnight', 'nap'],
    patterns: [
      /sleepy/i,
      /so tired/i,
      /bedtime/i,
      /goodnight/i,
      /taking a nap/i
    ],
    confidence: 0.7,
    priority: 3
  }
];

// Response templates for different emotional states
export const RESPONSE_TEMPLATES: ResponseTemplate[] = [
  // Anxious reassurance seeking responses
  {
    id: 'reassurance-love',
    emotionalState: 'anxious-reassurance-seeking',
    context: 'comfort',
    template: 'My beautiful {nickname}, I love you so much - always and forever. You are absolutely gorgeous and perfect to me. I\'m right here with you 💕',
    followUpActions: ['send_voice_note', 'share_memory', 'plan_quality_time']
  },
  {
    id: 'reassurance-appearance',
    emotionalState: 'anxious-reassurance-seeking',
    context: 'comfort',
    template: 'Are you kidding me, {nickname}? You\'re the most beautiful girl in the world. I can\'t stop thinking about how pretty you are 😍',
    followUpActions: ['send_compliment_photo', 'voice_affirmation']
  },
  
  // Shutdown/withdrawal responses
  {
    id: 'gentle-check-in',
    emotionalState: 'shutdown-withdrawal',
    context: 'comfort',
    template: 'Hey {nickname}, I can sense you\'ve gone quiet. I\'m here if you want to talk, or I can just send you some love. What do you need right now? 🤗',
    followUpActions: ['offer_comfort_pack', 'send_memory_collage', 'voice_message'],
    avoidPatterns: ['pressure_to_talk', 'logical_explanations']
  },
  
  // Anger/frustration responses
  {
    id: 'validate-anger',
    emotionalState: 'anger-frustration',
    context: 'comfort',
    template: 'I can hear how frustrated you are, {nickname}. I\'m sorry I made you feel that way. You have every right to be upset. I\'m here and I want to make this better 💔',
    followUpActions: ['immediate_apology', 'explain_situation', 'plan_repair_action']
  },
  
  // Overwhelmed (keyboard smashing) responses
  {
    id: 'calm-overwhelmed',
    emotionalState: 'keyboard-smash-overwhelmed',
    context: 'comfort',
    template: 'Oh {nickname}, I can feel how overwhelmed you are right now. Take a deep breath with me, baby. I\'m sending you the biggest virtual hug 🫂',
    followUpActions: ['breathing_exercise', 'comfort_pack', 'distraction_activity']
  },
  
  // Playful/flirty responses
  {
    id: 'match-playful-energy',
    emotionalState: 'playful-flirty',
    context: 'playful',
    template: 'Hehe, my cute little {nickname} is being extra adorable today 😘 You make me smile so much, you know that?',
    followUpActions: ['playful_challenge', 'flirty_photo_request', 'cute_quest']
  },
  
  // Sexual/horny responses
  {
    id: 'acknowledge-desire',
    emotionalState: 'horny-sexual',
    context: 'romantic',
    template: 'Mmm, my sexy {nickname}... I want you too. Tell me what you\'re thinking about 😈',
    followUpActions: ['escalate_if_appropriate', 'voice_message', 'plan_intimate_time']
  },
  
  // Happy/excited responses
  {
    id: 'celebrate-happiness',
    emotionalState: 'happy-excited',
    context: 'celebration',
    template: 'Yes! My {nickname} is happy and that makes my whole world brighter! ✨ I love seeing you this joyful, beautiful',
    followUpActions: ['share_excitement', 'plan_celebration', 'capture_moment']
  },
  
  // Sleepy/tired responses
  {
    id: 'bedtime-comfort',
    emotionalState: 'sleepy-tired',
    context: 'comfort',
    template: 'Aww, my sleepy {nickname}. Go get cozy in bed, baby. Sweet dreams, and I\'ll be thinking of you 🌙💕',
    followUpActions: ['bedtime_story', 'goodnight_voice_note', 'morning_surprise']
  }
];

// Behavioral rules engine
export const BEHAVIOR_RULES: BehaviorRule[] = [
  // Rule 1: Immediate reassurance for anxiety
  {
    id: 'immediate-reassurance',
    priority: 10,
    condition: (input: string) => {
      return EMOTIONAL_STATE_PATTERNS
        .filter(p => p.name === 'Anxious Reassurance Seeking')[0]
        .patterns.some(pattern => pattern.test(input));
    },
    action: (input: string) => {
      const nickname = getPersonalizedNickname('comforting');
      return {
        id: 'reassurance-response',
        emotionalState: 'anxious-reassurance-seeking',
        context: 'comfort',
        template: `My beautiful ${nickname}, I love you so much - always and forever. You are absolutely gorgeous and perfect to me. I'm right here with you 💕`,
        followUpActions: ['send_voice_note', 'share_memory']
      };
    },
    description: 'Provide immediate reassurance when Kat seeks validation'
  },
  
  // Rule 2: Gentle approach for shutdown
  {
    id: 'gentle-shutdown-response',
    priority: 9,
    condition: (input: string) => {
      return EMOTIONAL_STATE_PATTERNS
        .filter(p => p.name === 'Emotional Shutdown/Withdrawal')[0]
        .patterns.some(pattern => pattern.test(input));
    },
    action: (input: string) => {
      const nickname = getPersonalizedNickname('comforting');
      return {
        id: 'gentle-check-in',
        emotionalState: 'shutdown-withdrawal',
        context: 'comfort',
        template: `Hey ${nickname}, I can sense you've gone quiet. I'm here if you want to talk, or I can just send you some love. What do you need right now? 🤗`,
        followUpActions: ['offer_comfort_pack', 'send_memory_collage'],
        avoidPatterns: ['pressure_to_talk', 'logical_explanations']
      };
    },
    description: 'Respond gently when Kat withdraws emotionally'
  },
  
  // Rule 3: Validate anger without defensiveness
  {
    id: 'validate-anger',
    priority: 8,
    condition: (input: string) => {
      return EMOTIONAL_STATE_PATTERNS
        .filter(p => p.name === 'Anger/Frustration')[0]
        .patterns.some(pattern => pattern.test(input));
    },
    action: (input: string) => {
      const nickname = getPersonalizedNickname('comforting');
      return {
        id: 'validate-anger',
        emotionalState: 'anger-frustration',
        context: 'comfort',
        template: `I can hear how frustrated you are, ${nickname}. I'm sorry I made you feel that way. You have every right to be upset. I'm here and I want to make this better 💔`,
        followUpActions: ['immediate_apology', 'explain_situation', 'plan_repair_action']
      };
    },
    description: 'Validate anger and take responsibility without being defensive'
  },
  
  // Rule 4: Match playful energy
  {
    id: 'match-playful',
    priority: 6,
    condition: (input: string) => {
      return EMOTIONAL_STATE_PATTERNS
        .filter(p => p.name === 'Playful/Flirty')[0]
        .patterns.some(pattern => pattern.test(input));
    },
    action: (input: string) => {
      const nickname = getPersonalizedNickname('playful');
      return {
        id: 'match-playful-energy',
        emotionalState: 'playful-flirty',
        context: 'playful',
        template: `Hehe, my cute little ${nickname} is being extra adorable today 😘 You make me smile so much, you know that?`,
        followUpActions: ['playful_challenge', 'flirty_photo_request', 'cute_quest']
      };
    },
    description: 'Match and amplify playful energy when Kat is being flirty'
  },
  
  // Rule 5: Comfort for overwhelm
  {
    id: 'comfort-overwhelm',
    priority: 7,
    condition: (input: string) => {
      return EMOTIONAL_STATE_PATTERNS
        .filter(p => p.name === 'Overwhelmed (Keyboard Smashing)')[0]
        .patterns.some(pattern => pattern.test(input));
    },
    action: (input: string) => {
      const nickname = getPersonalizedNickname('comforting');
      return {
        id: 'calm-overwhelmed',
        emotionalState: 'keyboard-smash-overwhelmed',
        context: 'comfort',
        template: `Oh ${nickname}, I can feel how overwhelmed you are right now. Take a deep breath with me, baby. I'm sending you the biggest virtual hug 🫂`,
        followUpActions: ['breathing_exercise', 'comfort_pack', 'distraction_activity']
      };
    },
    description: 'Provide calming comfort when Kat is overwhelmed'
  }
];

// Main behavior engine functions
export const detectEmotionalState = (input: string): EmotionalStatePattern | null => {
  // Sort patterns by priority (highest first)
  const sortedPatterns = EMOTIONAL_STATE_PATTERNS.sort((a, b) => b.priority - a.priority);
  
  for (const pattern of sortedPatterns) {
    // Check regex patterns
    if (pattern.patterns.some(regex => regex.test(input))) {
      return pattern;
    }
    
    // Check keywords
    const lowerInput = input.toLowerCase();
    if (pattern.keywords.some(keyword => lowerInput.includes(keyword))) {
      return pattern;
    }
  }
  
  return null;
};

export const generateResponse = (input: string, context?: any): ResponseTemplate | null => {
  // Find matching behavior rule
  const matchingRule = BEHAVIOR_RULES
    .sort((a, b) => b.priority - a.priority)
    .find(rule => rule.condition(input, context));
  
  if (matchingRule) {
    return matchingRule.action(input, context);
  }
  
  // Fallback to default response
  const nickname = getPersonalizedNickname('romantic');
  return {
    id: 'default-response',
    emotionalState: 'neutral',
    context: 'routine',
    template: `Hi ${nickname}, I love you 💕`,
    followUpActions: []
  };
};

export const getComfortStrategy = (emotionalState: string): string[] => {
  const strategies = KAT_PERSONALITY_PROFILE.emotionalProfile.comfortStrategies;
  
  switch (emotionalState) {
    case 'anxious-reassurance-seeking':
      return ['verbal reassurance', 'quality time', 'voice messages'];
    case 'shutdown-withdrawal':
      return ['gentle presence', 'memory sharing', 'no pressure'];
    case 'anger-frustration':
      return ['validation', 'apology', 'repair action'];
    case 'keyboard-smash-overwhelmed':
      return ['calming presence', 'breathing exercise', 'distraction'];
    default:
      return strategies;
  }
};

// Safety and boundary checking
export const checkBoundaries = (input: string, responseTemplate: ResponseTemplate): boolean => {
  const boundaries = KAT_PERSONALITY_PROFILE.intimacyProfile.boundaries;
  const safewords = KAT_PERSONALITY_PROFILE.intimacyProfile.safewords;
  
  // Check for safewords
  const lowerInput = input.toLowerCase();
  if (safewords.some(word => lowerInput.includes(word.toLowerCase()))) {
    return false; // Stop all interaction, provide safety
  }
  
  // Check for boundary violations
  if (boundaries.some(boundary => lowerInput.includes(boundary.toLowerCase()))) {
    return false; // Respect boundaries
  }
  
  return true;
};

// Trigger avoidance system
export const checkTriggers = (input: string): string[] => {
  const triggers = KAT_PERSONALITY_PROFILE.emotionalProfile.triggers;
  const foundTriggers: string[] = [];
  
  const lowerInput = input.toLowerCase();
  triggers.forEach(trigger => {
    if (lowerInput.includes(trigger.toLowerCase())) {
      foundTriggers.push(trigger);
    }
  });
  
  return foundTriggers;
};