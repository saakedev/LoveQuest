import { logger } from './logger';
import {
  SPECIAL_DAYS,
  FIRST_CHRISTMAS_YEAR,
  activeOccurrences,
  anniversaryNumber,
  capitalize,
  currentSpecialDay,
  numberWord,
  occurrenceOf,
  ordinalWord,
  type Occurrence,
  type SpecialDayKind,
} from './specialDays';

export type { SpecialDayKind } from './specialDays';

export interface MegaEvent {
  /** Year-qualified occurrence id, e.g. 'birthday-2027'. */
  id: string;
  kind: SpecialDayKind;
  year: number;
  name: string;
  description: string;
  /** 00:00 Jakarta on the day itself. */
  date: Date;
  /** When the week to play it closes (exclusive). */
  endsAt: Date;
  isActive: boolean;
  isCompleted: boolean;
  questTitle: string;
  questDescription: string;
  coinReward: number;
  icon: string;
  completedAt?: Date;
}

type EventCopy = Pick<MegaEvent, 'name' | 'description' | 'questTitle' | 'questDescription' | 'coinReward' | 'icon'>;

function copyFor(kind: SpecialDayKind, year: number): EventCopy {
  switch (kind) {
    case 'birthday':
      return {
        name: "Kat's Birthday Celebration",
        description: 'The most special day of the year - celebrating the amazing princess!',
        questTitle: '🎂 Birthday Princess Mega Quest',
        questDescription: 'A special birthday quest designed just for you, with double coin rewards and exclusive content!',
        coinReward: 50,
        icon: '🎂',
      };
    case 'anniversary': {
      const word = numberWord(anniversaryNumber(year));
      return {
        name: `${capitalize(word)} Year Anniversary`,
        description: `Celebrating ${word} incredible years of love, growth, and beautiful memories together!`,
        questTitle: `💕 ${capitalize(word)} Year Love Anniversary Quest`,
        questDescription: "A romantic quest celebrating our journey together and the love we've built!",
        coinReward: 50,
        icon: '💕',
      };
    }
    case 'christmas':
      return {
        name: 'Christmas Together',
        description: `Our ${ordinalWord(year - FIRST_CHRISTMAS_YEAR + 1)} Christmas celebration - creating magical holiday memories!`,
        questTitle: '🎄 Christmas Magic Quest',
        questDescription: 'A festive quest filled with holiday spirit and romantic surprises!',
        coinReward: 50,
        icon: '🎄',
      };
    case 'new-year':
      return {
        name: 'New Year New Adventures',
        description: `Starting ${year} together with hopes, dreams, and endless possibilities!`,
        questTitle: '✨ New Year Dreams Quest',
        questDescription: 'A quest about our hopes and dreams for the year ahead together!',
        coinReward: 50,
        icon: '✨',
      };
  }
}

export class EventProgressionManager {
  private static toEvent(occurrence: Occurrence, isActive: boolean, completed: string[]): MegaEvent {
    const isCompleted = completed.includes(occurrence.id);
    const completionData = isCompleted ? this.getEventCompletionData(occurrence.id) : null;
    return {
      id: occurrence.id,
      kind: occurrence.kind,
      year: occurrence.year,
      date: occurrence.start,
      endsAt: occurrence.end,
      isActive: isActive && !isCompleted,
      isCompleted,
      completedAt: completionData?.completedAt ? new Date(completionData.completedAt) : undefined,
      ...copyFor(occurrence.kind, occurrence.year),
    };
  }

  /**
   * The event being played now (open and not completed), or else the next
   * upcoming one.
   */
  static getCurrentEvent(now: Date = new Date()): MegaEvent | null {
    const completed = this.getCompletedEvents();
    const { occurrence, isActive } = currentSpecialDay(now, completed);
    if (!occurrence) return null;
    const event = this.toEvent(occurrence, isActive, completed);

    logger.info('EVENT_PROGRESSION', 'Current event determined', {
      eventId: event.id,
      eventName: event.name,
      isActive: event.isActive,
      eventDate: event.date.toISOString(),
      endsAt: event.endsAt.toISOString(),
      now: now.toISOString(),
    });

    return event;
  }

