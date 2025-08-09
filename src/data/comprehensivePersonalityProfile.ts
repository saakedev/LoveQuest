/**
 * Comprehensive Personality Profile for Kat
 * Based on extensive WhatsApp chat analysis and psychological frameworks
 * 
 * This profile uses:
 * - Big Five (OCEAN) personality model
 * - HEXACO model extensions
 * - Attachment theory
 * - Love languages
 * - Sensory preferences
 * - Emotional regulation patterns
 * - Communication style analysis
 * - Sexual/romantic preferences
 * - Cultural context (LDR, Indonesia/India)
 */

// Core personality traits using Big Five + HEXACO
export interface PersonalityTraits {
  // Big Five (0-100 scale)
  openness: number;           // Creativity, curiosity, openness to experience
  conscientiousness: number;  // Organization, discipline, reliability
  extraversion: number;       // Social energy, assertiveness
  agreeableness: number;      // Cooperation, trust, empathy
  neuroticism: number;        // Emotional instability, anxiety, mood swings
  
  // HEXACO addition
  honestyHumility: number;    // Sincerity, fairness, modesty
}

// Attachment style in romantic relationships
export type AttachmentStyle = 'secure' | 'anxious-preoccupied' | 'dismissive-avoidant' | 'fearful-avoidant';

// Love languages with intensity scores
export interface LoveLanguages {
  qualityTime: number;        // Undivided attention, shared activities
  wordsOfAffirmation: number; // Verbal appreciation, compliments
  physicalTouch: number;      // Hugs, kisses, physical intimacy
  actsOfService: number;      // Helpful actions, doing things for partner
  gifts: number;              // Thoughtful presents, tokens of love
}

// Sensory preferences and triggers
export interface SensoryProfile {
  visual: number;             // Aesthetic sensitivity, color preferences
  auditory: number;           // Music, voice, sound sensitivity
  tactile: number;            // Touch, texture preferences
  olfactory: number;          // Scent preferences and triggers
  gustatory: number;          // Taste preferences
}

// Communication patterns and style
export interface CommunicationStyle {
  directness: number;         // How direct vs indirect in communication
  emotionalExpressiveness: number; // How openly emotions are expressed
  conflictStyle: 'avoidant' | 'confrontational' | 'collaborative' | 'accommodating';
  humorStyle: {
    silly: number;
    sarcastic: number;
    playfulAggressive: number;
    selfDeprecating: number;
    absurd: number;
  };
  linguisticPatterns: {
    emojiUsage: number;       // Frequency of emoji use
    keyboardSmashing: number; // Emotional keyboard mashing frequency
    capsUsage: number;        // ALL CAPS for emphasis
    punctuationStyle: number; // Multiple punctuation marks
    typoTolerance: number;    // Acceptance of typos in casual chat
  };
}

// Emotional regulation and coping mechanisms
export interface EmotionalProfile {
  emotionalVolatility: number;    // How quickly emotions change
  anxietyLevel: number;           // General anxiety tendency
  depressionRisk: number;         // Depressive episode risk
  copingMechanisms: {
    coRegulation: number;         // Relying on partner for emotional stability
    selfSoothing: number;         // Ability to calm self independently
    avoidance: number;            // Avoiding difficult emotions
    expression: number;           // Expressing emotions openly
  };
  triggers: string[];             // Known emotional triggers
  comfortStrategies: string[];    // What helps when upset
}

// Sexual and romantic preferences
export interface IntimacyProfile {
  romanticStyle: {
    traditional: number;          // Classic romantic gestures
    playful: number;             // Fun, lighthearted romance
    intense: number;             // Deep, passionate romance
    subtle: number;              // Quiet, understated romance
  };
  physicalIntimacy: {
    cuddling: number;            // Non-sexual physical closeness
    kissing: number;             // Kissing preferences
    publicAffection: number;     // Comfort with PDA
    sexualOpenness: number;      // Openness about sexuality
  };
  fantasies: string[];           // Romantic/sexual fantasy themes
  boundaries: string[];          // Hard boundaries and limits
  safewords: string[];          // Safety words for intimate situations
}

// Cultural and contextual factors
export interface CulturalContext {
  primaryCulture: string;        // Indonesian
  secondaryCultures: string[];   // Other cultural influences
  religiousBackground: string;   // Religious context if any
  familyDynamics: string;        // Family relationship patterns
  socialExpectations: string[];  // Cultural expectations she navigates
  ldrChallenges: string[];       // Specific long-distance relationship challenges
}

