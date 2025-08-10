// DATABASE SCHEMA - Complete data structure for personality-driven LoveQuest
// Supports both localStorage (MVP) and future database migration

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  createdAt: Date;
  lastActive: Date;
  personalityVector: PersonalityVector;
  preferences: UserPreferences;
  relationshipData: RelationshipData;
}

export interface PersonalityVector {
  // Big Five Traits (0-100)
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  
  // Love Languages (0-100)
  qualityTime: number;
  wordsOfAffirmation: number;
  physicalTouch: number;
  actsOfService: number;
  gifts: number;
  
  // Sensory Preferences (0-100)
  visualAesthetic: number;
  auditoryComfort: number;
  tactileNeed: number;
  olfactoryTrigger: number;
  
  // Emotional Patterns (0-100)
  anxietyLevel: number;
  attachmentSecurity: number;
  emotionalVolatility: number;
  reassuranceNeed: number;
  
  // Communication Style (0-100)
  directness: number;
  playfulness: number;
  intimacyComfort: number;
  conflictAvoidance: number;
  
  // Relationship Dynamics (0-100)
  pursuitPreference: number;
  publicAffectionComfort: number;
  routineImportance: number;
  surpriseTolerance: number;
  
  // Learning/Adaptation Data
  lastUpdated: Date;
  adaptationHistory: AdaptationRecord[];
}

export interface AdaptationRecord {
  timestamp: Date;
  interactionType: string;
  success: boolean;
  context: any;
  vectorChanges: Partial<PersonalityVector>;
}

export interface UserPreferences {
  // UI Preferences
  colorPalette: 'auto' | 'pink-soft' | 'pink-vibrant' | 'cozy-neutral';
  fontStyle: 'elegant' | 'playful' | 'balanced';
  animationIntensity: 'subtle' | 'moderate' | 'high';
  
  // Content Preferences
  nicknameRotation: boolean;
  preferredNicknames: string[];
  contentTone: 'sweet' | 'playful' | 'romantic' | 'mixed';
  
  // Notification Preferences
  questReminders: boolean;
  comfortCheckIns: boolean;
  celebrationMessages: boolean;
  
  // Privacy Settings
  dataSharing: boolean;
  analyticsOptIn: boolean;
}

export interface RelationshipData {
  // Basic Info
  partnerName: string;
  relationshipStart: Date;
  relationshipType: 'dating' | 'engaged' | 'married';
  isLongDistance: boolean;
  
  // LDR Specific
  lastMeeting?: Date;
  nextMeeting?: Date;
  meetingFrequency?: string; // "every 6 months"
  timezoneOffset: number;
  
  // Milestones
  anniversaries: Anniversary[];
  specialDates: SpecialDate[];
  
  // Relationship Health
  currentPhase: 'honeymoon' | 'stable' | 'challenging' | 'recovery';
  conflictResolutionStyle: string;
  sharedGoals: string[];
}

export interface Anniversary {
  id: string;
  date: Date;
  type: 'first-meeting' | 'first-date' | 'relationship-start' | 'engagement' | 'marriage' | 'custom';
  title: string;
  description?: string;
  isRecurring: boolean;
}

export interface SpecialDate {
  id: string;
  date: Date;
  type: 'birthday' | 'holiday' | 'visit' | 'achievement' | 'custom';
  title: string;
  description?: string;
  isRecurring: boolean;
}

// QUEST SYSTEM SCHEMA
export interface Quest {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'epic' | 'crisis' | 'special-event';
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'reassurance' | 'quality-time' | 'words-affirmation' | 'physical-touch' | 'acts-service' | 'creative' | 'memory' | 'future-building';
  
  // Rewards
  coinReward: number;
  experienceReward: number;
  unlockRewards?: string[]; // IDs of items unlocked
  
  // Requirements
  unlockConditions: QuestCondition[];
  completionCriteria: CompletionCriteria[];
  
  // Personalization
  personalityMatch: PersonalityMatchScore;
  ldrOptimized: boolean;
  timeConstraints: TimeConstraints;
  
  // Metadata
  createdAt: Date;
  createdBy: 'system' | 'user' | 'ai-generated';
  tags: string[];
  
  // Hint System
  hints: QuestHint[];
  
  // Safety & Boundaries
  safetyChecks: string[];
  boundaryRespect: string[];
}

export interface QuestCondition {
  type: 'quest-completed' | 'coins-earned' | 'time-passed' | 'special-date' | 'mood-state' | 'custom';
  value: any;
  description: string;
}

export interface CompletionCriteria {
  type: 'manual-confirm' | 'photo-upload' | 'text-response' | 'time-spent' | 'partner-confirm';
  requirement: string;
  validation?: string;
}

export interface PersonalityMatchScore {
  loveLanguageScore: number;
  sensoryScore: number;
  emotionalScore: number;
  attachmentScore: number;
  overallScore: number;
}

