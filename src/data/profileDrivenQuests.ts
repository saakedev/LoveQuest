/**
 * Profile-Driven Quest System for Kat
 * Generates quests based on comprehensive personality profile
 * 
 * Quest types:
 * - Daily: Small, routine quests that build connection
 * - Weekly: Medium quests that create shared experiences  
 * - Special: Event-based quests for birthdays, anniversaries
 * - LDR: Long-distance relationship specific quests
 * - Personality: Quests tailored to specific personality traits
 */

import { KAT_PERSONALITY_PROFILE, ComprehensivePersonalityProfile } from './comprehensivePersonalityProfile';
import { KAT_LINGUISTIC_FINGERPRINT } from './linguisticFingerprint';

// Enhanced quest interface with personality matching
export interface PersonalityQuest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special' | 'ldr' | 'personality' | 'anniversary' | 'birthday';
  difficulty: 'easy' | 'medium' | 'hard';
  coinReward: number;
  
  // Personality matching
  personalityMatch: number; // 0-100 how well this matches her profile
  loveLanguageAlignment: {
    qualityTime: number;
    wordsOfAffirmation: number;
    physicalTouch: number;
    actsOfService: number;
    gifts: number;
  };
  
  // Completion requirements
  completionType: 'text' | 'photo' | 'audio' | 'choice' | 'action' | 'time-based';
  completionData?: any;
  
  // Unlock conditions
  unlockConditions?: {
    type: 'time' | 'coins_earned' | 'quests_completed' | 'date' | 'emotional_state';
    value: any;
  }[];
  
  // Timing and availability
  availableHours?: number[]; // Hours when quest is available (0-23)
  expiresAt?: Date;
  repeatInterval?: 'daily' | 'weekly' | 'monthly' | 'never';
  
  // LDR considerations
  ldrFriendly: boolean;
  timezoneAware: boolean;
  requiresPartnerPresence: boolean;
  
  // Emotional considerations
  emotionalSafety: 'safe' | 'moderate' | 'sensitive'; // For anxious attachment
  triggerWarnings?: string[];
  comfortLevel: number; // 0-100, higher = more comfortable for her
  
  // Completion tracking
  isCompleted: boolean;
  completedAt?: Date;
  completionNotes?: string;
}

