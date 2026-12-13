// Pure date logic for the yearly special days. No @/ imports and no browser
// globals, so node:test can import this file directly.
//
// Every special day recurs each year on the same Jakarta (UTC+7) calendar day.
// An occurrence opens at 00:00 Jakarta on its day and stays playable through
// the end of the 7th day after it, unless that year's occurrence was completed.

export type SpecialDayKind = 'birthday' | 'anniversary' | 'christmas' | 'new-year';

export interface SpecialDayTemplate {
  kind: SpecialDayKind;
  /** Calendar month, 1-12. */
  month: number;
  day: number;
}

export interface Occurrence {
  kind: SpecialDayKind;
  year: number;
  /** Year-qualified id, e.g. 'birthday-2027'. */
  id: string;
  /** 00:00 Jakarta on the day itself. */
  start: Date;
  /** Exclusive end: 00:00 Jakarta on the 8th day after the start. */
  end: Date;
}

export const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** The day itself plus the following seven days. */
export const ACTIVE_DAYS = 8;

export const RELATIONSHIP_START_YEAR = 2023;
/** Our first Christmas together was 2025. */
export const FIRST_CHRISTMAS_YEAR = 2025;

export const SPECIAL_DAYS: SpecialDayTemplate[] = [
  { kind: 'birthday', month: 8, day: 12 },
  { kind: 'anniversary', month: 10, day: 16 },
  { kind: 'christmas', month: 12, day: 25 },
  { kind: 'new-year', month: 1, day: 1 },
];

/** The instant 00:00 Jakarta on the given calendar day. */
export function jakartaMidnight(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day) - JAKARTA_OFFSET_MS);
}

/** The Jakarta calendar date of an instant. */
export function jakartaDate(now: Date): { year: number; month: number; day: number } {
  const shifted = new Date(now.getTime() + JAKARTA_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

export function templateFor(kind: SpecialDayKind): SpecialDayTemplate {
  const template = SPECIAL_DAYS.find((t) => t.kind === kind);
  if (!template) throw new Error(`Unknown special day: ${kind}`);
  return template;
}

export function occurrenceOf(template: SpecialDayTemplate, year: number): Occurrence {
  const start = jakartaMidnight(year, template.month, template.day);
  return {
    kind: template.kind,
    year,
    id: `${template.kind}-${year}`,
    start,
    end: new Date(start.getTime() + ACTIVE_DAYS * DAY_MS),
  };
}

function candidates(now: Date, templates: SpecialDayTemplate[]): Occurrence[] {
  const { year } = jakartaDate(now);
  const all: Occurrence[] = [];
  for (const template of templates) {
    for (const y of [year - 1, year, year + 1]) all.push(occurrenceOf(template, y));
  }
  return all;
}

/**
 * Occurrences open at `now` and not completed, the one closing soonest first.
 */
export function activeOccurrences(
  now: Date,
  completedIds: Iterable<string> = [],
  templates: SpecialDayTemplate[] = SPECIAL_DAYS,
): Occurrence[] {
  const done = new Set(completedIds);
  const t = now.getTime();
  return candidates(now, templates)
    .filter((o) => o.start.getTime() <= t && t < o.end.getTime() && !done.has(o.id))
    .sort((a, b) => a.end.getTime() - b.end.getTime());
}

/** The soonest occurrence that starts after `now`. */
export function nextOccurrence(
  now: Date,
  templates: SpecialDayTemplate[] = SPECIAL_DAYS,
): Occurrence {
  const t = now.getTime();
  return candidates(now, templates)
    .filter((o) => o.start.getTime() > t)
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0];
}

/**
 * The active occurrence if there is one, else the next upcoming one.
 */
export function currentSpecialDay(
  now: Date,
  completedIds: Iterable<string> = [],
  templates: SpecialDayTemplate[] = SPECIAL_DAYS,
): { occurrence: Occurrence; isActive: boolean } {
  const active = activeOccurrences(now, completedIds, templates)[0];
  if (active) return { occurrence: active, isActive: true };
  return { occurrence: nextOccurrence(now, templates), isActive: false };
}

/** Oct 16 2026 is our 3rd anniversary, 2027 the 4th. */
export function anniversaryNumber(year: number): number {
  return year - RELATIONSHIP_START_YEAR;
}

/**
 * The anniversary to show on the home countdown: today's if it is Oct 16 in
 * Jakarta, otherwise the next one.
 */
export function upcomingAnniversary(now: Date): {
  year: number;
  number: number;
  start: Date;
  isToday: boolean;
} {
  const template = templateFor('anniversary');
  const today = jakartaDate(now);
  if (today.month === template.month && today.day === template.day) {
    const start = jakartaMidnight(today.year, template.month, template.day);
    return { year: today.year, number: anniversaryNumber(today.year), start, isToday: true };
  }
  const next = nextOccurrence(now, [template]);
  return { year: next.year, number: anniversaryNumber(next.year), start: next.start, isToday: false };
}

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
  'nineteen', 'twenty',
];
const ORDINAL_WORDS = [
  'zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth',
  'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth',
  'seventeenth', 'eighteenth', 'nineteenth', 'twentieth',
];

/** 'three' for 3; digits past twenty. */
export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** 'third' for 3; '21st'-style past twenty. */
export function ordinalWord(n: number): string {
  if (ORDINAL_WORDS[n]) return ORDINAL_WORDS[n];
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

export function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
