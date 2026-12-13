// Saved quest timestamps encode Jakarta wall time as UTC. Keep their original format.
// This file stays free of browser globals and '@/' imports so node:test can load it.
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export type QuestType = 'daily' | 'weekly';

/**
 * Daily: open 6 AM to 10 PM Jakarta time, every day.
 * Weekly: opens Monday 6 AM Jakarta time and stays open until the next Monday 6 AM.
 * All values are Jakarta wall time expressed as UTC milliseconds.
 */
export function questWindow(type: QuestType, now: Date) {
  const wallTime = now.getTime() + 7 * HOUR;
  const today = Math.floor(wallTime / DAY) * DAY;
  if (type === 'daily') {
    const opens = today + 6 * HOUR;
    return { wallTime, periodStart: today, opens, closes: today + 22 * HOUR, nextOpening: opens + DAY };
  }
  const dayOfWeek = new Date(wallTime).getUTCDay();
  let opens = today - ((dayOfWeek + 6) % 7) * DAY + 6 * HOUR; // this week's Monday, 6 AM
  if (wallTime < opens) opens -= 7 * DAY; // Monday before 6 AM still belongs to last week
  const closes = opens + 7 * DAY;
  return { wallTime, periodStart: opens, opens, closes, nextOpening: closes };
}

export interface QuestTimingData {
  lastGenerated: string;
  regenerationCount: number;
  maxRegenerations: number;
  questType: QuestType;
}

export interface QuestAvailability {
  canGenerate: boolean;
  timeUntilNext: { days: number; hours: number; minutes: number; seconds: number };
  regenerationsUsed: number;
  maxRegenerations: number;
  errorMessage?: string;
}

/** Draws used in the current period: a draw from an earlier day or week no longer counts. */
export function drawsUsed(type: QuestType, now: Date, timing: QuestTimingData): number {
  const window = questWindow(type, now);
  const last = Date.parse(timing.lastGenerated);
  return last >= window.periodStart && last <= window.wallTime ? timing.regenerationCount : 0;
}

/** Whether a quest may be drawn now, and how long until the next opening if not. */
export function questAvailability(type: QuestType, now: Date, timing: QuestTimingData): QuestAvailability {
  const window = questWindow(type, now);
  const used = drawsUsed(type, now, timing);
  const inWindow = window.wallTime >= window.opens && window.wallTime < window.closes;
  const canGenerate = inWindow && used < timing.maxRegenerations;
  const next = window.wallTime < window.opens ? window.opens : window.nextOpening;
  const timeDiff = canGenerate ? 0 : Math.max(0, next - window.wallTime);

  let errorMessage: string | undefined;
  if (!canGenerate) {
    if (inWindow) {
      errorMessage = type === 'daily'
        ? `You've used all ${timing.maxRegenerations} daily quest draws. A fresh one opens tomorrow at 6 AM!`
        : `You've used all ${timing.maxRegenerations} weekly quest draws. A fresh one opens next Monday at 6 AM!`;
    } else {
      errorMessage = type === 'daily'
        ? 'Daily quests are open from 6 AM until 10 PM Indonesia time'
        : 'Weekly quests open every Monday at 6 AM Indonesia time and stay open all week';
    }
  }

  return {
    canGenerate,
    timeUntilNext: {
      days: Math.floor(timeDiff / DAY),
      hours: Math.floor((timeDiff / HOUR) % 24),
      minutes: Math.floor((timeDiff / 60_000) % 60),
      seconds: Math.floor((timeDiff / 1000) % 60),
    },
    regenerationsUsed: used,
    maxRegenerations: timing.maxRegenerations,
    errorMessage,
  };
}
