import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { katEngine } from '@/services/katEngine';
import { logger } from '@/utils/logger';
import { generatePersonalizedQuest, generateQuestBatch, generateEmotionalQuest } from '../utils/questGenerator';

export interface Quest {
  id: string;
  title: string;
  description: string;
  question: string; // The actual quest question
  hints: string[];
  category: string;
  type: 'daily' | 'weekly' | 'special_event' | 'anniversary' | 'birthday';
  difficulty: 'easy' | 'medium' | 'hard' | 'romantic' | 'intimate';
  baseCoins: number;
  personalityMatchScore: number; // 0-1.0 from AI
  completionType: 'text' | 'photo' | 'audio' | 'choice' | 'action';
  completionData?: any;
  unlockDate: string;
  expireDate: string;
  status: 'available' | 'completed' | 'expired' | 'locked';
  refreshCount: number;
  maxRefreshes: number;
  isNsfw: boolean;
  specialEvent?: string;
  isCompleted: boolean;
  completedAt?: Date;
  userAnswer?: string;
  coinsAwarded?: number;
  
  // Legacy compatibility fields
  coinReward?: number; // Maps to baseCoins
  personalityMatch?: number; // Maps to personalityMatchScore * 100
  ldrFriendly?: boolean; // All quests are LDR friendly
  unlockConditions?: UnlockCondition[]; // Legacy unlock conditions
  repeatInterval?: 'daily' | 'weekly' | 'monthly' | 'never';
}

export interface UnlockCondition {
  type: 'time' | 'coins_earned' | 'quests_completed' | 'date';
  value: any;
}

export interface QuestProgress {
  questId: string;
  progress: number; // 0-100
  data?: any;
  startedAt: Date;
}

export interface QuestState {
  availableQuests: Quest[];
  completedQuests: string[];
  questProgress: Record<string, QuestProgress>;
  dynamicQuests: Quest[]; // KAT_ENGINE generated quests
  scheduledQuests: Quest[]; // New scheduled quest system
  isGeneratingQuest: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  completeQuest: (questId: string, data?: any) => void;
  startQuest: (questId: string) => void;
  updateQuestProgress: (questId: string, progress: number, data?: any) => void;
  getAvailableQuests: () => Quest[];
  getQuestsByType: (type: Quest['type']) => Quest[];
  getCompletedQuests: () => Quest[];
  isQuestCompleted: (questId: string) => boolean;
  canUnlockQuest: (quest: Quest) => boolean;
  resetQuests: () => void; // For testing
  
  // Enhanced Quest Generation
  generatePersonalizedQuest: (category?: string, emotionalState?: string) => void;
  generateQuestBatch: (count?: number) => void;
  
  // KAT_ENGINE Actions
  generateDynamicQuest: (category?: string, difficulty?: string) => Promise<void>;
  analyzeDynamicResponse: (questId: string, userAnswer: string) => Promise<any>;
  
  // New Scheduled Quest Actions
  fetchScheduledQuests: () => Promise<void>;
  refreshQuest: (questId: string) => Promise<boolean>;
  completeScheduledQuest: (questId: string) => Promise<boolean>;
  generateQuestSchedule: (daysAhead?: number) => Promise<void>;
  getQuestsByStatus: (status: Quest['status']) => Quest[];
  canRefreshQuest: (questId: string) => boolean;
}