// Complete personality profile
export interface ComprehensivePersonalityProfile {
  // Core identification
  name: string;
  nicknames: string[];
  
  // Personality frameworks
  traits: PersonalityTraits;
  attachmentStyle: AttachmentStyle;
  loveLanguages: LoveLanguages;
  sensoryProfile: SensoryProfile;
  communicationStyle: CommunicationStyle;
  emotionalProfile: EmotionalProfile;
  intimacyProfile: IntimacyProfile;
  culturalContext: CulturalContext;
  
  // Behavioral patterns
  dailyRoutines: {
    morningPerson: boolean;
    bedtime: string;
    energyPeaks: string[];
    socialBattery: number;       // How much social interaction before exhaustion
  };
  
  // Preferences and interests
  aestheticPreferences: {
    colors: string[];
    styles: string[];
    environments: string[];
  };
  
  // Relationship-specific data
  relationshipDynamics: {
    needsReassurance: boolean;
    jealousyTendency: number;
    independenceLevel: number;
    commitmentStyle: string;
  };
  
  // Meta information
  profileConfidence: number;     // How confident we are in this profile (0-100)
  lastUpdated: Date;
  dataSource: string;           // Where this profile data came from
}

// Kat's comprehensive personality profile based on chat analysis
export const KAT_PERSONALITY_PROFILE: ComprehensivePersonalityProfile = {
  name: "Kat",
  nicknames: [
    "sweetheart", "princess", "beauty", "bunny", "pretty baby", 
    "angel", "sunshine", "kitten", "baby", "my sweet girl"
  ],
  
  traits: {
    openness: 85,              // Very creative, fantasy-rich, curious about new experiences
    conscientiousness: 35,     // Struggles with self-discipline, impulsive, but meticulous about appearance
    extraversion: 25,          // Classic introvert, drained by social interaction
    agreeableness: 90,         // Extremely eager to please, avoids conflict, quick to forgive
    neuroticism: 95,           // Very high anxiety, mood swings, emotional volatility
    honestyHumility: 65        // Values honesty now, but history of deception, capable of manipulation
  },
  
  attachmentStyle: 'anxious-preoccupied',
  
  loveLanguages: {
    qualityTime: 95,           // Primary love language - needs focused attention
    wordsOfAffirmation: 90,    // Constant need for verbal reassurance
    physicalTouch: 85,         // Craves physical closeness and intimacy
    actsOfService: 80,         // Appreciates thoughtful actions
    gifts: 60                  // Likes gifts but feels guilty about cost
  },
  
  sensoryProfile: {
    visual: 95,                // Highly aesthetic, loves pink/cute things
    auditory: 70,              // Enjoys music, voice messages
    tactile: 95,               // Obsessed with soft textures, cleanliness
    olfactory: 90,             // Strong scent associations, loves partner's perfume
    gustatory: 60              // Food preferences but not primary focus
  },
  
  communicationStyle: {
    directness: 40,            // Often indirect, hints rather than states needs
    emotionalExpressiveness: 95, // Very open about emotions
    conflictStyle: 'avoidant',
    humorStyle: {
      silly: 90,
      sarcastic: 70,
      playfulAggressive: 80,
      selfDeprecating: 75,
      absurd: 85
    },
    linguisticPatterns: {
      emojiUsage: 90,          // Heavy emoji user
      keyboardSmashing: 80,    // Frequent emotional keyboard mashing
      capsUsage: 60,           // Uses caps for emphasis
      punctuationStyle: 85,    // Multiple punctuation marks
      typoTolerance: 70        // Accepts typos in casual conversation
    }
  },
  
  emotionalProfile: {
    emotionalVolatility: 90,   // Emotions change rapidly
    anxietyLevel: 95,          // Very high baseline anxiety
    depressionRisk: 70,        // Moderate risk during stress
    copingMechanisms: {
      coRegulation: 95,        // Heavily relies on partner for emotional stability
      selfSoothing: 30,        // Poor self-soothing skills
      avoidance: 60,           // Sometimes avoids difficult emotions
      expression: 90           // Very expressive about emotions
    },
    triggers: [
      "being ignored", "lack of communication", "broken promises", 
      "dismissive responses", "feeling unheard", "social judgment"
    ],
    comfortStrategies: [
      "physical hugs", "verbal reassurance", "quality time", 
      "voice messages", "memory sharing", "gentle distraction"
    ]
  },
  
  intimacyProfile: {
    romanticStyle: {
      traditional: 85,         // Loves classic romantic gestures
      playful: 80,            // Enjoys playful romance
      intense: 90,            // Craves deep, passionate connection
      subtle: 40              // Prefers obvious over subtle romance
    },
    physicalIntimacy: {
      cuddling: 95,           // Extremely high need for cuddling
      kissing: 90,            // Loves kissing and physical affection
      publicAffection: 55,    // Context-dependent (Indonesia vs Thailand)
      sexualOpenness: 85      // Very open about sexuality in private
    },
    fantasies: [
      "domestic life with pets", "princess treatment", "public pride/showing off",
      "daddy/little dynamics", "romantic dominance", "being taken care of"
    ],
    boundaries: [
      "no cuckquean/cuckold", "safewords must be respected", 
      "aftercare required", "consent-based only"
    ],
    safewords: ["bumblebee", "blueberry"]
  },
  
  culturalContext: {
    primaryCulture: "Indonesian",
    secondaryCultures: ["Gen Z internet culture", "K-pop/Asian pop culture"],
    religiousBackground: "Muslim (moderate/cultural)",
    familyDynamics: "Close family, some traditional expectations",
    socialExpectations: [
      "modest public behavior", "family approval important", 
      "educational achievement valued"
    ],
    ldrChallenges: [
      "timezone differences", "cultural PDA restrictions", 
      "family acceptance", "visit frequency limitations"
    ]
  },
  
  dailyRoutines: {
    morningPerson: true,       // Strict 9 PM bedtime, morning energy
    bedtime: "21:00",
    energyPeaks: ["07:00-11:00", "14:00-16:00"],
    socialBattery: 25          // Low social energy, needs alone time
  },
  
  aestheticPreferences: {
    colors: ["baby pink", "blush pink", "white", "soft pastels"],
    styles: ["cute", "cozy", "romantic", "kawaii", "minimalist"],
    environments: ["cozy bedrooms", "cafes", "beaches", "quiet spaces"]
  },
  
  relationshipDynamics: {
    needsReassurance: true,    // Constant need for relationship security
    jealousyTendency: 70,      // Moderate jealousy, especially with attention
    independenceLevel: 30,     // Low independence, prefers togetherness
    commitmentStyle: "all-in"  // Fully committed, dating to marry
  },
  
  profileConfidence: 95,       // Very high confidence based on extensive chat data
  lastUpdated: new Date('2025-08-09'),
  dataSource: "WhatsApp chat analysis + direct observation"
};

