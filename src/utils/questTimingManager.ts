import { logger } from './logger';
import { questWindow } from './questWindow';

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
    const window = questWindow(type, new Date());
    const timingData = this.getTimingData(type);
    const last = Date.parse(timingData.lastGenerated);
    const used = last >= window.periodStart && last <= window.wallTime
      ? timingData.regenerationCount : 0;
    const inWindow = window.wallTime >= window.opens && window.wallTime < window.closes;
    const canGenerate = inWindow && used < timingData.maxRegenerations;
    const next = window.wallTime < window.opens ? window.opens : window.nextOpening;
    const timeDiff = canGenerate ? 0 : next - window.wallTime;
    let errorMessage: string | undefined;
    if (!canGenerate) {
      if (inWindow) {
        errorMessage = type === 'daily'
          ? `You've used all ${timingData.maxRegenerations} daily quest regenerations. Try again tomorrow!`
          : `You've used all ${timingData.maxRegenerations} weekly quest regenerations. Try again next Monday!`;
      } else {
        errorMessage = type === 'daily'
          ? 'Daily quests are open from 6 AM until 10 PM Indonesia time'
          : 'Weekly quests are open on Mondays from 6 AM Indonesia time';
      }
    }
    const timeUntilNext = {
      days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeDiff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((timeDiff / 1000 / 60) % 60),
      seconds: Math.floor((timeDiff / 1000) % 60)
    };

    return {
      canGenerate,
      timeUntilNext,
      regenerationsUsed: used,
      maxRegenerations: timingData.maxRegenerations,
      errorMessage: errorMessage || undefined
    };
  }

  /**
   * Record a quest generation
   */
  static recordQuestGeneration(type: 'daily' | 'weekly'): void {
    const window = questWindow(type, new Date());
    const timingData = this.getTimingData(type);
    const last = Date.parse(timingData.lastGenerated);
    const used = last >= window.periodStart && last <= window.wallTime
      ? timingData.regenerationCount : 0;
    timingData.lastGenerated = new Date(window.wallTime).toISOString();
    timingData.regenerationCount = used + 1;

    this.saveTimingData(type, timingData);
    
    logger.info('QUEST_TIMING', `Recorded ${type} quest generation`, {
      regenerationCount: timingData.regenerationCount,
      maxRegenerations: timingData.maxRegenerations,
      indonesiaTime: timingData.lastGenerated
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
    return now.toLocaleString('en-US', {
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