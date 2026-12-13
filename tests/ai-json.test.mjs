import assert from 'node:assert/strict';
import test from 'node:test';
import aiJson from '../functions/aiJson.js';

const { geminiModelName, DEFAULT_GEMINI_MODEL, parseJsonObject, validateAnalysis, validateQuest } = aiJson;

test('model name comes from GEMINI_MODEL with a current default', () => {
  assert.equal(geminiModelName({}), DEFAULT_GEMINI_MODEL);
  assert.equal(geminiModelName({ GEMINI_MODEL: '  ' }), DEFAULT_GEMINI_MODEL);
  assert.equal(geminiModelName({ GEMINI_MODEL: 'gemini-x' }), 'gemini-x');
  assert.doesNotMatch(DEFAULT_GEMINI_MODEL, /1\.5|2\.0/);
});

test('JSON is pulled out of code fences and prose', () => {
  assert.deepEqual(parseJsonObject('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseJsonObject('Here you go: {"a":{"b":2}} thanks'), { a: { b: 2 } });
  assert.throws(() => parseJsonObject(''), /Empty/);
  assert.throws(() => parseJsonObject('no json here'), /No JSON/);
  assert.throws(() => parseJsonObject('{"a": '), /No JSON|JSON/);
});

test('analysis is validated and clamped, never invented', () => {
  const a = validateAnalysis({
    correctness_score: 12, emotional_depth: '8', effort_score: 6,
    feedback: ' lovely ', coins_awarded: 500, is_valid: true,
  });
  assert.equal(a.correctness_score, 10);
  assert.equal(a.emotional_depth, 8);
  assert.equal(a.overall_score, 8);
  assert.equal(a.coins_awarded, 100);
  assert.equal(a.feedback, 'lovely');
  assert.throws(() => validateAnalysis({ emotional_depth: 8, effort_score: 6, feedback: 'x', coins_awarded: 50 }),
    /correctness_score/);
  assert.throws(() => validateAnalysis({ correctness_score: 7, emotional_depth: 8, effort_score: 6, coins_awarded: 50 }),
    /feedback/);
});

test('quest JSON needs a title, description and question', () => {
  const q = validateQuest({ title: 'T', description: 'D', question: 'Q?', hints: ['a', 3, ' b '], baseCoins: 5 });
  assert.deepEqual(q.hints, ['a', 'b']);
  assert.equal(q.baseCoins, 30);
  assert.equal(q.personalityMatch, null);
  assert.throws(() => validateQuest({ title: 'T', description: 'D' }), /question/);
});