export interface TimeConstraints {
  availableTimeOfDay: ('morning' | 'afternoon' | 'evening' | 'night')[];
  estimatedDuration: string;
  deadline?: Date;
  timezone: string;
}

export interface QuestHint {
  level: 1 | 2 | 3;
  text: string;
  unlockAfter: number; // minutes
}

// QUEST PROGRESS TRACKING
export interface QuestProgress {
  questId: string;
  userId: string;
  status: 'available' | 'active' | 'completed' | 'failed' | 'expired';
  startedAt?: Date;
  completedAt?: Date;
  
  // Progress Tracking
  completionPercentage: number;
  criteriaCompleted: string[];
  hintsUnlocked: number;
  
  // Context
  startContext: QuestContext;
  completionContext?: QuestContext;
  
  // Feedback
  userRating?: number;
  userFeedback?: string;
  partnerFeedback?: string;
}

export interface QuestContext {
  emotionalState: string;
  timeOfDay: string;
  recentActivity: string[];
  relationshipPhase: string;
  specialCircumstances?: string[];
}

// COUPON SYSTEM SCHEMA
export interface Coupon {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  
  // Cost & Value
  cost: number;
  value: number; // perceived value for analytics
  
  // Categorization
  category: 'reassurance' | 'intimacy' | 'romance' | 'fun' | 'kinky' | 'selfcare' | 'adventure' | 'practical' | 'repair' | 'keepsake' | 'social' | 'support';
  subcategory?: string;
  
  // Redemption
  redeemable: 'in-person' | 'in-app' | 'printable' | 'request' | 'scheduled';
  constraints?: CouponConstraints;
  
  // Personalization
  personalityMatch: PersonalityMatchScore;
  requiredMood?: string[];
  optimalContext?: string[];
  
  // Content
  uiCardText: string;
  icon: string;
  backgroundColor?: string;
  
  // Availability
  isLimited: boolean;
  maxRedemptions?: number;
  expirationDate?: Date;
  
  // Metadata
  createdAt: Date;
  tags: string[];
  
  // Safety (for adult content)
  requiresConsent: boolean;
  safewords?: string[];
  aftercareRequired: boolean;
}

export interface CouponConstraints {
  timeOfDay?: string[];
  dayOfWeek?: string[];
  relationshipPhase?: string[];
  minimumRelationshipDuration?: number; // days
  requiresInPerson?: boolean;
  requiresPrivacy?: boolean;
  customConstraints?: string[];
}

// COUPON REDEMPTION TRACKING
export interface CouponRedemption {
  id: string;
  couponId: string;
  userId: string;
  redeemedAt: Date;
  
  // Context
  redemptionContext: RedemptionContext;
  
  // Fulfillment
  status: 'redeemed' | 'fulfilled' | 'expired' | 'cancelled';
  fulfilledAt?: Date;
  fulfillmentNotes?: string;
  
  // Feedback
  userSatisfaction?: number;
  partnerSatisfaction?: number;
  feedback?: string;
  
  // Follow-up
  followUpScheduled?: Date;
  repeatRedemption?: boolean;
}

export interface RedemptionContext {
  emotionalState: string;
  timeOfDay: string;
  location: string;
  specialOccasion?: string;
  partnerMood?: string;
}

// CURRENCY SYSTEM SCHEMA
export interface CurrencyAccount {
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  
  // Transaction History
  transactions: CurrencyTransaction[];
  
  // Analytics
  earningRate: number; // coins per day average
  spendingPattern: SpendingPattern;
  
  lastUpdated: Date;
}

export interface CurrencyTransaction {
  id: string;
  type: 'earned' | 'spent' | 'bonus' | 'penalty' | 'gift';
  amount: number;
  source: string; // quest ID, coupon ID, etc.
  description: string;
  timestamp: Date;
  
  // Context
  context?: {
    questId?: string;
    couponId?: string;
    achievementId?: string;
    bonusReason?: string;
  };
}

export interface SpendingPattern {
  favoriteCategories: string[];
  averageTransactionSize: number;
  impulsePurchases: number;
  plannedPurchases: number;
  savingBehavior: 'spender' | 'saver' | 'balanced';
}

// INTERACTION TRACKING SCHEMA
export interface InteractionLog {
  id: string;
  userId: string;
  timestamp: Date;
  
  // Interaction Details
  type: 'quest-start' | 'quest-complete' | 'coupon-redeem' | 'comfort-request' | 'celebration' | 'general-chat';
  subtype?: string;
  
  // Context
  emotionalState: string;
  timeOfDay: string;
  deviceType: string;
  location?: string;
  
  // Content
  inputText?: string;
  outputText?: string;
  mediaShared?: string[];
  
  // Outcomes
  success: boolean;
  userSatisfaction?: number;
  emotionalImpact?: number;
  
