/**
 * Quest Generator with Owner's Voice Integration
 * Generates personalized quests using Kat's personality profile and owner's communication style
 */

import { Quest } from '../store/questStore';
import { katPersonalityProfile } from '../data/katPersonalityProfile';
import { KAT_PERSONALITY_PROFILE } from '../data/comprehensivePersonalityProfile';
import { getPersonalizedNickname } from '../data/comprehensivePersonalityProfile';

// Owner's voice patterns from the micro-prompt
const OWNER_VOICE_PATTERNS = {
  greetings: [
    "Hey {nickname}, I have something special for us...",
    "Alright, my gorgeous {nickname}, here's something fun...",
    "My beautiful {nickname}, I thought of something perfect for you...",
    "Sweetheart, I have an idea that I think you'll love..."
  ],
  
  encouragement: [
    "You're absolutely crushing this, {nickname}",
    "Look at my incredible {nickname} being perfect as usual",
    "You're doing amazing, {nickname} - I'm so proud of you",
    "My gorgeous {nickname} never fails to amaze me"
  ],
  
  affection: [
    "I love you so much, {nickname}",
    "You're my everything, {nickname}",
    "My heart is so full because of you, {nickname}",
    "You make everything better just by being you, {nickname}"
  ]
};

// Quest templates with personality matching
const QUEST_TEMPLATES = {
  daily_connection: {
    titles: [
      "Good Morning, My {nickname}",
      "How's My Beautiful {nickname} Today?",
      "Check-in With Your Favorite Person",
      "Tell Me About Your Day, {nickname}"
    ],
    descriptions: [
      "Hey {nickname}, tell me how you're feeling today. I love starting my day knowing how my beautiful princess is doing 💕",
      "My gorgeous {nickname}, I want to hear everything - how you slept, what you're excited about, anything that's on your mind 🌸",
      "Sweetheart, you know I'm always thinking about you. Share what's going on in that beautiful mind of yours ✨"
    ],
    questions: [
      "How are you feeling today, {nickname}? Tell me everything!",
      "What's on your mind, beautiful? I'm here to listen 💕",
      "How did you sleep, {nickname}? What are you looking forward to today?"
    ]
  },
  
  memory_sharing: {
    titles: [
      "Share Something That Made You Smile",
      "Show Me Your World, {nickname}",
      "Capture a Beautiful Moment",
      "What Made You Happy Today?"
    ],
    descriptions: [
      "My gorgeous {nickname}, I want to see the world through your eyes. Share a photo or tell me about something that made you smile today 🌸",
      "Angel, your happiness is my favorite thing. Show me or tell me about a moment that felt special to you 💕",
      "Beautiful {nickname}, I love seeing what catches your eye and makes you happy. Share it with me! ✨"
    ],
    questions: [
      "What made you smile today, {nickname}? Show me or tell me about it!",
      "Share something beautiful you saw or experienced, sweetheart",
      "What moment from today do you want to remember, princess?"
    ]
  },
  
  voice_connection: {
    titles: [
      "Let Me Hear Your Beautiful Voice",
      "Send Me Your Sweet Voice, {nickname}",
      "Your Voice is My Favorite Sound",
      "Record Something for Me, Angel"
    ],
    descriptions: [
      "{nickname}, your voice is literally my favorite sound in the entire world. Record a little message for me - I miss hearing you talk 💕",
      "Angel, I could listen to you talk for hours. Send me a voice message about anything - your day, your thoughts, or just say you love me 🥰",
      "My beautiful {nickname}, your voice makes everything better. Record something sweet for me to listen to ✨"
    ],
    questions: [
      "Record a voice message for me, {nickname}. What do you want to tell me?",
      "Send me your voice, sweetheart. I miss hearing you talk 💕",
      "What do you want to say to me in your beautiful voice, princess?"
    ]
  },
  
  future_planning: {
    titles: [
      "Dream About Our Future, {nickname}",
      "Tell Me What You're Excited About",
      "Our Next Adventure Together",
      "What Are You Looking Forward To?"
    ],
    descriptions: [
      "My beautiful {nickname}, I know the distance is hard, but I love dreaming about our future together. What are you most excited about? 💕",
      "Sweetheart, tell me what you're looking forward to - could be our next visit, something we'll do together, or just a dream you have 🌸",
      "Princess, I love planning our future with you. Share what's making you excited about what's coming next ✨"
    ],
    questions: [
      "What are you most excited about for our future, {nickname}?",
      "Tell me about something you're looking forward to, beautiful",
      "What dreams do you have for us, sweetheart?"
    ]
  },
  
  comfort_support: {
    titles: [
      "Let Me Help You Feel Better",
      "Share What's Worrying You, {nickname}",
      "I'm Here for You, Angel",
      "Tell Me What You Need"
    ],
    descriptions: [
      "Hey {nickname}, I can sense you might need some extra love today. Tell me what's going on and let me help carry whatever you're feeling 💕",
      "My sweet {nickname}, you know I'm always here for you. Share what's on your heart and let me remind you how amazing you are 🌸",
      "Angel, if something is making you anxious or sad, please tell me. I want to help make it better ✨"
    ],
    questions: [
      "What's worrying you, {nickname}? Let me help",
      "How can I make you feel better today, sweetheart?",
      "Tell me what you need from me right now, beautiful"
    ]
  }
};