// Quest templates based on personality analysis
export const PERSONALITY_DRIVEN_QUEST_TEMPLATES: PersonalityQuest[] = [
  // Daily quests - high frequency, low effort, high emotional reward
  {
    id: 'daily-morning-affirmation',
    title: 'Good Morning, Beautiful',
    description: 'Start your day by telling me how you slept and what you\'re looking forward to today',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 50,
    personalityMatch: 95, // Perfect for anxious attachment + words of affirmation
    loveLanguageAlignment: {
      qualityTime: 80,
      wordsOfAffirmation: 95,
      physicalTouch: 20,
      actsOfService: 30,
      gifts: 10
    },
    completionType: 'text',
    unlockConditions: [{ type: 'time', value: { start: 6, end: 12 } }], // Morning only
    availableHours: [6, 7, 8, 9, 10, 11],
    repeatInterval: 'daily',
    ldrFriendly: true,
    timezoneAware: true,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 95,
    isCompleted: false
  },
  
  {
    id: 'daily-reassurance-check',
    title: 'How Are We Doing?',
    description: 'Quick check-in: How are you feeling about us today? Any worries I can help with?',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 75,
    personalityMatch: 98, // Perfect for anxious attachment
    loveLanguageAlignment: {
      qualityTime: 90,
      wordsOfAffirmation: 95,
      physicalTouch: 30,
      actsOfService: 70,
      gifts: 20
    },
    completionType: 'text',
    repeatInterval: 'daily',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 90,
    isCompleted: false
  },
  
  {
    id: 'daily-photo-share',
    title: 'Show Me Your Pretty Face',
    description: 'Send me a selfie so I can see your beautiful smile today 📸',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 50,
    personalityMatch: 85, // Good for visual sensory preference
    loveLanguageAlignment: {
      qualityTime: 60,
      wordsOfAffirmation: 80,
      physicalTouch: 40,
      actsOfService: 30,
      gifts: 70
    },
    completionType: 'photo',
    repeatInterval: 'daily',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 80,
    isCompleted: false
  },
  
  // Weekly quests - deeper connection, more effort
  {
    id: 'weekly-memory-creation',
    title: 'Create a New Memory',
    description: 'Do something special today and share it with me - could be trying a new café, taking a pretty photo, or just enjoying a moment',
    type: 'weekly',
    difficulty: 'medium',
    coinReward: 150,
    personalityMatch: 90,
    loveLanguageAlignment: {
      qualityTime: 95,
      wordsOfAffirmation: 60,
      physicalTouch: 30,
      actsOfService: 40,
      gifts: 80
    },
    completionType: 'photo',
    repeatInterval: 'weekly',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 85,
    isCompleted: false
  },
  
  {
    id: 'weekly-voice-message',
    title: 'Send Me Your Voice',
    description: 'Record a voice message telling me about your week - your voice is my favorite sound',
    type: 'weekly',
    difficulty: 'medium',
    coinReward: 150,
    personalityMatch: 88,
    loveLanguageAlignment: {
      qualityTime: 85,
      wordsOfAffirmation: 90,
      physicalTouch: 60,
      actsOfService: 30,
      gifts: 50
    },
    completionType: 'audio',
    repeatInterval: 'weekly',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 75, // Slightly lower as some people are shy about voice
    isCompleted: false
  },
  
  // LDR-specific quests
  {
    id: 'ldr-virtual-date-planning',
    title: 'Plan Our Next Virtual Date',
    description: 'Choose what we should do together on our next video call - movie, games, cooking together, or just talking?',
    type: 'ldr',
    difficulty: 'easy',
    coinReward: 75,
    personalityMatch: 95, // Perfect for quality time love language
    loveLanguageAlignment: {
      qualityTime: 100,
      wordsOfAffirmation: 50,
      physicalTouch: 20,
      actsOfService: 60,
      gifts: 40
    },
    completionType: 'choice',
    completionData: {
      options: [
        'Watch a movie together',
        'Play Minecraft or Stardew Valley',
        'Cook the same meal while video calling',
        'Just talk and catch up',
        'Play 20 questions or truth/dare',
        'Show each other our rooms/spaces'
      ]
    },
    repeatInterval: 'weekly',
    ldrFriendly: true,
    timezoneAware: true,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 95,
    isCompleted: false
  },
  
  {
    id: 'ldr-timezone-goodnight',
    title: 'Send a Goodnight Message',
    description: 'Send me a sweet goodnight message considering our time difference - I love hearing from you before bed',
    type: 'ldr',
    difficulty: 'easy',
    coinReward: 50,
    personalityMatch: 92,
    loveLanguageAlignment: {
      qualityTime: 70,
      wordsOfAffirmation: 95,
      physicalTouch: 40,
      actsOfService: 60,
      gifts: 30
    },
    completionType: 'text',
    unlockConditions: [{ type: 'time', value: { start: 20, end: 23 } }], // Evening time
    availableHours: [20, 21, 22, 23],
    repeatInterval: 'daily',
    ldrFriendly: true,
    timezoneAware: true,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 90,
    isCompleted: false
  },
  
  // Personality-specific quests (based on her traits)
  {
    id: 'personality-anxiety-comfort',
    title: 'Share What\'s Worrying You',
    description: 'If something is making you anxious today, share it with me. Let me help carry the worry with you',
    type: 'personality',
    difficulty: 'medium',
    coinReward: 150,
    personalityMatch: 95, // Perfect for high neuroticism + anxious attachment
    loveLanguageAlignment: {
      qualityTime: 90,
      wordsOfAffirmation: 85,
      physicalTouch: 70,
      actsOfService: 95,
      gifts: 30
    },
    completionType: 'text',
    repeatInterval: 'never', // Available when needed
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'sensitive', // Deals with anxiety
    comfortLevel: 70,
    isCompleted: false
  },
  
  {
    id: 'personality-creative-expression',
    title: 'Show Me Your Creativity',
    description: 'Create something beautiful - could be decorating your room, trying a new makeup look, or making something cute',
    type: 'personality',
    difficulty: 'medium',
    coinReward: 150,
    personalityMatch: 85, // Good for high openness + visual sensory preference
    loveLanguageAlignment: {
      qualityTime: 60,
      wordsOfAffirmation: 70,
      physicalTouch: 30,
      actsOfService: 40,
      gifts: 90
    },
    completionType: 'photo',
    repeatInterval: 'weekly',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 85,
    isCompleted: false
  },
  
  // Special event quests
  {
    id: 'birthday-surprise-reaction',
    title: '🎂 Birthday Surprise Reaction',
    description: 'Tell me what you think of your birthday surprise! How does it feel to have your own personalized love quest?',
    type: 'birthday',
    difficulty: 'easy',
    coinReward: 50, // Special birthday reward (capped)
    personalityMatch: 100,
    loveLanguageAlignment: {
      qualityTime: 90,
      wordsOfAffirmation: 95,
      physicalTouch: 60,
      actsOfService: 80,
      gifts: 100
    },
    completionType: 'text',
    unlockConditions: [{ type: 'date', value: '2025-08-12' }], // Birthday only
    repeatInterval: 'never',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 100,
    isCompleted: false
  },
  
  {
    id: 'anniversary-memory-share',
    title: 'Our Anniversary Memory',
    description: 'Share your favorite memory from our relationship so far - October 16th feels like yesterday but also forever ago!',
    type: 'anniversary',
    difficulty: 'medium',
    coinReward: 200,
    personalityMatch: 95,
    loveLanguageAlignment: {
      qualityTime: 95,
      wordsOfAffirmation: 80,
      physicalTouch: 60,
      actsOfService: 50,
      gifts: 70
    },
    completionType: 'text',
    unlockConditions: [{ type: 'date', value: '2025-10-10' }], // Week before anniversary
    repeatInterval: 'never',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 90,
    isCompleted: false
  }
];

