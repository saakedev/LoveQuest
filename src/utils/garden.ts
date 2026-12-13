export interface Bloom {
  questId: string;
  title: string;
  kind: 'daily' | 'weekly' | 'event';
  completedAt: string;
  coins: number;
}

/**
 * Lays completed quests out as garden plots, oldest first, padded with empty
 * plots so the bed always shows room to grow (a full extra row once it fills).
 */
export function gardenPlots<T extends Bloom>(blooms: T[], columns = 4, minRows = 3): (T | null)[] {
  const ordered = [...blooms].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
  const rows = Math.max(minRows, Math.ceil((ordered.length + 1) / columns));
  return Array.from({ length: rows * columns }, (_, i) => ordered[i] ?? null);
}

/** Counts per quest kind plus how many bloomed in the last seven days. */
export function gardenStats(blooms: Bloom[], now = new Date()) {
  const weekAgo = now.getTime() - 7 * 24 * 3600 * 1000;
  return {
    total: blooms.length,
    daily: blooms.filter((b) => b.kind === 'daily').length,
    weekly: blooms.filter((b) => b.kind === 'weekly').length,
    event: blooms.filter((b) => b.kind === 'event').length,
    thisWeek: blooms.filter((b) => Date.parse(b.completedAt) >= weekAgo).length,
  };
}
