import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'special' | 'anniversary' | 'birthday';
  difficulty: 'easy' | 'medium' | 'hard';
  coinReward: number;
  personalityMatch: number; // 0-100 based on Kat's profile
  completionType: 'text' | 'photo' | 'audio' | 'choice' | 'action';
  completionData?: any;
  unlockConditions?: UnlockCondition[];
  expiresAt?: Date;
  repeatInterval?: 'daily' | 'weekly' | 'monthly';
  isCompleted: boolean;
  completedAt?: Date;
  ldrFriendly: boolean;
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
}

// Initial quest data
const INITIAL_QUESTS: Quest[] = [
  {
    id: 'daily-morning-checkin',
    title: 'Good Morning, Beautiful',
    description: 'Start your day by telling me how you slept and what you\'re looking forward to',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 15,
    personalityMatch: 95, // High match for anxious attachment (reassurance)
    completionType: 'text',
    unlockConditions: [{ type: 'time', value: '06:00-12:00' }],
    repeatInterval: 'daily',
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'weekly-memory-share',
    title: 'Share a Sweet Memory',
    description: 'Upload a photo or describe a moment from this week that made you smile',
    type: 'weekly',
    difficulty: 'medium',
    coinReward: 25,
    personalityMatch: 90, // High match for quality time love language
    completionType: 'photo',
    repeatInterval: 'weekly',
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'special-voice-message',
    title: 'Send Me Your Voice',
    description: 'Record a short message saying "I love you" - your voice is my favorite sound',
    type: 'special',
    difficulty: 'medium',
    coinReward: 35,
    personalityMatch: 88, // High match for words of affirmation
    completionType: 'audio',
    unlockConditions: [{ type: 'coins_earned', value: 50 }],
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'virtual-date-planning',
    title: 'Plan Our Next Virtual Date',
    description: 'Choose what we should do together on our next video call - movie, games, or just talking?',
    type: 'weekly',
    difficulty: 'easy',
    coinReward: 20,
    personalityMatch: 95, // Perfect for quality time love language
    completionType: 'choice',
    repeatInterval: 'weekly',
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'timezone-goodnight',
    title: 'Send a Goodnight Message',
    description: 'Send me a sweet goodnight message considering our time difference - I love hearing from you before bed',
    type: 'daily',
    difficulty: 'easy',
    coinReward: 12,
    personalityMatch: 92, // High match for anxious attachment (reassurance)
    completionType: 'text',
    unlockConditions: [{ type: 'time', value: '20:00-23:59' }], // Evening/night time
    repeatInterval: 'daily',
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'countdown-excitement',
    title: 'Share Your Visit Excitement',
    description: 'Tell me what you\'re most looking forward to during our next visit in a few months',
    type: 'special',
    difficulty: 'medium',
    coinReward: 40,
    personalityMatch: 90, // High match for anticipation and quality time
    completionType: 'text',
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'anniversary-memory',
    title: 'Share Our Anniversary Memory',
    description: 'Tell me about your favorite memory from our relationship so far - October 16th feels like yesterday!',
    type: 'anniversary',
    difficulty: 'medium',
    coinReward: 50,
    personalityMatch: 95, // Perfect match for relationship milestone
    completionType: 'text',
    unlockConditions: [{ type: 'date', value: '2025-10-10' }], // Unlock a week before anniversary
    isCompleted: false,
    ldrFriendly: true
  },
  {
    id: 'birthday-surprise-reaction',
    title: '🎂 Birthday Surprise Reaction',
    description: 'Tell me what you think of your birthday surprise! How does it feel to have your own personalized love quest?',
    type: 'special',
    difficulty: 'easy',
    coinReward: 100, // Extra special birthday reward
    personalityMatch: 100, // Perfect match - it\'s her birthday!
    completionType: 'text',
    unlockConditions: [{ type: 'date', value: '2025-08-12' }], // Only available on birthday
    isCompleted: false,
    ldrFriendly: true
  }
];

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      availableQuests: INITIAL_QUESTS,
      completedQuests: [],
      questProgress: {},
      
      completeQuest: (questId, data) => {
        const quest = get().availableQuests.find(q => q.id === questId);
        if (!quest || quest.isCompleted) return;
        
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
      },
      
      startQuest: (questId) => {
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
      
      resetQuests: () => set({
        availableQuests: INITIAL_QUESTS.map(q => ({ ...q, isCompleted: false, completedAt: undefined })),
        completedQuests: [],
        questProgress: {}
      })
    }),
    {
      name: 'lovequest-quests',
      version: 1
    }
  )
);