export interface QuestGenerationOptions {
  category?: keyof typeof QUEST_TEMPLATES;
  difficulty?: 'easy' | 'medium' | 'hard';
  type?: Quest['type'];
  emotionalContext?: 'happy' | 'anxious' | 'neutral' | 'playful';
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
}

export const generatePersonalizedQuest = (options: QuestGenerationOptions = {}): Quest => {
  const {
    category = getRandomCategory(),
    difficulty = 'easy',
    type = 'daily',
    emotionalContext = 'neutral',
    timeOfDay = getCurrentTimeOfDay()
  } = options;

  const template = QUEST_TEMPLATES[category];
  const nickname = getPersonalizedNickname(emotionalContext === 'anxious' ? 'comforting' : 'romantic');
  
  // Select random elements from template
  const title = getRandomElement(template.titles).replace('{nickname}', nickname);
  const description = getRandomElement(template.descriptions).replace('{nickname}', nickname);
  const question = getRandomElement(template.questions).replace('{nickname}', nickname);
  
  // Generate hints based on category and personality
  const hints = generateHints(category, nickname);
  
  // Calculate personality match score
  const personalityMatchScore = calculatePersonalityMatch(category, emotionalContext);
  
  // Determine completion type based on category
  const completionType = getCompletionType(category);
  
  // Calculate coin reward based on difficulty and personality match
  const baseCoins = calculateCoinReward(difficulty, personalityMatchScore);
  
  return {
    id: `generated-${category}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title,
    description,
    question,
    hints,
    category,
    type,
    difficulty,
    baseCoins,
    personalityMatchScore,
    completionType,
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + getExpirationTime(type)).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: getMaxRefreshes(category),
    isNsfw: false,
    isCompleted: false,
    
    // Legacy compatibility
    coinReward: baseCoins,
    personalityMatch: Math.round(personalityMatchScore * 100),
    ldrFriendly: true
  };
};

const getRandomCategory = (): keyof typeof QUEST_TEMPLATES => {
  const categories = Object.keys(QUEST_TEMPLATES) as (keyof typeof QUEST_TEMPLATES)[];
  return getRandomElement(categories);
};

const getCurrentTimeOfDay = (): 'morning' | 'afternoon' | 'evening' | 'night' => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
};

const getRandomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

const generateHints = (category: keyof typeof QUEST_TEMPLATES, nickname: string): string[] => {
  const hintTemplates = {
    daily_connection: [
      'Share how you\'re feeling right now',
      'Tell me about your plans for today',
      'Let me know if you need any encouragement',
      'Anything on your mind is worth sharing'
    ],
    memory_sharing: [
      'Could be a photo you took',
      'A moment that felt special',
      'Something cute you saw',
      'A memory that warmed your heart'
    ],
    voice_connection: [
      `Say "I love you" in your sweet voice`,
      'Tell me about something that happened today',
      'Just say whatever comes to mind',
      'I love hearing you laugh too'
    ],
    future_planning: [
      'Think about our next visit',
      'Share a dream you have for us',
      'Something you want to do together',
      'A goal you\'re excited about'
    ],
    comfort_support: [
      'Be honest about how you\'re feeling',
      'Tell me what would help right now',
      'Share what\'s making you anxious',
      'Let me know how I can support you'
    ]
  };
  
  return hintTemplates[category] || hintTemplates.daily_connection;
};

const calculatePersonalityMatch = (category: keyof typeof QUEST_TEMPLATES, emotionalContext: string): number => {
  const baseScores = {
    daily_connection: 0.95, // Perfect for anxious attachment
    memory_sharing: 0.88,   // Great for quality time love language
    voice_connection: 0.90, // Excellent for words of affirmation
    future_planning: 0.85,  // Good for relationship focus
    comfort_support: 0.98   // Perfect for high neuroticism
  };
  
  let score = baseScores[category];
  
  // Adjust based on emotional context
  if (emotionalContext === 'anxious' && category === 'comfort_support') {
    score = 1.0; // Perfect match
  } else if (emotionalContext === 'happy' && category === 'memory_sharing') {
    score = Math.min(score + 0.05, 1.0);
  }
  
  return score;
};

const getCompletionType = (category: keyof typeof QUEST_TEMPLATES): Quest['completionType'] => {
  const typeMap = {
    daily_connection: 'text',
    memory_sharing: 'photo',
    voice_connection: 'audio',
    future_planning: 'text',
    comfort_support: 'text'
  };
  
  return typeMap[category] as Quest['completionType'];
};

const calculateCoinReward = (difficulty: string, personalityMatchScore: number): number => {
  const baseRewards = {
    easy: 15,
    medium: 25,
    hard: 40
  };
  
  const baseReward = baseRewards[difficulty as keyof typeof baseRewards] || 15;
  const personalityBonus = Math.round(personalityMatchScore * 10);
  
  return baseReward + personalityBonus;
};

const getExpirationTime = (type: Quest['type']): number => {
  const expirationTimes = {
    daily: 24 * 60 * 60 * 1000,        // 24 hours
    weekly: 7 * 24 * 60 * 60 * 1000,   // 7 days
    special_event: 30 * 24 * 60 * 60 * 1000, // 30 days
    anniversary: 10 * 24 * 60 * 60 * 1000,   // 10 days
    birthday: 2 * 24 * 60 * 60 * 1000        // 2 days
  };
  
  return expirationTimes[type] || expirationTimes.daily;
};

const getMaxRefreshes = (category: keyof typeof QUEST_TEMPLATES): number => {
  const refreshLimits = {
    daily_connection: 2,
    memory_sharing: 1,
    voice_connection: 1,
    future_planning: 2,
    comfort_support: 3 // More refreshes for comfort quests
  };
  
  return refreshLimits[category];
};

// Generate multiple quests for different contexts
export const generateQuestBatch = (count: number = 3): Quest[] => {
  const quests: Quest[] = [];
  const categories = Object.keys(QUEST_TEMPLATES) as (keyof typeof QUEST_TEMPLATES)[];
  
  for (let i = 0; i < count; i++) {
    const category = categories[i % categories.length];
    const quest = generatePersonalizedQuest({
      category,
      difficulty: i === 0 ? 'easy' : i === 1 ? 'medium' : 'easy',
      type: i === 0 ? 'daily' : 'weekly'
    });
    
    quests.push(quest);
  }
  
  return quests;
};

// Generate quest based on emotional state
export const generateEmotionalQuest = (emotionalState: 'happy' | 'anxious' | 'neutral' | 'playful'): Quest => {
  const categoryMap = {
    happy: 'memory_sharing',
    anxious: 'comfort_support',
    neutral: 'daily_connection',
    playful: 'voice_connection'
  };
  
  return generatePersonalizedQuest({
    category: categoryMap[emotionalState] as keyof typeof QUEST_TEMPLATES,
    emotionalContext: emotionalState,
    difficulty: emotionalState === 'anxious' ? 'easy' : 'medium'
  });
};