// Helper functions for using the personality profile
export const getPersonalityTrait = (trait: keyof PersonalityTraits): number => {
  return KAT_PERSONALITY_PROFILE.traits[trait];
};

export const getLoveLanguageScore = (language: keyof LoveLanguages): number => {
  return KAT_PERSONALITY_PROFILE.loveLanguages[language];
};

export const isEmotionalTrigger = (situation: string): boolean => {
  return KAT_PERSONALITY_PROFILE.emotionalProfile.triggers.some(trigger => 
    situation.toLowerCase().includes(trigger.toLowerCase())
  );
};

export const getComfortStrategy = (): string => {
  const strategies = KAT_PERSONALITY_PROFILE.emotionalProfile.comfortStrategies;
  return strategies[Math.floor(Math.random() * strategies.length)];
};

export const getPersonalizedNickname = (context: 'romantic' | 'playful' | 'comforting' = 'romantic'): string => {
  const nicknames = KAT_PERSONALITY_PROFILE.nicknames;
  
  switch (context) {
    case 'romantic':
      return ['sweetheart', 'princess', 'angel', 'beauty'][Math.floor(Math.random() * 4)];
    case 'playful':
      return ['bunny', 'kitten', 'sunshine', 'pretty baby'][Math.floor(Math.random() * 4)];
    case 'comforting':
      return ['baby', 'sweetheart', 'angel', 'my sweet girl'][Math.floor(Math.random() * 4)];
    default:
      return nicknames[Math.floor(Math.random() * nicknames.length)];
  }
};