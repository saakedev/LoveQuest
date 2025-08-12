import { logger } from './logger';

export interface QuestTimingData {
  lastGenerated: string;
  regenerationCount: number;
  maxRegenerations: number;
  questType: 'daily' | 'weekly';
}

export class QuestTimingManager {
  
  /**
   * Check if user can generate a quest based on Indonesia time and regeneration limits
   */
  static canGenerateQuest(type: 'daily' | 'weekly'): {
    canGenerate: boolean;
    timeUntilNext: { days: number; hours: number; minutes: number; seconds: number };
    regenerationsUsed: number;
    maxRegenerations: number;
    errorMessage?: string;
  } {
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    // Get stored timing data
    const timingData = this.getTimingData(type);
    
    let canGenerate = false;
    let nextUnlock: Date;
    let errorMessage = '';

    if (type === 'daily') {
      // Daily: 6 AM - 10 PM Indonesia time, max 3 per day
      const hour = indonesiaTime.getHours();
      const isInActiveHours = hour >= 6 && hour < 22;
      
      // Check if already generated today
      const lastGenerated = timingData.lastGenerated ? new Date(timingData.lastGenerated) : null;
      const isToday = lastGenerated && 
        lastGenerated.toDateString() === indonesiaTime.toDateString();
      
      // Reset count if it's a new day
      if (!isToday) {
        timingData.regenerationCount = 0;
        this.saveTimingData(type, timingData);
      }
      
      canGenerate = isInActiveHours && timingData.regenerationCount < timingData.maxRegenerations;
      
      if (!canGenerate) {
        if (!isInActiveHours) {
          errorMessage = hour < 6 
            ? 'Daily quests unlock at 6 AM Indonesia time'
            : 'Daily quests are only available until 10 PM Indonesia time';
        } else if (timingData.regenerationCount >= timingData.maxRegenerations) {
          errorMessage = `You've used all ${timingData.maxRegenerations} daily quest regenerations. Try again tomorrow!`;
        }
      }
      
      // Next unlock
      nextUnlock = new Date(indonesiaTime);
      if (hour >= 22 || timingData.regenerationCount >= timingData.maxRegenerations) {
        nextUnlock.setDate(nextUnlock.getDate() + 1);
        nextUnlock.setHours(6, 0, 0, 0);
      } else if (hour < 6) {
        nextUnlock.setHours(6, 0, 0, 0);
      } else {
        nextUnlock = new Date(indonesiaTime.getTime() + 60000); // 1 minute from now
      }
      
    } else {
      // Weekly: Monday 6 AM onwards, max 3 per week
      const isMonday = indonesiaTime.getDay() === 1;
      const hour = indonesiaTime.getHours();
      const isInActiveTime = isMonday && hour >= 6;
      
      // Check if already generated this week
      const lastGenerated = timingData.lastGenerated ? new Date(timingData.lastGenerated) : null;
      const weekStart = new Date(indonesiaTime);
      weekStart.setDate(indonesiaTime.getDate() - indonesiaTime.getDay() + 1);
      weekStart.setHours(0, 0, 0, 0);
      
      const isThisWeek = lastGenerated && lastGenerated >= weekStart;
      
      // Reset count if it's a new week
      if (!isThisWeek) {
        timingData.regenerationCount = 0;
        this.saveTimingData(type, timingData);
      }
      
      canGenerate = isInActiveTime && timingData.regenerationCount < timingData.maxRegenerations;
      
      if (!canGenerate) {
        if (!isMonday) {
          errorMessage = 'Weekly quests are only available on Mondays';
        } else if (hour < 6) {
          errorMessage = 'Weekly quests unlock at 6 AM Indonesia time on Mondays';
        } else if (timingData.regenerationCount >= timingData.maxRegenerations) {
          errorMessage = `You've used all ${timingData.maxRegenerations} weekly quest regenerations. Try again next Monday!`;
        }
      }
      
      // Next unlock is next Monday 6 AM
      nextUnlock = new Date(indonesiaTime);
      const daysUntilMonday = indonesiaTime.getDay() === 0 ? 1 : (8 - indonesiaTime.getDay()) % 7;
      nextUnlock.setDate(nextUnlock.getDate() + daysUntilMonday);
      nextUnlock.setHours(6, 0, 0, 0);
    }

    // Calculate time until next unlock
    const timeDiff = nextUnlock.getTime() - indonesiaTime.getTime();
    const timeUntilNext = {
      days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeDiff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((timeDiff / 1000 / 60) % 60),
      seconds: Math.floor((timeDiff / 1000) % 60)
    };

    return {
      canGenerate,
      timeUntilNext,
      regenerationsUsed: timingData.regenerationCount,
      maxRegenerations: timingData.maxRegenerations,
      errorMessage: errorMessage || undefined
    };
  }

  /**
   * Record a quest generation
   */
  static recordQuestGeneration(type: 'daily' | 'weekly'): void {
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    const timingData = this.getTimingData(type);
    timingData.lastGenerated = indonesiaTime.toISOString();
    timingData.regenerationCount += 1;
    
    this.saveTimingData(type, timingData);
    
    logger.info('QUEST_TIMING', `Recorded ${type} quest generation`, {
      regenerationCount: timingData.regenerationCount,
      maxRegenerations: timingData.maxRegenerations,
      indonesiaTime: indonesiaTime.toISOString()
    });
  }

  /**
   * Get timing data from localStorage
   */
  private static getTimingData(type: 'daily' | 'weekly'): QuestTimingData {
    const key = `quest_timing_${type}`;
    const stored = localStorage.getItem(key);
    
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        logger.warn('QUEST_TIMING', 'Failed to parse stored timing data', error as Error);
      }
    }
    
    // Default timing data
    return {
      lastGenerated: '',
      regenerationCount: 0,
      maxRegenerations: 3,
      questType: type
    };
  }

  /**
   * Save timing data to localStorage
   */
  private static saveTimingData(type: 'daily' | 'weekly', data: QuestTimingData): void {
    const key = `quest_timing_${type}`;
    localStorage.setItem(key, JSON.stringify(data));
  }

  /**
   * Reset timing data (for testing or admin purposes)
   */
  static resetTimingData(type?: 'daily' | 'weekly'): void {
    if (type) {
      localStorage.removeItem(`quest_timing_${type}`);
      logger.info('QUEST_TIMING', `Reset ${type} quest timing data`);
    } else {
      localStorage.removeItem('quest_timing_daily');
      localStorage.removeItem('quest_timing_weekly');
      logger.info('QUEST_TIMING', 'Reset all quest timing data');
    }
  }

  /**
   * Get Indonesia time string for display
   */
  static getIndonesiaTimeString(): string {
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    return indonesiaTime.toLocaleString('en-US', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }
}