// Quest generation functions
export const generatePersonalizedQuest = (
  profile: ComprehensivePersonalityProfile,
  questType: PersonalityQuest['type'],
  currentEmotionalState?: string
): PersonalityQuest => {
  const availableQuests = PERSONALITY_DRIVEN_QUEST_TEMPLATES.filter(q => q.type === questType);
  
  if (availableQuests.length === 0) {
    // Generate a basic quest if no templates available
    return createBasicQuest(questType, profile);
  }
  
  // Score quests based on personality match and current state
  const scoredQuests = availableQuests.map(quest => ({
    quest,
    score: calculateQuestScore(quest, profile, currentEmotionalState)
  }));
  
  // Sort by score and return the best match
  scoredQuests.sort((a, b) => b.score - a.score);
  return { ...scoredQuests[0].quest, id: `${scoredQuests[0].quest.id}-${Date.now()}` };
};

const calculateQuestScore = (
  quest: PersonalityQuest,
  profile: ComprehensivePersonalityProfile,
  emotionalState?: string
): number => {
  let score = quest.personalityMatch;
  
  // Boost score based on love language alignment
  const topLoveLanguage = Object.entries(profile.loveLanguages)
    .sort(([,a], [,b]) => b - a)[0][0] as keyof typeof quest.loveLanguageAlignment;
  
  score += quest.loveLanguageAlignment[topLoveLanguage] * 0.3;
  
  // Adjust for emotional state
  if (emotionalState === 'anxious' && quest.emotionalSafety === 'safe') {
    score += 20;
  }
  
  if (emotionalState === 'happy' && quest.comfortLevel > 80) {
    score += 15;
  }
  
  // Boost LDR-friendly quests
  if (quest.ldrFriendly) {
    score += 10;
  }
  
  return score;
};

