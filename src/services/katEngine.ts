/**
 * KAT_ENGINE Integration Service
 * Connects React app to the sophisticated Python quest generation system
 */

import { logger } from '@/utils/logger';

export interface KatEngineQuest {
  id: string;
  title: string;
  description: string;
  question: string;
  hints: string[];
  category: string;
  difficulty: string;
  base_coins: number;
  personality_match_score: number;
  created_at: string;
}

export interface KatEngineAnalysis {
  quest_id: string;
  correctness_score: number;
  analysis: string;
  coins_awarded: number;
  feedback: string;
  timestamp: string;
}

export interface KatEngineAnalytics {
  total_quests: number;
  average_score: number;
  total_coins_earned: number;
  score_distribution: {
    'excellent (8-10)': number;
    'good (6-8)': number;
    'partial (4-6)': number;
    'rejected (0-4)': number;
  };
  recent_performance: number[];
  improvement_trend: string;
}

export interface ContentOptimization {
  improved_content: string;
  personalization_score: number;
  emotional_impact: string;
  key_improvements: string[];
}

class KatEngineService {
  private baseUrl: string;
  private isAvailable: boolean = false;

  constructor() {
    // 100% Firebase Functions - no localhost dependencies!
    this.baseUrl = 'https://us-central1-lovequestkat.cloudfunctions.net';
    this.isAvailable = true; // Firebase Functions are always available
    
    logger.systemStart('KatEngineService', '3.0.0', {
      baseUrl: this.baseUrl,
      environment: process.env.NODE_ENV,
      backend: 'Firebase Functions (100% Cloud)'
    });
  }

  private createFallbackQuest(category?: string, difficulty?: string): KatEngineQuest {
    const nicknames = ['princess', 'sweetheart', 'bunny', 'angel', 'beauty', 'baby', 'kitten', 'sunshine'];
    const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
    const randomId = Math.random().toString(36).substring(2, 15);
    
    return {
      id: `fallback_${Date.now()}_${randomId}`,
      title: `A Special Question About ${nickname.charAt(0).toUpperCase() + nickname.slice(1)}`,
      description: `This heartfelt question is designed to celebrate your unique personality and our beautiful connection. Take your time and share something meaningful! 💕`,
      question: category === 'intimate' 
        ? `Describe the perfect cuddle session with ${nickname}, sweetheart?`
        : category === 'future'
        ? `What's the first thing you want to do when you and ${nickname} live together, beauty?`
        : `How would you show ${nickname} how much you missed her after being apart, angel?`,
      hints: [
        'Share something that made you smile',
        'Tell me about your day',
        'Let me know what you\'re excited about',
        'I love hearing your thoughts'
      ],
      category: category || 'daily_life',
      difficulty: difficulty || 'easy',
      base_coins: 10,
      personality_match_score: 0.85,
      created_at: new Date().toISOString()
    };
  }

  private async checkAvailability(): Promise<void> {
    // Firebase Functions are always available via SDK - no need to check via HTTPS
    this.isAvailable = true;
    
    logger.info('KAT_ENGINE_SERVICE', '✅ Firebase Functions SDK ready!', {
      backend: 'Firebase Functions SDK',
      status: 'operational'
    });
  }

