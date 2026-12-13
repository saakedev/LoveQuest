import assert from 'node:assert/strict';
import test from 'node:test';
import { fitWithin } from '../src/utils/imageSize.ts';

test('shrinks the long edge to the limit and keeps the aspect ratio', () => {
  assert.deepEqual(fitWithin(4000, 3000, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithin(3000, 4000, 1600), { width: 1200, height: 1600 });
});

test('never enlarges a small photo', () => {
  assert.deepEqual(fitWithin(800, 600, 1600), { width: 800, height: 600 });
});
