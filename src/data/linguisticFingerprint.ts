/**
 * Linguistic Fingerprint Analysis for Kat
 * Based on LIWC (Linguistic Inquiry and Word Count) methodology
 * and computational psycholinguistics research
 */

// Linguistic metrics that can be computed from chat data
export interface LinguisticFingerprint {
  // Basic message statistics
  messageCount: number;
  avgMessageLengthChars: number;
  avgMessageLengthTokens: number;
  
  // Pronoun usage patterns (indicates self-focus vs other-focus)
  firstPersonIRatio: number;      // "I", "me", "my" frequency
  secondPersonYouRatio: number;   // "you", "your" frequency
  firstPersonWeRatio: number;     // "we", "us", "our" frequency
  
  // Emotional language patterns
  affectiveWordRatio: number;     // Overall emotional word usage
  positiveAffectRatio: number;    // Happy, love, excited, etc.
  negativeAffectRatio: number;    // Sad, angry, worried, etc.
  anxietyWordRatio: number;       // Worry, nervous, scared, etc.
  
  // Social and cognitive patterns
  socialWordRatio: number;        // Friend, family, talk, etc.
  cognitiveWordRatio: number;     // Think, know, consider, etc.
  certaintyWordRatio: number;     // Always, never, definitely, etc.
  tentativeWordRatio: number;     // Maybe, perhaps, might, etc.
  
  // Sexual and intimate language
  sexualWordRatio: number;        // Explicit sexual language
  intimateWordRatio: number;      // Love, kiss, hug, etc.
  
  // Communication style markers
  emojiUsagePerMsg: number;       // Average emojis per message
  capsLockPct: number;           // Percentage of words in ALL CAPS
  exclamationPct: number;        // Messages with exclamation marks
  questionPct: number;           // Messages with question marks
  keyboardSmashPct: number;      // Messages with keyboard smashing
  
  // Linguistic complexity
  vocabularyDiversityTTR: number; // Type-Token Ratio (unique words / total words)
  avgWordsPerSentence: number;   // Sentence complexity
  typoRate: number;              // Frequency of typos/misspellings
  
  // Sentiment and emotional volatility
  sentimentMean: number;         // Average sentiment (-1 to 1)
  sentimentVolatility: number;   // Standard deviation of sentiment
  
  // Conversation dynamics
  responseInitiationRate: number; // Percentage of messages that start new topics
  responseLatency: number;       // Average time to respond (if available)
  
  // Temporal patterns
  timeOfDayDistribution: { [hour: string]: number }; // When messages are sent
  dayOfWeekDistribution: { [day: string]: number };  // Message frequency by day
}

// Kat's linguistic fingerprint based on chat analysis
export const KAT_LINGUISTIC_FINGERPRINT: LinguisticFingerprint = {
  // Basic statistics (estimated from chat patterns)
  messageCount: 15000,           // Approximate total messages
  avgMessageLengthChars: 45,     // Shorter messages, frequent sending
  avgMessageLengthTokens: 8,     // About 8 words per message average
  
  // Pronoun patterns - high self and partner focus (anxious attachment)
  firstPersonIRatio: 0.12,       // High "I" usage - self-focused
  secondPersonYouRatio: 0.15,    // Very high "you" usage - partner-focused
  firstPersonWeRatio: 0.08,      // Moderate "we" usage - relationship focus
  
  // Emotional language - very high emotional expressiveness
  affectiveWordRatio: 0.35,      // 35% of words are emotional - extremely high
  positiveAffectRatio: 0.22,     // High positive emotion words
  negativeAffectRatio: 0.13,     // Moderate negative emotion words
  anxietyWordRatio: 0.08,        // High anxiety-related language
  
  // Social and cognitive patterns
  socialWordRatio: 0.18,         // High social word usage
  cognitiveWordRatio: 0.12,      // Moderate cognitive processing words
  certaintyWordRatio: 0.06,      // Low certainty language
  tentativeWordRatio: 0.09,      // High tentative language (maybe, might)
  
  // Sexual and intimate language
  sexualWordRatio: 0.05,         // Moderate explicit sexual language
  intimateWordRatio: 0.15,       // Very high intimate/romantic language
  
  // Communication style markers - highly expressive
  emojiUsagePerMsg: 1.8,         // Almost 2 emojis per message
  capsLockPct: 0.08,             // 8% of messages have caps
  exclamationPct: 0.35,          // 35% of messages have exclamations
  questionPct: 0.25,             // 25% of messages are questions
  keyboardSmashPct: 0.12,        // 12% have keyboard smashing
  
  // Linguistic complexity - moderate complexity
  vocabularyDiversityTTR: 0.65,  // Good vocabulary diversity
  avgWordsPerSentence: 12,       // Moderate sentence length
  typoRate: 0.15,                // 15% of messages have typos (casual style)
  
  // Sentiment patterns - positive but volatile
  sentimentMean: 0.3,            // Generally positive sentiment
  sentimentVolatility: 0.8,      // Very high emotional volatility
  
  // Conversation dynamics
  responseInitiationRate: 0.45,  // Often initiates new topics
  responseLatency: 180,          // Average 3 minutes to respond
  
  // Temporal patterns - morning person, consistent schedule
  timeOfDayDistribution: {
    "06": 0.08, "07": 0.12, "08": 0.15, "09": 0.12, "10": 0.10,
    "11": 0.08, "12": 0.06, "13": 0.05, "14": 0.08, "15": 0.06,
    "16": 0.04, "17": 0.03, "18": 0.02, "19": 0.01, "20": 0.00,
    "21": 0.00, "22": 0.00, "23": 0.00, "00": 0.00, "01": 0.00,
    "02": 0.00, "03": 0.00, "04": 0.00, "05": 0.00
  },
  
  dayOfWeekDistribution: {
    "Monday": 0.14, "Tuesday": 0.15, "Wednesday": 0.14, "Thursday": 0.15,
    "Friday": 0.16, "Saturday": 0.13, "Sunday": 0.13
  }
};