  /**
   * Mark an event occurrence as completed and return the new current event.
   */
  static completeEvent(eventId: string): MegaEvent | null {
    logger.info('EVENT_PROGRESSION', 'Completing event', { eventId });

    const completedEvents = this.getCompletedEvents();
    if (!completedEvents.includes(eventId)) {
      completedEvents.push(eventId);
      localStorage.setItem('lovequest_completed_events', JSON.stringify(completedEvents));

      const completionData = {
        eventId,
        completedAt: new Date().toISOString(),
        indonesiaTime: new Date(Date.now() + (7 * 60 * 60 * 1000)).toISOString(),
      };
      localStorage.setItem(`event_completion_${eventId}`, JSON.stringify(completionData));

      logger.info('EVENT_PROGRESSION', 'Event marked as completed', {
        eventId,
        completedAt: completionData.completedAt,
        totalCompletedEvents: completedEvents.length,
      });
    }

    return this.getCurrentEvent();
  }

  /**
   * Complete whichever occurrence of this kind is open right now, if any.
   * Returns the completed occurrence id.
   */
  static completeActiveEvent(kind: SpecialDayKind, now: Date = new Date()): string | null {
    const open = activeOccurrences(now, this.getCompletedEvents()).find((o) => o.kind === kind);
    if (!open) return null;
    this.completeEvent(open.id);
    return open.id;
  }

  private static getCompletedEvents(): string[] {
    try {
      const stored = localStorage.getItem('lovequest_completed_events');
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      logger.warn('EVENT_PROGRESSION', 'Failed to parse completed events', error as Error);
      return [];
    }
  }

  /**
   * This Jakarta year's occurrence of every special day, with its status.
   */
  static getAllEvents(now: Date = new Date()): MegaEvent[] {
    const completed = this.getCompletedEvents();
    const open = new Set(activeOccurrences(now, completed).map((o) => o.id));
    const year = new Date(now.getTime() + 7 * 60 * 60 * 1000).getUTCFullYear();
    return SPECIAL_DAYS
      .map((template) => occurrenceOf(template, year))
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .map((occurrence) => this.toEvent(occurrence, open.has(occurrence.id), completed));
  }

  private static getEventCompletionData(eventId: string): { eventId: string; completedAt: string; indonesiaTime: string } | null {
    try {
      const stored = localStorage.getItem(`event_completion_${eventId}`);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  /**
   * Reset all event progress (for testing)
   */
  static resetAllEvents(): void {
    for (const eventId of this.getCompletedEvents()) {
      localStorage.removeItem(`event_completion_${eventId}`);
    }
    localStorage.removeItem('lovequest_completed_events');
    logger.warn('EVENT_PROGRESSION', 'All event progress reset');
  }

  /**
   * Time until the next event opens, or null while one is active.
   */
  static getTimeUntilNextEvent(now: Date = new Date()): { days: number; hours: number; minutes: number; seconds: number } | null {
    const currentEvent = this.getCurrentEvent(now);
    if (!currentEvent || currentEvent.isActive) return null;

    const timeDiff = currentEvent.date.getTime() - now.getTime();
    if (timeDiff <= 0) return null;

    return {
      days: Math.floor(timeDiff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeDiff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((timeDiff / 1000 / 60) % 60),
      seconds: Math.floor((timeDiff / 1000) % 60),
    };
  }

  /**
   * Check if an event can be completed (is active and not already completed)
   */
  static canCompleteEvent(eventId: string, now: Date = new Date()): boolean {
    return activeOccurrences(now, this.getCompletedEvents()).some((o) => o.id === eventId);
  }
}
