import assert from 'node:assert/strict';
import test from 'node:test';
import { questWindow } from '../src/utils/questWindow.ts';

test('daily opening and closing use the Jakarta calendar', () => {
  for (const [instant, available] of [
    ['2026-11-29T22:59:59Z', false], ['2026-11-29T23:00:00Z', true],
    ['2026-11-30T14:59:59Z', true], ['2026-11-30T15:00:00Z', false],
  ]) {
    const w = questWindow('daily', new Date(instant));
    assert.equal(w.wallTime >= w.opens && w.wallTime < w.closes, available);
  }
});

test('weekly exhaustion on Monday and Sunday both lead to next Monday at six', () => {
  for (const [instant, hours] of [
    ['2026-11-30T01:00:00Z', 166], ['2026-12-06T22:00:00Z', 1],
    ['2026-12-06T16:00:00Z', 7],
  ]) {
    const w = questWindow('weekly', new Date(instant));
    const next = w.wallTime < w.opens ? w.opens : w.nextOpening;
    assert.equal((next - w.wallTime) / 3_600_000, hours);
  }
});
