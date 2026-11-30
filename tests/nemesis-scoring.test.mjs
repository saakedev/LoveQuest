import assert from 'node:assert/strict';
import test from 'node:test';
import { nemesisScoring } from '../src/utils/nemesisScoring.ts';

function observation(category, criterion, outcome, reference, finding, critical = false) {
  return { category, criterion, outcome, reference, finding, critical };
}

const stable = observation('Routing', 'Direct entry', 'pass', 'test:entry', 'Direct entry opened');
const broken = observation('Routing', 'History', 'fail', 'test:back', 'Back navigation lost state', true);
const exportOk = observation('Export', 'JSON', 'pass', 'test:json', 'JSON parsed');

test('legacy calls keep their entry points and leave unsupported scores unscored', () => {
  assert.equal(nemesisScoring.selfEvaluate('Preset label', ['BIRTHDAY_EVENT']), null);
  assert.equal(nemesisScoring.selfEvaluate('Empty categories', []), null);
  const review = nemesisScoring.nemesisReview('Claim without evidence', 98);
  assert.equal(review.coderScore, 98);
  assert.equal(review.nemesisScore, null);
  assert.deepEqual(review.categories, []);
  assert.deepEqual(review.criticalIssues, []);
  assert.match(review.finalVerdict, /unscored/i);
});

test('scores distinct evidenced criteria independently of the coder claim and wording', () => {
  const evidence = [stable, broken, exportOk, { ...stable }];
  assert.equal(nemesisScoring.selfEvaluate('Any description', ['Routing'], evidence), 50);
  assert.equal(nemesisScoring.selfEvaluate('Any description', ['Unknown'], evidence), null);

  const review = nemesisScoring.nemesisReview('Everything works', 100, evidence);
  assert.equal(review.nemesisScore, 67);
  assert.match(review.finalVerdict, /2 passed, 1 failed/);
  assert.deepEqual(review.categories.map(({ category, earnedPoints, maxPoints }) =>
    [category, earnedPoints, maxPoints]), [['Routing', 1, 2], ['Export', 1, 1]]);
  const [routing] = review.categories;
  assert.match(routing.strengths.join(' '), /Direct entry opened.*test:entry/);
  assert.match(routing.issues.join(' '), /Back navigation lost state.*test:back/);
  assert.deepEqual(review.criticalIssues, [`Routing — ${routing.issues[0]}`]);

  const opposite = nemesisScoring.nemesisReview('Nothing works', 0, [stable, exportOk]);
  assert.equal(opposite.nemesisScore, 100);
  assert.deepEqual(opposite.criticalIssues, []);

  const failed = nemesisScoring.nemesisReview('All checks failed', 100, [broken]);
  assert.equal(failed.nemesisScore, 0);
});

test('retains conflicting observations without counting a pass or alleging a critical failure', () => {
  const contrary = observation('Routing', 'History', 'pass', 'rerun:back', 'Back navigation restored state');
  const review = nemesisScoring.nemesisReview('Mixed runs', 100, [broken, contrary, stable]);
  assert.equal(review.nemesisScore, 100, 'one resolved criterion passed');
  assert.match(review.finalVerdict, /1 passed, 0 failed, 1 unresolved/);
  assert.deepEqual(review.criticalIssues, []);
  assert.match(review.categories[0].issues.join(' '), /test:back.*rerun:back/);

  for (const evidence of [[broken, contrary], [contrary, broken]]) {
    assert.equal(nemesisScoring.selfEvaluate('Mixed runs', ['Routing'], evidence), null);
    const unresolved = nemesisScoring.nemesisReview('Mixed runs', null, evidence);
    assert.equal(unresolved.nemesisScore, null);
    assert.equal(unresolved.categories[0].maxPoints, 0);
    assert.match(unresolved.finalVerdict, /1 unresolved/);
  }
});

test('ignores incomplete or malformed observations and invalid claimed scores', () => {
  const review = nemesisScoring.nemesisReview('Undocumented results', Infinity, [
    null,
    { ...stable, reference: ' ' },
    { ...stable, finding: '' },
    { ...stable, outcome: 'unknown' },
    { ...stable, criterion: ' ' },
  ]);
  assert.equal(review.coderScore, null);
  assert.equal(review.nemesisScore, null);
  assert.deepEqual(review.categories, []);
});

test('retains the explicit report and localStorage JSON contract', t => {
  const messages = [];
  t.mock.method(console, 'log', (...args) => messages.push(args.join(' ')));
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const saved = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { setItem: (key, value) => saved.set(key, value) },
  });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });

  nemesisScoring.selfEvaluate('No telemetry', [], []);
  const unscored = nemesisScoring.nemesisReview('No evidence', 71);
  assert.deepEqual(messages, []);
  assert.equal(saved.size, 0);
  nemesisScoring.generateReport();
  assert.deepEqual(JSON.parse(saved.get('nemesis-review')), unscored);
  assert.match(messages.join('\n'), /UNSCORED/i);
  assert.doesNotMatch(messages.join('\n'), /NaN|23\/100|NEXT ACTIONS REQUIRED/i);

  const scored = nemesisScoring.nemesisReview('Observed finding', null, [broken]);
  nemesisScoring.generateReport();
  assert.deepEqual(JSON.parse(saved.get('nemesis-review')), scored);
  assert.match(messages.join('\n'), /Back navigation lost state.*test:back/);

  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage blocked'); } });
  assert.doesNotThrow(() => nemesisScoring.generateReport());
});