  // AI/System Response
  aiResponseTime: number;
  personalityRulesTriggered: string[];
  contentPersonalizationUsed: boolean;
}

// ANALYTICS SCHEMA
export interface UserAnalytics {
  userId: string;
  period: 'daily' | 'weekly' | 'monthly';
  startDate: Date;
  endDate: Date;
  
  // Engagement Metrics
  totalInteractions: number;
  averageSessionLength: number;
  questCompletionRate: number;
  couponRedemptionRate: number;
  
  // Emotional Metrics
  averageEmotionalState: number;
  emotionalVolatility: number;
  comfortRequestFrequency: number;
  celebrationMoments: number;
  
  // Personalization Effectiveness
  personalityMatchAccuracy: number;
  contentRelevanceScore: number;
  uiSatisfactionScore: number;
  
  // Relationship Health Indicators
  communicationFrequency: number;
  conflictResolutionSuccess: number;
  intimacyLevel: number;
  futureOrientedActivities: number;
  
  // Learning Insights
  personalityVectorChanges: Partial<PersonalityVector>;
  newPreferencesDiscovered: string[];
  behaviorPatternChanges: string[];
}

// DATABASE OPERATIONS INTERFACE
export interface DatabaseOperations {
  // User Management
  createUser(profile: Omit<UserProfile, 'id' | 'createdAt' | 'lastActive'>): Promise<UserProfile>;
  updateUser(id: string, updates: Partial<UserProfile>): Promise<UserProfile>;
  getUser(id: string): Promise<UserProfile | null>;
  
  // Personality Vector
  updatePersonalityVector(userId: string, vector: PersonalityVector): Promise<void>;
  getPersonalityVector(userId: string): Promise<PersonalityVector | null>;
  
  // Quest System
  createQuest(quest: Omit<Quest, 'id' | 'createdAt'>): Promise<Quest>;
  getAvailableQuests(userId: string): Promise<Quest[]>;
  startQuest(userId: string, questId: string): Promise<QuestProgress>;
  completeQuest(userId: string, questId: string, context: QuestContext): Promise<QuestProgress>;
  
  // Coupon System
  createCoupon(coupon: Omit<Coupon, 'id' | 'createdAt'>): Promise<Coupon>;
  getAvailableCoupons(userId: string): Promise<Coupon[]>;
  redeemCoupon(userId: string, couponId: string, context: RedemptionContext): Promise<CouponRedemption>;
  
  // Currency System
  getCurrencyAccount(userId: string): Promise<CurrencyAccount>;
  addTransaction(userId: string, transaction: Omit<CurrencyTransaction, 'id' | 'timestamp'>): Promise<void>;
  
  // Analytics
  logInteraction(interaction: Omit<InteractionLog, 'id' | 'timestamp'>): Promise<void>;
  getUserAnalytics(userId: string, period: 'daily' | 'weekly' | 'monthly'): Promise<UserAnalytics>;
  
  // Backup & Export
  exportUserData(userId: string): Promise<any>;
  importUserData(userId: string, data: any): Promise<void>;
}

// LOCALSTORAGE IMPLEMENTATION (MVP)
export class LocalStorageDatabase implements DatabaseOperations {
  private getKey(type: string, id?: string): string {
    return id ? `lovequest_${type}_${id}` : `lovequest_${type}`;
  }
  
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
  
  async createUser(profile: Omit<UserProfile, 'id' | 'createdAt' | 'lastActive'>): Promise<UserProfile> {
    const user: UserProfile = {
      ...profile,
      id: this.generateId(),
      createdAt: new Date(),
      lastActive: new Date()
    };
    
    localStorage.setItem(this.getKey('user', user.id), JSON.stringify(user));
    localStorage.setItem(this.getKey('current_user'), user.id);
    
    return user;
  }
  
  async updateUser(id: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const existing = await this.getUser(id);
    if (!existing) throw new Error('User not found');
    
    const updated = { ...existing, ...updates, lastActive: new Date() };
    localStorage.setItem(this.getKey('user', id), JSON.stringify(updated));
    
    return updated;
  }
  
  async getUser(id: string): Promise<UserProfile | null> {
    const data = localStorage.getItem(this.getKey('user', id));
    return data ? JSON.parse(data) : null;
  }
  
  async updatePersonalityVector(userId: string, vector: PersonalityVector): Promise<void> {
    localStorage.setItem(this.getKey('personality', userId), JSON.stringify(vector));
  }
  
  async getPersonalityVector(userId: string): Promise<PersonalityVector | null> {
    const data = localStorage.getItem(this.getKey('personality', userId));
    return data ? JSON.parse(data) : null;
  }
  
  // Additional methods would be implemented similarly...
  // For brevity, showing the pattern with key methods
  
