import assert from 'node:assert/strict';
import test from 'node:test';
import {
  nextTypewriterStep, TYPE_DELAY_MS, PAUSE_DELAY_MS, DELETE_DELAY_MS,
} from '../src/utils/typewriter.ts';

const words = ['baby', 'princess', 'angel'];

test('typing adds the next letter after the typing delay', () => {
  const { next, delay } = nextTypewriterStep({ text: 'ba', phase: 'typing', index: 0 }, words);
  assert.deepEqual(next, { text: 'bab', phase: 'typing', index: 0 });
  assert.equal(delay, TYPE_DELAY_MS);
});

test('typing from empty starts the word', () => {
  const { next } = nextTypewriterStep({ text: '', phase: 'typing', index: 1 }, words);
  assert.equal(next.text, 'p');
});

test('a finished word moves to pausing', () => {
  const { next } = nextTypewriterStep({ text: 'baby', phase: 'typing', index: 0 }, words);
  assert.deepEqual(next, { text: 'baby', phase: 'pausing', index: 0 });
});

test('pausing moves to deleting after the pause', () => {
  const { next, delay } = nextTypewriterStep({ text: 'baby', phase: 'pausing', index: 0 }, words);
  assert.deepEqual(next, { text: 'baby', phase: 'deleting', index: 0 });
  assert.equal(delay, PAUSE_DELAY_MS);
});

test('deleting removes one letter after the delete delay', () => {
  const { next, delay } = nextTypewriterStep({ text: 'baby', phase: 'deleting', index: 0 }, words);
  assert.deepEqual(next, { text: 'bab', phase: 'deleting', index: 0 });
  assert.equal(delay, DELETE_DELAY_MS);
});

test('deleting to empty moves to typing the next word', () => {
  const { next } = nextTypewriterStep({ text: '', phase: 'deleting', index: 0 }, words);
  assert.deepEqual(next, { text: '', phase: 'typing', index: 1 });
});

test('the last word wraps around to the first', () => {
  const { next } = nextTypewriterStep({ text: '', phase: 'deleting', index: 2 }, words);
  assert.deepEqual(next, { text: '', phase: 'typing', index: 0 });
});

test('a full cycle walks through every word in order and loops', () => {
  let state = { text: '', phase: 'typing', index: 0 };
  const shown = [];
  for (let i = 0; i < 200 && shown.length < 4; i++) {
    const { next } = nextTypewriterStep(state, words);
    if (next.phase === 'pausing') shown.push(next.text);
    state = next;
  }
  assert.deepEqual(shown, ['baby', 'princess', 'angel', 'baby']);
});
