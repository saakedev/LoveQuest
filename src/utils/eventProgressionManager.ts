import { logger } from './logger';

export interface MegaEvent {
  id: string;
  name: string;
  description: string;
  date: Date;
  isActive: boolean;
  isCompleted: boolean;
  questTitle: string;
  questDescription: string;
  coinReward: number;
  icon: string;
  completedAt?: Date;
}

export class EventProgressionManager {
  
  private static readonly EVENT_SEQUENCE: Omit<MegaEvent, 'isActive' | 'isCompleted'>[] = [
    {
      id: 'birthday-2025',
      name: "Kat's Birthday Celebration",
      description: "The most special day of the year - celebrating the amazing princess!",
      date: new Date('2025-08-12T00:00:00+07:00'), // Indonesia time
      questTitle: "🎂 Birthday Princess Mega Quest",
      questDescription: "A special birthday quest designed just for you, with double coin rewards and exclusive content!",
      coinReward: 500,
      icon: '🎂'
    },
    {
      id: 'two-year-anniversary-2025',
      name: "Two Year Anniversary",
      description: "Celebrating two incredible years of love, growth, and beautiful memories together!",
      date: new Date('2025-10-16T00:00:00+07:00'), // Indonesia time
      questTitle: "💕 Two Year Love Anniversary Quest",
      questDescription: "A romantic quest celebrating our journey together and the love we've built!",
      coinReward: 750,
      icon: '💕'
    },
    {
      id: 'christmas-2025',
      name: "Christmas Together",
      description: "Our first Christmas celebration - creating magical holiday memories!",
      date: new Date('2025-12-25T00:00:00+07:00'), // Indonesia time
      questTitle: "🎄 Christmas Magic Quest",
      questDescription: "A festive quest filled with holiday spirit and romantic surprises!",
      coinReward: 600,
      icon: '🎄'
    },
    {
      id: 'new-year-2026',
      name: "New Year New Adventures",
      description: "Starting 2026 together with hopes, dreams, and endless possibilities!",
      date: new Date('2026-01-01T00:00:00+07:00'), // Indonesia time
      questTitle: "✨ New Year Dreams Quest",
      questDescription: "A quest about our hopes and dreams for the year ahead together!",
      coinReward: 800,
      icon: '✨'
    }
  ];

  /**
   * Get the current active event or next upcoming event
   */
  static getCurrentEvent(): MegaEvent | null {
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    // Get completed events from localStorage
    const completedEvents = this.getCompletedEvents();
    
    // Find the next event that hasn't been completed
    for (const eventTemplate of this.EVENT_SEQUENCE) {
      const isCompleted = completedEvents.includes(eventTemplate.id);
      
      if (!isCompleted) {
        const event: MegaEvent = {
          ...eventTemplate,
          isActive: indonesiaTime >= eventTemplate.date,
          isCompleted: false
        };
        
        logger.info('EVENT_PROGRESSION', 'Current event determined', {
          eventId: event.id,
          eventName: event.name,
          isActive: event.isActive,
          isCompleted: event.isCompleted,
          eventDate: event.date.toISOString(),
          indonesiaTime: indonesiaTime.toISOString()
        });
        
        return event;
      }
    }
    
    // All events completed
    logger.info('EVENT_PROGRESSION', 'All events completed - no current event');
    return null;
  }

  /**
   * Mark an event as completed and advance to next
   */
  static completeEvent(eventId: string): MegaEvent | null {
    logger.info('EVENT_PROGRESSION', 'Completing event', { eventId });
    
    // Add to completed events
    const completedEvents = this.getCompletedEvents();
    if (!completedEvents.includes(eventId)) {
      completedEvents.push(eventId);
      localStorage.setItem('lovequest_completed_events', JSON.stringify(completedEvents));
      
      // Store completion timestamp
      const completionData = {
        eventId,
        completedAt: new Date().toISOString(),
        indonesiaTime: new Date(Date.now() + (7 * 60 * 60 * 1000)).toISOString()
      };
      localStorage.setItem(`event_completion_${eventId}`, JSON.stringify(completionData));
      
      logger.info('EVENT_PROGRESSION', 'Event marked as completed', {
        eventId,
        completedAt: completionData.completedAt,
        totalCompletedEvents: completedEvents.length
      });
    }
    
    // Return the next event
    const nextEvent = this.getCurrentEvent();
    
    if (nextEvent) {
      logger.info('EVENT_PROGRESSION', 'Advanced to next event', {
        nextEventId: nextEvent.id,
        nextEventName: nextEvent.name,
        isActive: nextEvent.isActive
      });
    } else {
      logger.info('EVENT_PROGRESSION', 'No more events - all completed!');
    }
    
    return nextEvent;
  }

  /**
   * Get list of completed event IDs
   */
  private static getCompletedEvents(): string[] {
    try {
      const stored = localStorage.getItem('lovequest_completed_events');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      logger.warn('EVENT_PROGRESSION', 'Failed to parse completed events', error as Error);
      return [];
    }
  }

  /**
   * Get all events with their completion status
   */
  static getAllEvents(): MegaEvent[] {
    const completedEvents = this.getCompletedEvents();
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    
    return this.EVENT_SEQUENCE.map(eventTemplate => {
      const isCompleted = completedEvents.includes(eventTemplate.id);
      const completionData = this.getEventCompletionData(eventTemplate.id);
      
      return {
        ...eventTemplate,
        isActive: !isCompleted && indonesiaTime >= eventTemplate.date,
        isCompleted,
        completedAt: completionData?.completedAt ? new Date(completionData.completedAt) : undefined
      };
    });
  }

  /**
   * Get completion data for a specific event
   */
  private static getEventCompletionData(eventId: string): { eventId: string; completedAt: string; indonesiaTime: string } | null {
    try {
      const stored = localStorage.getItem(`event_completion_${eventId}`);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Reset all event progress (for testing)
   */
  static resetAllEvents(): void {
    localStorage.removeItem('lovequest_completed_events');
    
    // Remove individual completion data
    this.EVENT_SEQUENCE.forEach(event => {
      localStorage.removeItem(`event_completion_${event.id}`);
    });
    
    logger.warn('EVENT_PROGRESSION', 'All event progress reset');
  }

  /**
   * Get time until next event
   */
  static getTimeUntilNextEvent(): { days: number; hours: number; minutes: number; seconds: number } | null {
    const currentEvent = this.getCurrentEvent();
    
    if (!currentEvent || currentEvent.isActive) {
      return null;
    }
    
    const now = new Date();
    const indonesiaTime = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    const timeDiff = currentEvent.date.getTime() - indonesiaTime.getTime();
    
    if (timeDiff <= 0) {
      return null;
    }
    
    return {
      days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeDiff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((timeDiff / 1000 / 60) % 60),
      seconds: Math.floor((timeDiff / 1000) % 60)
    };
  }

  /**
   * Check if an event can be completed (is active and not already completed)
   */
  static canCompleteEvent(eventId: string): boolean {
    const currentEvent = this.getCurrentEvent();
    return currentEvent?.id === eventId && currentEvent.isActive && !currentEvent.isCompleted;
  }
}