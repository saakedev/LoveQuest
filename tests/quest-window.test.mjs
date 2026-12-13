import assert from 'node:assert/strict';
import test from 'node:test';
import { questAvailability, questWindow } from '../src/utils/questWindow.ts';

const HOUR = 3_600_000;
const isOpen = (w) => w.wallTime >= w.opens && w.wallTime < w.closes;
const hoursToNext = (w) => ((w.wallTime < w.opens ? w.opens : w.nextOpening) - w.wallTime) / HOUR;
const seconds = (t) => ((t.days * 24 + t.hours) * 60 + t.minutes) * 60 + t.seconds;
// Saved timestamps are Jakarta wall time written as UTC, as recordQuestGeneration stores them.
const timing = (type, lastGenerated, regenerationCount) =>
  ({ lastGenerated, regenerationCount, maxRegenerations: 3, questType: type });

test('daily opening and closing use the Jakarta calendar', () => {
  for (const [instant, available] of [
    ['2026-11-29T22:59:59Z', false], ['2026-11-29T23:00:00Z', true],
    ['2026-11-30T14:59:59Z', true], ['2026-11-30T15:00:00Z', false],
  ]) {
    assert.equal(isOpen(questWindow('daily', new Date(instant))), available, instant);
  }
});

test('daily is open at 20:00 Jakarta and closed at 22:00 Jakarta', () => {
  assert.equal(isOpen(questWindow('daily', new Date('2026-12-13T13:00:00Z'))), true);
  const closed = questWindow('daily', new Date('2026-12-13T15:00:00Z'));
  assert.equal(isOpen(closed), false);
  assert.equal(hoursToNext(closed), 8); // tomorrow at 6 AM
});

test('weekly exhaustion on Monday and Sunday both lead to next Monday at six', () => {
  for (const [instant, hours] of [
    ['2026-11-30T01:00:00Z', 166], ['2026-12-06T22:00:00Z', 1],
    ['2026-12-06T16:00:00Z', 7],
  ]) {
    assert.equal(hoursToNext(questWindow('weekly', new Date(instant))), hours, instant);
  }
});

test('weekly opens Monday 6 AM Jakarta and stays open until the next Monday 6 AM', () => {
  for (const [instant, available] of [
    ['2026-11-29T22:59:59Z', true],  // Monday 05:59 still in last week's window
    ['2026-11-29T23:00:00Z', true],  // Monday 06:00, fresh window
    ['2026-12-02T13:00:00Z', true],  // Wednesday 20:00
    ['2026-12-06T16:59:59Z', true],  // Sunday 23:59
  ]) {
    assert.equal(isOpen(questWindow('weekly', new Date(instant))), available, instant);
  }
});

test('weekly window on a Wednesday points to the following Monday at 6 AM', () => {
  const w = questWindow('weekly', new Date('2026-12-02T13:00:00Z')); // Wed 2 Dec, 20:00 Jakarta
  assert.equal(new Date(w.opens).toISOString(), '2026-11-30T06:00:00.000Z');
  assert.equal(new Date(w.nextOpening).toISOString(), '2026-12-07T06:00:00.000Z');
  assert.equal(new Date(w.closes).toISOString(), '2026-12-07T06:00:00.000Z');
});

test('daily at 20:00 Jakarta with draws left can generate', () => {
  const now = new Date('2026-12-13T13:00:00Z');
  for (const saved of [timing('daily', '', 0), timing('daily', '2026-12-13T09:00:00.000Z', 1)]) {
    const a = questAvailability('daily', now, saved);
    assert.equal(a.canGenerate, true);
    assert.equal(a.errorMessage, undefined);
    assert.equal(a.maxRegenerations - a.regenerationsUsed, 3 - saved.regenerationCount);
  }
});

test('draws from yesterday do not count today', () => {
  const a = questAvailability('daily', new Date('2026-12-13T13:00:00Z'), timing('daily', '2026-12-12T21:00:00.000Z', 3));
  assert.equal(a.canGenerate, true);
  assert.equal(a.regenerationsUsed, 0);
});

test('three daily draws used blocks until tomorrow 6 AM with a running countdown', () => {
  const a = questAvailability('daily', new Date('2026-12-13T13:00:00Z'), timing('daily', '2026-12-13T19:30:00.000Z', 3));
  assert.equal(a.canGenerate, false);
  assert.equal(a.regenerationsUsed, 3);
  assert.equal(seconds(a.timeUntilNext), 10 * 3600); // 20:00 -> 06:00
  assert.match(a.errorMessage, /used all 3 daily/);
});

test('outside the daily window is blocked with a positive countdown', () => {
  const late = questAvailability('daily', new Date('2026-12-13T15:30:00Z'), timing('daily', '', 0)); // 22:30
  assert.equal(late.canGenerate, false);
  assert.equal(seconds(late.timeUntilNext), 7.5 * 3600);
  const early = questAvailability('daily', new Date('2026-12-13T21:00:00Z'), timing('daily', '', 0)); // 04:00
  assert.equal(early.canGenerate, false);
  assert.equal(seconds(early.timeUntilNext), 2 * 3600);
  assert.match(early.errorMessage, /6 AM until 10 PM/);
});

test('weekly on a Wednesday can generate, and three draws block until next Monday 6 AM', () => {
  const now = new Date('2026-12-02T13:00:00Z'); // Wed 20:00 Jakarta
  assert.equal(questAvailability('weekly', now, timing('weekly', '', 0)).canGenerate, true);
  // A draw from the previous week does not count.
  assert.equal(questAvailability('weekly', now, timing('weekly', '2026-11-29T10:00:00.000Z', 3)).canGenerate, true);
  const spent = questAvailability('weekly', now, timing('weekly', '2026-11-30T08:00:00.000Z', 3));
  assert.equal(spent.canGenerate, false);
  assert.equal(seconds(spent.timeUntilNext), (4 * 24 + 10) * 3600); // to Mon 7 Dec 06:00
  assert.match(spent.errorMessage, /next Monday at 6 AM/);
});
