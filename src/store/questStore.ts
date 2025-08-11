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
  initializeQuests: () => void;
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

// Generate initial quests dynamically using the quest generator
const generateInitialQuests = (): Quest[] => {
  // Import the quest generator
  const { generatePersonalizedQuest } = require('../utils/questGenerator');
  
  return [
    generatePersonalizedQuest({ 
      category: 'daily_connection', 
      type: 'daily', 
      seed: 'initial-daily-quest' 
    }),
    generatePersonalizedQuest({ 
      category: 'memory_sharing', 
      type: 'weekly', 
      seed: 'initial-weekly-quest' 
    }),
    generatePersonalizedQuest({ 
      category: 'voice_connection', 
      type: 'special_event', 
      seed: 'initial-voice-quest' 
    })
  ];
};

// Dynamic initial quests - no hardcoded content
const INITIAL_QUESTS: Quest[] = [];

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      availableQuests: [], // Start with empty, generate dynamically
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
      
      // Initialize with dynamic quests
      initializeQuests: () => {
        const state = get();
        if (state.availableQuests.length === 0 && state.dynamicQuests.length === 0) {
          logger.info('QUEST_STORE', 'Initializing with dynamic quests');
          
          // Generate initial quest set
          const initialQuests = [
            generatePersonalizedQuest({ 
              category: 'daily_connection', 
              type: 'daily', 
              seed: 'initial-daily-quest' 
            }),
            generatePersonalizedQuest({ 
              category: 'memory_sharing', 
              type: 'weekly', 
              seed: 'initial-weekly-quest' 
            }),
            generatePersonalizedQuest({ 
              category: 'voice_connection', 
              type: 'special_event', 
              seed: 'initial-voice-quest' 
            })
          ];
          
          set({ availableQuests: initialQuests });
          logger.info('QUEST_STORE', `Initialized with ${initialQuests.length} dynamic quests`);
        }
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