  /**
   * Generate a new personalized quest for Kat
   */
  async generateQuest(
    category?: 'gaming' | 'food' | 'memory' | 'future' | 'emotional' | 'humor' | 'intimate' | 'daily_life',
    difficulty?: 'easy' | 'medium' | 'hard' | 'romantic' | 'intimate',
    context?: Record<string, any>
  ): Promise<KatEngineQuest> {
    logger.group('🎯 Quest Generation Request');
    const startTime = performance.now();
    
    try {
      logger.katEngineRequest('generateQuest', { category, difficulty, context });
      
      // Use direct fetch to Firebase Functions (more reliable)
      const response = await fetch('https://us-central1-lovequestkat.cloudfunctions.net/generateQuest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: { category, difficulty, context, useAI: true }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      // DEBUG: Log the actual Firebase Functions response
      console.group('🔍 FIREBASE FUNCTIONS DEBUG');
      console.log('📡 Raw Response:', result);
      console.log('📊 Response Keys:', Object.keys(result || {}));
      console.log('📋 Result.data:', result?.data);
      console.log('🔍 Result.data Keys:', result?.data ? Object.keys(result.data) : 'No data');
      console.groupEnd();
      
      // Try different response structures
      let quest: KatEngineQuest;
      
      if (result?.data?.id) {
        // Standard structure: { data: { id, title, ... } }
        quest = result.data as KatEngineQuest;
      } else if (result?.result?.id) {
        // Firebase Functions structure: { result: { id, title, ... } }
        quest = result.result as KatEngineQuest;
        console.log('✅ FOUND QUEST IN result.result:', quest);
      } else if (result?.result?.data?.id) {
        // Nested structure: { result: { data: { id, title, ... } } }
        quest = result.result.data as KatEngineQuest;
      } else if (result?.id) {
        // Direct structure: { id, title, ... }
        quest = result as KatEngineQuest;
      } else {
        console.error('🚨 FIREBASE FUNCTIONS RESPONSE STRUCTURE UNKNOWN:', result);
        throw new Error(`Invalid quest data structure. Got: ${JSON.stringify(result)}`);
      }
      
      const duration = performance.now() - startTime;
      
      // COMPREHENSIVE QUEST LOGGING - FORCE VISIBLE IN PRODUCTION
      console.group('🎯 QUEST GENERATED SUCCESSFULLY');
      console.log('📋 Quest Details:', {
        questId: quest.id,
        title: quest.title,
        description: quest.description,
        question: quest.question,
        category: quest.category,
        difficulty: quest.difficulty,
        baseCoins: quest.base_coins,
        personalityMatch: quest.personality_match_score,
        hints: quest.hints,
        duration: `${duration}ms`,
        createdAt: quest.created_at
      });
      console.log('🧠 Generation Metadata:', quest.generation_metadata);
      console.groupEnd();
      
      logger.info('QUEST_GENERATION', `🎯 Quest Generated Successfully`, {
        questId: quest?.id || 'unknown',
        title: quest.title,
        description: quest.description,
        question: quest.question,
        category: quest.category,
        difficulty: quest.difficulty,
        baseCoins: quest.base_coins,
        personalityMatch: quest.personality_match_score,
        hints: quest.hints,
        duration: `${duration}ms`,
        generationMetadata: quest.generation_metadata,
        createdAt: quest.created_at
      });
      
      // Log the complete Firebase Functions response - FORCE VISIBLE
      console.group('📡 FIREBASE FUNCTIONS RESPONSE');
      console.log('🔍 Raw Result:', result);
      console.log('📊 Response Size:', JSON.stringify(result).length, 'characters');
      console.log('⏰ Timestamp:', new Date().toISOString());
      console.groupEnd();
      
      logger.info('FIREBASE_RESPONSE', `📡 Complete Firebase Functions Response`, {
        rawResult: result,
        questData: quest,
        responseSize: JSON.stringify(result).length,
        timestamp: new Date().toISOString()
      });
      
      // Log personality analysis - FORCE VISIBLE
      if (quest.generation_metadata?.personality_factors) {
        console.group('🧠 PERSONALITY ANALYSIS');
        console.log('👑 Nickname Selected:', quest.generation_metadata.nickname_selected);
        console.log('📋 Template Used:', quest.generation_metadata.template_used);
        console.log('🎯 Personality Match:', quest.personality_match_score);
        console.log('💕 Love Languages:', quest.generation_metadata.personality_factors.love_languages);
        console.log('🔗 Attachment Style:', quest.generation_metadata.personality_factors.attachment_style);
        console.log('💰 Coin Calculation:', quest.generation_metadata.coin_calculation);
        console.groupEnd();
        
        logger.info('PERSONALITY_ANALYSIS', `🧠 Personality Factors Applied`, {
          questId: quest?.id || 'unknown',
          personalityFactors: quest.generation_metadata.personality_factors,
          nicknameSelected: quest.generation_metadata.nickname_selected,
          templateUsed: quest.generation_metadata.template_used,
          personalityMatch: quest.personality_match_score
        });
      }
      
      logger.katEngineResponse('generateQuest', quest, undefined, duration);
      
      logger.groupEnd();
      return quest;
    } catch (error: any) {
      const duration = performance.now() - startTime;
      
      console.group('🚨 FIREBASE FUNCTIONS ERROR DEBUG');
      console.log('❌ Error Message:', error.message);
      console.log('📊 Error Stack:', error.stack);
      console.log('⏰ Duration:', `${duration}ms`);
      console.log('📋 Request Data:', { category, difficulty, context });
      console.groupEnd();
      
      logger.katEngineError('generateQuest', error as Error, { category, difficulty });
      
      logger.warn('KAT_ENGINE_SERVICE', 'Falling back to local quest generation', {
        reason: 'Firebase Functions failed',
        responseTime: `${duration.toFixed(2)}ms`
      });
      
      const fallbackQuest = this.createFallbackQuest(category, difficulty);
      
      // Determine quest type for logging
      const questType = context?.questType || 'mega';
      console.log(`🎯 Generated ${questType} quest:`, fallbackQuest);
      
      logger.groupEnd();
      return fallbackQuest;
    }
  }

  /**
   * Analyze user's response with sophisticated AI scoring
   */
  async analyzeResponse(questId: string, userAnswer: string): Promise<KatEngineAnalysis> {
    try {
      // Use direct fetch to Firebase Functions (more reliable)
      const response = await fetch('https://us-central1-lovequestkat.cloudfunctions.net/completeQuest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: { questId, userAnswer }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      const data = result.data as any;
      
      // Convert Firebase Functions response to expected format
      return {
        quest_id: questId,
        correctness_score: data.coinsAwarded > 40 ? 8.5 : data.coinsAwarded > 25 ? 6.5 : 4.0,
        analysis: `Firebase Functions analysis: ${data.coinsAwarded} coins awarded`,
        coins_awarded: data.coinsAwarded,
        feedback: data.message,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to analyze response:', error);
      return this.generateFallbackAnalysis(questId, userAnswer);
    }
  }

  /**
   * Get comprehensive performance analytics
   */
  async getAnalytics(): Promise<KatEngineAnalytics> {
    // Return fallback analytics since we don't have a Firebase Function for this yet
    return this.getFallbackAnalytics();
  }

  /**
   * Optimize content for any page (manual feature for you)
   */
  async optimizeContent(pageName: string, currentContent: string): Promise<ContentOptimization> {
    throw new Error('Content optimization not implemented in Firebase Functions yet');
  }

  /**
   * Get quest history
   */
  async getQuestHistory(): Promise<{ quests: any[], total: number }> {
    // Return empty for now since we don't have this Firebase Function yet
    return { quests: [], total: 0 };
  }

  /**
   * Check if the engine is available
   */
  isEngineAvailable(): boolean {
    return this.isAvailable;
  }

  /**
   * Get engine status
   */
  async getStatus(): Promise<any> {
    // Use direct fetch for health check
    try {
      const response = await fetch('https://us-central1-lovequestkat.cloudfunctions.net/healthCheck', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      return { status: 'offline', error: (error as Error).message };
    }
  }

  // Fallback methods for when AI is not available
  private generateFallbackQuest(category?: string, difficulty?: string): KatEngineQuest {
    const nicknames = ['baby', 'princess', 'beauty', 'bunny', 'pretty baby', 'angel', 'sunshine', 'kitten'];
    const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
    
    const fallbackQuests = {
      gaming: [
        `Create the perfect Sims family for you and ${nickname} - what would your daily routine look like, angel?`,
        `Design our dream Minecraft house with ${nickname} - what rooms would make her happiest, sweetheart?`,
        `Plan a cozy Stardew Valley farm with ${nickname} - what would you grow together, beauty?`
      ],
      food: [
        `Plan the perfect boba date with ${nickname} - what flavors would you try, princess?`,
        `Design a menu for your dream dinner with ${nickname} using all her favorite foods, bunny`,
        `What's the first meal you want to cook together with ${nickname} when you live together, pretty baby?`
      ],
      memory: [
        `What's your favorite memory of ${nickname} being adorably silly, sunshine?`,
        `Describe a moment when ${nickname} made you laugh until your stomach hurt, kitten`,
        `What's the sweetest thing ${nickname} has ever said to you, angel?`
      ],
      future: [
        `Describe your dream European wedding with ${nickname} - what would make it perfect, princess?`,
        `What's the first thing you want to do when you and ${nickname} live together, beauty?`,
        `How do you imagine supporting ${nickname}'s doctor dreams, sweetheart?`
      ],
      emotional: [
        `How would you comfort ${nickname} when she's feeling anxious about the distance, baby?`,
        `What's your favorite way to make ${nickname} feel secure and loved, angel?`,
        `Describe how you'd reassure ${nickname} after a stressful day, sunshine?`
      ],
      humor: [
        `What's the silliest thing you'd want to do with ${nickname} that would make you both laugh, bunny?`,
        `Create a new inside joke for you and ${nickname} - what would make her giggle, kitten?`,
        `What's the most adorable way you'd want to wake up ${nickname}, pretty baby?`
      ],
      intimate: [
        `What's your favorite way to make ${nickname} feel like your princess, baby?`,
        `How would you show ${nickname} how much you missed her after being apart, angel?`,
        `Describe the perfect cuddle session with ${nickname}, sweetheart?`
      ],
      daily_life: [
        `What's ${nickname}'s morning routine that you find most adorable, sunshine?`,
        `How does ${nickname} like to unwind after a long day, beauty?`,
        `What's ${nickname}'s favorite way to spend a cozy evening with you, princess?`
      ]
    };

    const categoryQuests = fallbackQuests[category as keyof typeof fallbackQuests] || fallbackQuests.memory;
    const question = categoryQuests[Math.floor(Math.random() * categoryQuests.length)];

    return {
      id: `fallback_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      title: `A Special Question About ${nickname.charAt(0).toUpperCase() + nickname.slice(1)}`,
      description: `This heartfelt question is designed to celebrate your deep connection with ${nickname}. Take your time and share something meaningful! 💕`,
      question,
      hints: [
        'Think about specific moments and details',
        'Include how it made you feel emotionally',
        'Be as personal and romantic as possible'
      ],
      category: category || 'memory',
      difficulty: difficulty || 'medium',
      base_coins: difficulty === 'hard' ? 20 : difficulty === 'easy' ? 10 : 15,
      personality_match_score: 75,
      created_at: new Date().toISOString()
    };
  }

  private generateFallbackAnalysis(questId: string, userAnswer: string): KatEngineAnalysis {
    // Check for accidents first
    if (this.looksLikeAccident(userAnswer)) {
      return this.generateRetryResponse(questId, userAnswer);
    }

    // Simple rule-based analysis - always give at least 4.0
    let score = 5.0;
    let feedback = "That's a sweet answer, baby! 💕";
    
    const answerLength = userAnswer.trim().length;
    const hasEmotionalWords = /love|heart|feel|beautiful|special|amazing|perfect|adorable/i.test(userAnswer);
    const hasSpecificDetails = answerLength > 50;
    
    if (answerLength < 10) {
      score = 4.0;  // Minimum score, never below
      feedback = "That's a start, sweetheart! 💗 Maybe you can tell me a bit more? I love hearing your thoughts! 🌸";
    } else if (hasEmotionalWords && hasSpecificDetails) {
      score = 8.0;
      feedback = "OH MY GOD BABY! 😭💕 That answer made my heart flutter so much! You really do know me perfectly! I'm so in love with you! 🥺💗✨";
    } else if (hasEmotionalWords || hasSpecificDetails) {
      score = 6.5;
      feedback = "That's my baby! 💕 You really do know me well. I love how you think about our special moments together! 🌸";
    }

    const baseCoins = 20;
    let coinsAwarded = Math.floor(baseCoins * 0.3); // Minimum coins
    
    if (score >= 8) {
      coinsAwarded = Math.floor(baseCoins * 1.3);
    } else if (score >= 6) {
      coinsAwarded = Math.floor(baseCoins * 0.9);
    } else if (score >= 4) {
      coinsAwarded = Math.floor(baseCoins * 0.6);
    }

    return {
      quest_id: questId,
      correctness_score: score,
      analysis: `Fallback analysis: Answer length ${answerLength} chars, emotional content: ${hasEmotionalWords}, specific details: ${hasSpecificDetails}`,
      coins_awarded: coinsAwarded,
      feedback,
      timestamp: new Date().toISOString()
    };
  }

  private looksLikeAccident(answer: string): boolean {
    const cleaned = answer.trim().toLowerCase();
    
    // Too short
    if (cleaned.length < 3) return true;
    
    // Random keyboard patterns
    const patterns = ['qwerty', 'asdf', 'zxcv', 'hjkl', 'afjsoifasof'];
    if (patterns.some(pattern => cleaned.includes(pattern))) return true;
    
    // Excessive repeated characters
    if (/(.)\1{4,}/.test(cleaned)) return true;
    
    // Mostly non-alphabetic
    const alphaChars = cleaned.replace(/[^a-z]/g, '').length;
    if (cleaned.length > 5 && alphaChars / cleaned.length < 0.5) return true;
    
    return false;
  }

  private generateRetryResponse(questId: string, userAnswer: string): KatEngineAnalysis {
    const nicknames = ['baby', 'princess', 'beauty', 'bunny', 'pretty baby', 'angel', 'sunshine', 'kitten'];
    const nickname = nicknames[Math.floor(Math.random() * nicknames.length)];
    
    const retryMessages = [
      `Oops ${nickname}! 😅 That looks like it might have been an accident. Want to try again, my love? 💕`,
      `Hey ${nickname}, I think something went wrong with that message! 🥺 Can you send your answer again? I'm excited to hear what you have to say! ✨`,
      `Aww ${nickname}, that doesn't look right! 💗 Maybe it was a typo? Try again, beautiful - I know you have something sweet to tell me! 🌸`
    ];

    return {
      quest_id: questId,
      correctness_score: 0, // Special score for retry
      analysis: "Detected potential accident/typo - requesting retry",
      coins_awarded: 0,
      feedback: retryMessages[Math.floor(Math.random() * retryMessages.length)],
      timestamp: new Date().toISOString()
    };
  }

  private getFallbackAnalytics(): KatEngineAnalytics {
    return {
      total_quests: 0,
      average_score: 0,
      total_coins_earned: 0,
      score_distribution: {
        'excellent (8-10)': 0,
        'good (6-8)': 0,
        'partial (4-6)': 0,
        'rejected (0-4)': 0
      },
      recent_performance: [],
      improvement_trend: 'KAT_ENGINE offline - using fallback mode'
    };
  }
}

// Export singleton instance
export const katEngine = new KatEngineService();

// Export utility functions
export const getScoreColor = (score: number): string => {
  if (score === 0) return 'text-purple-500'; // Retry needed
  if (score < 6) return 'text-yellow-500';
  if (score < 8) return 'text-blue-500';
  return 'text-green-500';
};

export const getScoreEmoji = (score: number): string => {
  if (score === 0) return '🔄'; // Retry
  if (score < 6) return '💛';
  if (score < 8) return '💙';
  return '💚';
};

export const getScoreMessage = (score: number): string => {
  if (score === 0) return 'Oops! Try again, sweetheart! 🔄';
  if (score < 6) return 'Getting there, baby! 💛';
  if (score < 8) return 'Good job, my love! 💙';
  return 'Perfect answer, princess! 💚';
};

export const isRetryNeeded = (score: number): boolean => {
  return score === 0;
};

export const shouldShowRetryButton = (analysis: KatEngineAnalysis): boolean => {
  return analysis.correctness_score === 0;
};