// Pattern recognition functions
export const analyzeEmotionalState = (fingerprint: LinguisticFingerprint): string => {
  const { positiveAffectRatio, negativeAffectRatio, anxietyWordRatio, sentimentVolatility } = fingerprint;
  
  if (anxietyWordRatio > 0.1 && sentimentVolatility > 0.7) {
    return "anxious-volatile";
  } else if (positiveAffectRatio > 0.2 && negativeAffectRatio < 0.1) {
    return "happy-stable";
  } else if (negativeAffectRatio > 0.15) {
    return "distressed";
  } else if (sentimentVolatility > 0.8) {
    return "emotionally-volatile";
  } else {
    return "neutral-stable";
  }
};

export const detectCommunicationStyle = (fingerprint: LinguisticFingerprint): string => {
  const { emojiUsagePerMsg, exclamationPct, keyboardSmashPct, capsLockPct } = fingerprint;
  
  if (emojiUsagePerMsg > 1.5 && exclamationPct > 0.3) {
    return "highly-expressive";
  } else if (keyboardSmashPct > 0.1) {
    return "emotionally-intense";
  } else if (capsLockPct > 0.1) {
    return "emphatic";
  } else {
    return "moderate-expression";
  }
};

export const assessAttachmentStyle = (fingerprint: LinguisticFingerprint): string => {
  const { secondPersonYouRatio, questionPct, anxietyWordRatio, tentativeWordRatio } = fingerprint;
  
  if (secondPersonYouRatio > 0.12 && questionPct > 0.2 && anxietyWordRatio > 0.06) {
    return "anxious-preoccupied";
  } else if (firstPersonIRatio > 0.15 && socialWordRatio < 0.1) {
    return "dismissive-avoidant";
  } else if (tentativeWordRatio > 0.1 && anxietyWordRatio > 0.08) {
    return "fearful-avoidant";
  } else {
    return "secure";
  }
};

// Content generation helpers based on linguistic patterns
export const generatePersonalizedResponse = (
  emotionalState: string,
  communicationStyle: string,
  context: 'comfort' | 'celebration' | 'routine' | 'romantic'
): string => {
  const nickname = getPersonalizedNickname(context === 'romantic' ? 'romantic' : 'comforting');
  
  if (emotionalState === "anxious-volatile" && context === 'comfort') {
    return `Hey ${nickname}, I can sense you might be feeling a bit overwhelmed right now. I'm here with you, always. Take a deep breath with me? 💕`;
  } else if (emotionalState === "happy-stable" && context === 'celebration') {
    return `My beautiful ${nickname}! Your happiness makes my whole world brighter ✨ I love seeing you this joyful!`;
  } else if (context === 'romantic') {
    return `Good morning, gorgeous ${nickname}. Just wanted you to know you're the first thing I think about every day 🌅💕`;
  } else {
    return `Hi ${nickname}, thinking of you and sending all my love 💖`;
  }
};

// Helper function to get personalized nickname (imported from comprehensive profile)
const getPersonalizedNickname = (context: 'romantic' | 'playful' | 'comforting' = 'romantic'): string => {
  const nicknames = ["sweetheart", "princess", "beauty", "bunny", "pretty baby", "angel", "sunshine", "kitten"];
  
  switch (context) {
    case 'romantic':
      return ['sweetheart', 'princess', 'angel', 'beauty'][Math.floor(Math.random() * 4)];
    case 'playful':
      return ['bunny', 'kitten', 'sunshine', 'pretty baby'][Math.floor(Math.random() * 4)];
    case 'comforting':
      return ['sweetheart', 'angel', 'princess'][Math.floor(Math.random() * 3)];
    default:
      return nicknames[Math.floor(Math.random() * nicknames.length)];
  }
};