// Personality-driven initial quests using owner's voice
const INITIAL_QUESTS: Quest[] = [
  {
    id: 'daily-morning-checkin',
    title: 'Good Morning, My Sunshine',
    description: 'Hey sweetheart, tell me how you slept and what you\'re looking forward to today. I love starting my day knowing how my beautiful princess is doing 💕',
    question: 'How did you sleep, beauty? And what\'s making you excited about today?',
    hints: ['Share how you\'re feeling this morning', 'Tell me about your plans', 'Let me know if you need any encouragement'],
    category: 'daily_connection',
    type: 'daily',
    difficulty: 'easy',
    baseCoins: 15,
    personalityMatchScore: 0.95,
    completionType: 'text',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 2,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'weekly-memory-share',
    title: 'Share Something That Made You Smile',
    description: 'My gorgeous bunny, I want to see the world through your eyes. Upload a photo or tell me about a moment from this week that made you happy - your joy is my favorite thing 🌸',
    question: 'What made you smile this week, princess? Show me or tell me about it!',
    hints: ['Could be a photo you took', 'A moment that felt special', 'Something cute you saw', 'A memory that warmed your heart'],
    category: 'memory_sharing',
    type: 'weekly',
    difficulty: 'medium',
    baseCoins: 25,
    personalityMatchScore: 0.90,
    completionType: 'photo',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 1,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'special-voice-message',
    title: 'Let Me Hear Your Beautiful Voice',
    description: 'Angel, your voice is literally my favorite sound in the entire world. Record a little message for me - could be "I love you" or just tell me about your day. I miss hearing you talk 💕',
    question: 'Record a voice message for me, sweetheart. What do you want to tell me?',
    hints: ['Say "I love you" in your sweet voice', 'Tell me about something that happened today', 'Just say whatever comes to mind', 'I love hearing you laugh too'],
    category: 'voice_connection',
    type: 'special_event',
    difficulty: 'medium',
    baseCoins: 35,
    personalityMatchScore: 0.88,
    completionType: 'audio',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 1,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'virtual-date-planning',
    title: 'Plan Our Next Cozy Date',
    description: 'My beautiful princess, I can\'t wait for our next video call together. What should we do? Watch a movie while cuddled up? Play Minecraft? Cook together? Or just talk and be silly? You choose, sweetheart 🥰',
    question: 'What do you want to do on our next video date, beauty?',
    hints: ['Watch a movie together', 'Play Minecraft or Stardew Valley', 'Cook the same meal while video calling', 'Just talk and catch up', 'Play games or be silly together'],
    category: 'date_planning',
    type: 'weekly',
    difficulty: 'easy',
    baseCoins: 20,
    personalityMatchScore: 0.95,
    completionType: 'text',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 2,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'timezone-goodnight',
    title: 'Send Me Sweet Dreams',
    description: 'Sweetheart, even with our crazy time difference, I love getting your goodnight messages. Send me something sweet before you sleep - it makes my whole day knowing my angel is thinking of me 🌙💕',
    question: 'What do you want to tell me before you go to sleep, princess?',
    hints: ['Tell me about your day', 'Say goodnight in your sweet way', 'Share what you\'re grateful for', 'Let me know you love me'],
    category: 'goodnight_ritual',
    type: 'daily',
    difficulty: 'easy',
    baseCoins: 12,
    personalityMatchScore: 0.92,
    completionType: 'text',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 1,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'countdown-excitement',
    title: 'Tell Me About Our Future Together',
    description: 'My beautiful bunny, I know the distance is hard, but I love dreaming about our next visit. What are you most excited about when we\'re finally together again? I can\'t wait to hold you 💕',
    question: 'What are you most looking forward to when we see each other again, sweetheart?',
    hints: ['Cuddling and being close', 'Going on adventures together', 'Just being in the same space', 'All the things we\'ve been planning'],
    category: 'future_planning',
    type: 'special_event',
    difficulty: 'medium',
    baseCoins: 40,
    personalityMatchScore: 0.90,
    completionType: 'text',
    unlockDate: new Date().toISOString(),
    expireDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    refreshCount: 0,
    maxRefreshes: 1,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'anniversary-memory',
    title: 'Our Love Story Memory',
    description: 'Princess, October 16th feels like yesterday and forever ago at the same time. Share your favorite memory from our beautiful love story so far - I love hearing how you remember our journey together 💕',
    question: 'What\'s your favorite memory from our relationship, beauty?',
    hints: ['A moment that made you feel loved', 'Something that made you laugh', 'A time you felt really close to me', 'Any memory that makes you smile'],
    category: 'anniversary',
    type: 'anniversary',
    difficulty: 'medium',
    baseCoins: 50,
    personalityMatchScore: 0.95,
    completionType: 'text',
    unlockDate: '2025-10-10T00:00:00Z',
    expireDate: '2025-10-20T23:59:59Z',
    status: 'locked',
    refreshCount: 0,
    maxRefreshes: 1,
    isNsfw: false,
    isCompleted: false
  },
  {
    id: 'birthday-surprise-reaction',
    title: '🎂 Happy Birthday, My Everything!',
    description: 'SURPRISE, my gorgeous princess! This entire digital world was built just for you, with all my love. Tell me what you think of your birthday surprise - every quest, every detail, every pixel was crafted thinking of your beautiful smile 💕✨',
    question: 'What do you think of your birthday surprise, sweetheart? How does it feel?',
    hints: ['Share your first reaction', 'Tell me what you love about it', 'How does it make you feel?', 'Any favorite parts so far?'],
    category: 'birthday',
    type: 'birthday',
    difficulty: 'easy',
    baseCoins: 100,
    personalityMatchScore: 1.0,
    completionType: 'text',
    unlockDate: '2025-08-12T00:00:00Z',
    expireDate: '2025-08-13T23:59:59Z',
    status: 'locked',
    refreshCount: 0,
    maxRefreshes: 0,
    isNsfw: false,
    specialEvent: 'birthday_2025',
    isCompleted: false
  }
];

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      availableQuests: INITIAL_QUESTS, // Use personality-driven initial quests
      completedQuests: [],
      questProgress: {},
      dynamicQuests: [],
      scheduledQuests: [],
      isGeneratingQuest: false,
      isLoading: false,
      error: null,
      
      completeQuest: (questId, data) => {
        const operationId = logger.performanceStart('completeQuest', { questId });
        
        const quest = get().availableQuests.find(q => q.id === questId);
        if (!quest || quest.isCompleted) {
          logger.warn('QUEST_STORE', `Attempted to complete invalid quest: ${questId}`, {
            questExists: !!quest,
            isAlreadyCompleted: quest?.isCompleted,
            availableQuestIds: get().availableQuests.map(q => q.id)
          });
          return;
        }
        
        logger.info('QUEST_STORE', `Completing quest: "${quest.title}"`, {
          questId,
          questTitle: quest.title,
          coinReward: quest.coinReward,
          completionType: quest.completionType,
          data
        });
        
        set(state => ({
          completedQuests: [...state.completedQuests, questId],
          availableQuests: state.availableQuests.map(q => 
            q.id === questId 
              ? { ...q, isCompleted: true, completedAt: new Date() }
              : q
          ),
          questProgress: {
            ...state.questProgress,
            [questId]: {
              questId,
              progress: 100,
              data,
              startedAt: state.questProgress[questId]?.startedAt || new Date()
            }
          }
        }));

        logger.questCompleted(questId, quest.title, quest.coinReward, data);
        logger.performanceEnd(operationId, 'completeQuest', { success: true });
      },
      
      startQuest: (questId) => {
        const quest = get().availableQuests.find(q => q.id === questId);
        
        logger.info('QUEST_STORE', `Starting quest: "${quest?.title || questId}"`, {
          questId,
          questTitle: quest?.title,
          completionType: quest?.completionType
        });

        logger.questStarted(questId, quest?.title || 'Unknown Quest', quest?.completionType || 'text');
        
        set(state => ({
          questProgress: {
            ...state.questProgress,
            [questId]: {
              questId,
              progress: 0,
              startedAt: new Date()
            }
          }
        }));
      },
      
      updateQuestProgress: (questId, progress, data) => {
        const quest = get().availableQuests.find(q => q.id === questId);
        
        logger.debug('QUEST_STORE', `Quest progress updated: "${quest?.title || questId}" (${progress}%)`, {
          questId,
          progress,
          data,
          questTitle: quest?.title
        });

        logger.questProgress(questId, quest?.title || 'Unknown Quest', progress, data);
        
        set(state => ({
          questProgress: {
            ...state.questProgress,
            [questId]: {
              ...state.questProgress[questId],
              progress,
              data
            }
          }
        }));
      },
      
      getAvailableQuests: () => {
        return get().availableQuests.filter(quest => !quest.isCompleted);
      },
      
      getQuestsByType: (type) => {
        return get().availableQuests.filter(quest => 
          quest.type === type && !quest.isCompleted
        );
      },
      
      getCompletedQuests: () => {
        return get().availableQuests.filter(quest => quest.isCompleted);
      },
      
      isQuestCompleted: (questId) => {
        return get().completedQuests.includes(questId);
      },
      
      canUnlockQuest: (quest) => {
        if (!quest.unlockConditions) return true;
        
        return quest.unlockConditions.every(condition => {
          switch (condition.type) {
            case 'time':
              const [startTime, endTime] = condition.value.split('-');
              const currentHour = new Date().getHours();
              const startHour = parseInt(startTime.split(':')[0]);
              const endHour = parseInt(endTime.split(':')[0]);
              return currentHour >= startHour && currentHour < endHour;
              
            case 'coins_earned':
              // This would need to check currency store
              return true; // Simplified for now
              
            case 'quests_completed':
              return get().completedQuests.length >= condition.value;
              
            case 'date':
              const targetDate = new Date(condition.value);
              return new Date() >= targetDate;
              
            default:
              return true;
          }
        });
      },
      
      resetQuests: () => {
        logger.warn('QUEST_STORE', '🔄 Resetting all quest data', {
          previousQuestCount: get().availableQuests.length,
          previousCompletedCount: get().completedQuests.length,
          previousDynamicCount: get().dynamicQuests.length
        });

        set({
          availableQuests: [],
          completedQuests: [],
          questProgress: {},
          dynamicQuests: []
        });
      },
      
      // Enhanced Quest Generation
      generatePersonalizedQuest: (category, emotionalState) => {
        logger.info('QUEST_GENERATION', 'Generating personalized quest', { category, emotionalState });
        
        const quest = emotionalState 
          ? generateEmotionalQuest(emotionalState as any)
          : generatePersonalizedQuest({ category: category as any });
        
        set(state => ({
          dynamicQuests: [...state.dynamicQuests, quest]
        }));
        
        logger.questGenerated(quest);
      },
      
      generateQuestBatch: (count = 3) => {
        logger.info('QUEST_GENERATION', 'Generating quest batch', { count });
        
        const quests = generateQuestBatch(count);
        
        set(state => ({
          dynamicQuests: [...state.dynamicQuests, ...quests]
        }));
        
        quests.forEach(quest => logger.questGenerated(quest));
      },
      
      // KAT_ENGINE Integration
      generateDynamicQuest: async (category, difficulty) => {
        const operationId = logger.performanceStart('generateDynamicQuest', { category, difficulty });
        
        logger.group('🎯 Quest Generation Process');
        logger.info('QUEST_GENERATION', 'Starting dynamic quest generation', {
          category,
          difficulty,
          currentQuestCount: get().dynamicQuests.length
        });
        
        const oldState = get();
        set({ isGeneratingQuest: true });
        
        try {
          logger.katEngineRequest('generateQuest', { category, difficulty });
          
          const katQuest = await katEngine.generateQuest(
            category as any, 
            difficulty as any
          );
          
          logger.katEngineResponse('generateQuest', katQuest, undefined, Date.now());
          
          // Convert KAT_ENGINE quest to our Quest format
          const quest: Quest = {
            id: katQuest.id,
            title: katQuest.title,
            description: katQuest.description,
            question: katQuest.question,
            type: 'special_event',
            difficulty: katQuest.difficulty as any,
            coinReward: katQuest.base_coins,
            personalityMatch: Math.round(katQuest.personality_match_score * 100),
            completionType: 'text', // Default to text for now
            isCompleted: false,
            ldrFriendly: true
          };
          
          logger.questGenerated(quest);
          
          const newState = {
            dynamicQuests: [...oldState.dynamicQuests, quest],
            isGeneratingQuest: false
          };
          
          set(newState);
          
          logger.info('QUEST_GENERATION', '✅ Dynamic quest generation completed successfully', {
            questId: quest.id,
            title: quest.title,
            totalQuests: newState.dynamicQuests.length,
            personalityMatch: quest.personalityMatch
          });
          
          logger.performanceEnd(operationId, 'generateDynamicQuest', {
            success: true,
            questId: quest.id
          });
          
        } catch (error) {
          logger.error('QUEST_GENERATION', 'Failed to generate dynamic quest', error as Error, {
            category,
            difficulty,
            currentQuestCount: oldState.dynamicQuests.length
          });
          
          logger.katEngineError('generateQuest', error as Error, { category, difficulty });
          
          set({ isGeneratingQuest: false });
          
          logger.performanceEnd(operationId, 'generateDynamicQuest', {
            success: false,
            error: (error as Error).message
          });
        } finally {
          logger.groupEnd();
        }
      },
      
      analyzeDynamicResponse: async (questId, userAnswer) => {
        const operationId = logger.performanceStart('analyzeDynamicResponse', { questId });
        
        logger.group('🧠 Response Analysis Process');
        logger.info('QUEST_ANALYSIS', 'Starting response analysis', {
          questId,
          answerLength: userAnswer.length,
          answerPreview: userAnswer.substring(0, 50) + (userAnswer.length > 50 ? '...' : '')
        });
        
        try {
          logger.katEngineRequest('analyzeResponse', { questId, userAnswer });
          
          const analysis = await katEngine.analyzeResponse(questId, userAnswer);
          
          logger.katEngineResponse('analyzeResponse', analysis, undefined, Date.now());
          
          if (analysis) {
            logger.questValidation(questId, {
              isValid: analysis.correctness_score > 0,
              score: analysis.correctness_score,
              feedback: analysis.feedback
            });
            
            // Log different levels based on score
            if (analysis.correctness_score === 0) {
              logger.warn('QUEST_ANALYSIS', 'Response requires retry', {
                questId,
                feedback: analysis.feedback,
                score: analysis.correctness_score
              });
            } else if (analysis.correctness_score >= 8) {
              logger.info('QUEST_ANALYSIS', '🎉 Excellent response received!', {
                questId,
                score: analysis.correctness_score,
                coinsAwarded: analysis.coins_awarded
              });
            } else {
              logger.info('QUEST_ANALYSIS', '✅ Response analysis completed', {
                questId,
                score: analysis.correctness_score,
                coinsAwarded: analysis.coins_awarded,
                feedbackLength: analysis.feedback.length
              });
            }
          } else {
            logger.warn('QUEST_ANALYSIS', 'Analysis returned null result', { questId });
          }
          
          logger.performanceEnd(operationId, 'analyzeDynamicResponse', {
            success: !!analysis,
            score: analysis?.correctness_score
          });
          
          return analysis;
        } catch (error) {
          logger.error('QUEST_ANALYSIS', 'Failed to analyze response', error as Error, {
            questId,
            answerLength: userAnswer.length
          });
          
          logger.katEngineError('analyzeResponse', error as Error, { questId, userAnswer });
          
          logger.performanceEnd(operationId, 'analyzeDynamicResponse', {
            success: false,
            error: (error as Error).message
          });
          
          return null;
        } finally {
          logger.groupEnd();
        }
      },

      // New Scheduled Quest Methods
      fetchScheduledQuests: async () => {
        set({ isLoading: true, error: null });
        try {
          // Use Firebase Functions for full cloud deployment!
          const { functions } = await import('@/lib/firebase');
          const { httpsCallable } = await import('firebase/functions');
          
          const getScheduledQuests = httpsCallable(functions, 'getScheduledQuests');
          const result = await getScheduledQuests();
          const data = result.data as any;
          
          const scheduledQuests = data.available_quests.map((quest: any) => ({
            id: quest.id,
            title: quest.title,
            description: quest.description,
            question: quest.question,
            hints: quest.hints,
            category: quest.category,
            type: quest.type,
            difficulty: quest.difficulty,
            baseCoins: quest.base_coins,
            personalityMatchScore: quest.personality_match_score,
            completionType: 'text', // Default, could be enhanced
            unlockDate: quest.unlock_date,
            expireDate: quest.expire_date,
            status: quest.status,
            refreshCount: quest.refresh_count,
            maxRefreshes: quest.max_refreshes,
            isNsfw: quest.is_nsfw,
            specialEvent: quest.special_event,
            isCompleted: quest.status === 'completed',
            completedAt: quest.status === 'completed' ? new Date() : undefined
          }));
          
          set({ scheduledQuests, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      refreshQuest: async (questId: string) => {
        try {
          const { functions } = await import('@/lib/firebase');
          const { httpsCallable } = await import('firebase/functions');
          
          const refreshQuest = httpsCallable(functions, 'refreshQuest');
          const result = await refreshQuest({ questId });
          const data = result.data as any;
          
          if (data.success) {
            // Update the quest in the store
            set(state => ({
              scheduledQuests: state.scheduledQuests.map(quest =>
                quest.id === questId
                  ? {
                      ...quest,
                      title: data.quest.title,
                      description: data.quest.description,
                      question: data.quest.question,
                      hints: data.quest.hints,
                      refreshCount: data.quest.refresh_count
                    }
                  : quest
              )
            }));
            return true;
          }
          return false;
        } catch (error) {
          console.error('Failed to refresh quest:', error);
          return false;
        }
      },

      completeScheduledQuest: async (questId: string) => {
        try {
          const { functions } = await import('@/lib/firebase');
          const { httpsCallable } = await import('firebase/functions');
          
          const completeQuest = httpsCallable(functions, 'completeQuest');
          const result = await completeQuest({ questId, userAnswer: 'completed' });
          const data = result.data as any;
          
          if (data.success) {
            // Update the quest status in the store
            set(state => ({
              scheduledQuests: state.scheduledQuests.map(quest =>
                quest.id === questId
                  ? { ...quest, status: 'completed', isCompleted: true, completedAt: new Date() }
                  : quest
              )
            }));
            return true;
          }
          return false;
        } catch (error) {
          console.error('Failed to complete quest:', error);
          return false;
        }
      },

      generateQuestSchedule: async (daysAhead = 30) => {
        try {
          // Use Firebase Functions instead of localhost
          const { functions } = await import('@/lib/firebase');
          const { httpsCallable } = await import('firebase/functions');
          
          const generateQuestSchedule = httpsCallable(functions, 'generateQuestSchedule');
          await generateQuestSchedule({ daysAhead });
          
          // Refresh the scheduled quests after generation
          await get().fetchScheduledQuests();
        } catch (error) {
          set({ error: (error as Error).message });
        }
      },

      getQuestsByStatus: (status: Quest['status']) => {
        return get().scheduledQuests.filter(quest => quest.status === status);
      },

      canRefreshQuest: (questId: string) => {
        const quest = get().scheduledQuests.find(q => q.id === questId);
        return quest ? quest.refreshCount < quest.maxRefreshes && quest.status === 'available' : false;
      }
    }),
    {
      name: 'lovequest-quests',
      version: 1
    }
  )
);