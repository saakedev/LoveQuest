import { logger } from './logger';
import { drawsUsed, questAvailability, questWindow, type QuestAvailability, type QuestTimingData } from './questWindow';

export type { QuestTimingData } from './questWindow';

export class QuestTimingManager {
  
  /**
   * Check if user can generate a quest, using this device's clock converted to Indonesia (Jakarta) time
   */
  static canGenerateQuest(type: 'daily' | 'weekly'): QuestAvailability {
    return questAvailability(type, new Date(), this.getTimingData(type));
  }

  /**
   * Record a quest generation
   */
  static recordQuestGeneration(type: 'daily' | 'weekly'): void {
    const now = new Date();
    const window = questWindow(type, now);
    const timingData = this.getTimingData(type);
    const used = drawsUsed(type, now, timingData);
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