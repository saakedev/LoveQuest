import assert from 'node:assert/strict';
import test from 'node:test';
import { gardenPlots, gardenStats } from '../src/utils/garden.ts';

const bloom = (id, kind, completedAt) => ({ questId: id, title: id, kind, completedAt, coins: 10 });

test('an empty garden still shows three rows of empty plots', () => {
  const plots = gardenPlots([]);
  assert.equal(plots.length, 12);
  assert.ok(plots.every((p) => p === null));
});

test('flowers are planted oldest first and the bed grows a row when full', () => {
  const blooms = Array.from({ length: 12 }, (_, i) =>
    bloom(`q${i}`, 'daily', `2026-01-${String(12 - i).padStart(2, '0')}T00:00:00Z`)
  );
  const plots = gardenPlots(blooms);
  assert.equal(plots.length, 16);
  assert.equal(plots[0].questId, 'q11');
  assert.equal(plots[12], null);
});

test('stats count kinds and the last seven days', () => {
  const now = new Date('2026-12-13T12:00:00Z');
  const stats = gardenStats(
    [bloom('a', 'daily', '2026-12-12T00:00:00Z'), bloom('b', 'weekly', '2026-11-01T00:00:00Z'), bloom('c', 'event', '2026-12-10T00:00:00Z')],
    now
  );
  assert.deepEqual(stats, { total: 3, daily: 1, weekly: 1, event: 1, thisWeek: 2 });
});