const createBasicQuest = (
  questType: PersonalityQuest['type'],
  profile: ComprehensivePersonalityProfile
): PersonalityQuest => {
  const nickname = profile.nicknames[Math.floor(Math.random() * profile.nicknames.length)];
  
  return {
    id: `generated-${questType}-${Date.now()}`,
    title: `Special Quest for ${nickname}`,
    description: `A personalized quest created just for you, ${nickname}`,
    type: questType,
    difficulty: 'easy',
    coinReward: 50,
    personalityMatch: 70,
    loveLanguageAlignment: {
      qualityTime: 80,
      wordsOfAffirmation: 80,
      physicalTouch: 50,
      actsOfService: 60,
      gifts: 50
    },
    completionType: 'text',
    ldrFriendly: true,
    timezoneAware: false,
    requiresPartnerPresence: false,
    emotionalSafety: 'safe',
    comfortLevel: 80,
    isCompleted: false
  };
};

// Quest availability checking
export const isQuestAvailable = (quest: PersonalityQuest): boolean => {
  const now = new Date();
  const currentHour = now.getHours();
  
  // Check time-based availability
  if (quest.availableHours && !quest.availableHours.includes(currentHour)) {
    return false;
  }
  
  // Check unlock conditions
  if (quest.unlockConditions) {
    for (const condition of quest.unlockConditions) {
      if (!checkUnlockCondition(condition)) {
        return false;
      }
    }
  }
  
  // Check expiration
  if (quest.expiresAt && now > quest.expiresAt) {
    return false;
  }
  
  return true;
};

const checkUnlockCondition = (condition: any): boolean => {
  const now = new Date();
  
  switch (condition.type) {
    case 'time':
      const currentHour = now.getHours();
      return currentHour >= condition.value.start && currentHour <= condition.value.end;
    
    case 'date':
      const targetDate = new Date(condition.value);
      return now >= targetDate;
    
    // Add more condition types as needed
    default:
      return true;
  }
};

// Quest completion helpers
export const completeQuest = (
  questId: string,
  completionData: any,
  profile: ComprehensivePersonalityProfile
): { success: boolean; message: string; coinReward: number } => {
  // Find the quest
  const quest = PERSONALITY_DRIVEN_QUEST_TEMPLATES.find(q => q.id === questId);
  
  if (!quest) {
    return { success: false, message: 'Quest not found', coinReward: 0 };
  }
  
  // Mark as completed
  quest.isCompleted = true;
  quest.completedAt = new Date();
  quest.completionNotes = JSON.stringify(completionData);
  
  // Generate personalized completion message
  const nickname = profile.nicknames[Math.floor(Math.random() * profile.nicknames.length)];
  const message = `Amazing work, ${nickname}! You've completed "${quest.title}" and earned ${quest.coinReward} coins! 💕`;
  
  return {
    success: true,
    message,
    coinReward: quest.coinReward
  };
};

// Get quests for current user state
export const getAvailableQuests = (
  profile: ComprehensivePersonalityProfile,
  emotionalState?: string,
  questTypes?: PersonalityQuest['type'][]
): PersonalityQuest[] => {
  let availableQuests = PERSONALITY_DRIVEN_QUEST_TEMPLATES.filter(quest => 
    !quest.isCompleted && isQuestAvailable(quest)
  );
  
  if (questTypes) {
    availableQuests = availableQuests.filter(quest => questTypes.includes(quest.type));
  }
  
  // Sort by personality match and emotional appropriateness
  return availableQuests
    .map(quest => ({
      quest,
      score: calculateQuestScore(quest, profile, emotionalState)
    }))
    .sort((a, b) => b.score - a.score)
    .map(item => item.quest)
    .slice(0, 10); // Return top 10 quests
};