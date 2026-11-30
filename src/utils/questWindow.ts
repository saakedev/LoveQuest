// Saved quest timestamps encode Jakarta wall time as UTC. Keep their original format.
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function questWindow(type: 'daily' | 'weekly', now: Date) {
  const wallTime = now.getTime() + 7 * HOUR;
  const today = Math.floor(wallTime / DAY) * DAY;
  const dayOfWeek = new Date(wallTime).getUTCDay();
  const periodStart = type === 'daily' ? today : today - ((dayOfWeek + 6) % 7) * DAY;
  const opens = periodStart + 6 * HOUR;
  const closes = periodStart + (type === 'daily' ? 22 * HOUR : DAY);
  const nextOpening = opens + (type === 'daily' ? DAY : 7 * DAY);
  return { wallTime, periodStart, opens, closes, nextOpening };
}