  async createQuest(quest: Omit<Quest, 'id' | 'createdAt'>): Promise<Quest> {
    const newQuest: Quest = {
      ...quest,
      id: this.generateId(),
      createdAt: new Date()
    };
    
    const quests = this.getAllQuests();
    quests.push(newQuest);
    localStorage.setItem(this.getKey('quests'), JSON.stringify(quests));
    
    return newQuest;
  }
  
  private getAllQuests(): Quest[] {
    const data = localStorage.getItem(this.getKey('quests'));
    return data ? JSON.parse(data) : [];
  }
  
  async getAvailableQuests(userId: string): Promise<Quest[]> {
    // Implementation would filter based on user progress and unlock conditions
    return this.getAllQuests();
  }
  
  async startQuest(userId: string, questId: string): Promise<QuestProgress> {
    const progress: QuestProgress = {
      questId,
      userId,
      status: 'active',
      startedAt: new Date(),
      completionPercentage: 0,
      criteriaCompleted: [],
      hintsUnlocked: 0,
      startContext: {
        emotionalState: 'neutral',
        timeOfDay: new Date().getHours() < 12 ? 'morning' : 'evening',
        recentActivity: [],
        relationshipPhase: 'stable'
      }
    };
    
    const allProgress = this.getAllQuestProgress(userId);
    allProgress.push(progress);
    localStorage.setItem(this.getKey('quest_progress', userId), JSON.stringify(allProgress));
    
    return progress;
  }
  
  private getAllQuestProgress(userId: string): QuestProgress[] {
    const data = localStorage.getItem(this.getKey('quest_progress', userId));
    return data ? JSON.parse(data) : [];
  }
  
  async completeQuest(userId: string, questId: string, context: QuestContext): Promise<QuestProgress> {
    const allProgress = this.getAllQuestProgress(userId);
    const progress = allProgress.find(p => p.questId === questId && p.status === 'active');
    
    if (!progress) throw new Error('Quest progress not found');
    
    progress.status = 'completed';
    progress.completedAt = new Date();
    progress.completionPercentage = 100;
    progress.completionContext = context;
    
    localStorage.setItem(this.getKey('quest_progress', userId), JSON.stringify(allProgress));
    
    return progress;
  }
  
  // Currency operations
  async getCurrencyAccount(userId: string): Promise<CurrencyAccount> {
    const data = localStorage.getItem(this.getKey('currency', userId));
    if (data) return JSON.parse(data);
    
    // Create default account
    const account: CurrencyAccount = {
      userId,
      balance: 0,
      totalEarned: 0,
      totalSpent: 0,
      transactions: [],
      earningRate: 0,
      spendingPattern: {
        favoriteCategories: [],
        averageTransactionSize: 0,
        impulsePurchases: 0,
        plannedPurchases: 0,
        savingBehavior: 'balanced'
      },
      lastUpdated: new Date()
    };
    
    localStorage.setItem(this.getKey('currency', userId), JSON.stringify(account));
    return account;
  }
  
  async addTransaction(userId: string, transaction: Omit<CurrencyTransaction, 'id' | 'timestamp'>): Promise<void> {
    const account = await this.getCurrencyAccount(userId);
    
    const newTransaction: CurrencyTransaction = {
      ...transaction,
      id: this.generateId(),
      timestamp: new Date()
    };
    
    account.transactions.push(newTransaction);
    
    if (transaction.type === 'earned') {
      account.balance += transaction.amount;
      account.totalEarned += transaction.amount;
    } else if (transaction.type === 'spent') {
      account.balance -= transaction.amount;
      account.totalSpent += transaction.amount;
    }
    
    account.lastUpdated = new Date();
    localStorage.setItem(this.getKey('currency', userId), JSON.stringify(account));
  }
  
  // Placeholder implementations for remaining methods
  async createCoupon(coupon: Omit<Coupon, 'id' | 'createdAt'>): Promise<Coupon> {
    throw new Error('Method not implemented');
  }
  
  async getAvailableCoupons(userId: string): Promise<Coupon[]> {
    throw new Error('Method not implemented');
  }
  
  async redeemCoupon(userId: string, couponId: string, context: RedemptionContext): Promise<CouponRedemption> {
    throw new Error('Method not implemented');
  }
  
  async logInteraction(interaction: Omit<InteractionLog, 'id' | 'timestamp'>): Promise<void> {
    throw new Error('Method not implemented');
  }
  
  async getUserAnalytics(userId: string, period: 'daily' | 'weekly' | 'monthly'): Promise<UserAnalytics> {
    throw new Error('Method not implemented');
  }
  
  async exportUserData(userId: string): Promise<any> {
    throw new Error('Method not implemented');
  }
  
  async importUserData(userId: string, data: any): Promise<void> {
    throw new Error('Method not implemented');
  }
}

// Export singleton instance
export const database = new LocalStorageDatabase();