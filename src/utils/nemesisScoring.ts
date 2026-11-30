/**
 * Caller-supplied observation for one criterion. The reference identifies the
 * supporting test, artifact, or inspection. Each resolved criterion is worth
 * one point, regardless of how many observations it has.
 */
export interface ReviewEvidence {
  readonly category: string;
  readonly criterion: string;
  readonly outcome: 'pass' | 'fail';
  readonly reference: string;
  readonly finding: string;
  readonly critical?: boolean;
}

interface ScoreCard {
  category: string;
  maxPoints: number;
  earnedPoints: number;
  issues: string[];
  strengths: string[];
}

interface NemesisReview {
  coderScore: number | null;
  nemesisScore: number | null;
  categories: ScoreCard[];
  finalVerdict: string;
  criticalIssues: string[];
  timestamp: string;
}

function nonblank(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function summarize(evidence: readonly ReviewEvidence[], requested?: ReadonlySet<string>) {
  const groups = new Map<string, Map<string, ReviewEvidence[]>>();
  for (const entry of evidence) {
    if (!entry || !nonblank(entry.category) || !nonblank(entry.criterion) ||
        !nonblank(entry.reference) || !nonblank(entry.finding) ||
        (entry.outcome !== 'pass' && entry.outcome !== 'fail')) continue;

    const category = entry.category.trim();
    if (requested && !requested.has(category)) continue;
    const criterion = entry.criterion.trim();
    let criteria = groups.get(category);
    if (!criteria) {
      criteria = new Map();
      groups.set(category, criteria);
    }
    const observations = criteria.get(criterion);
    if (observations) observations.push(entry);
    else criteria.set(criterion, [entry]);
  }

  const categories: ScoreCard[] = [];
  const criticalIssues = new Set<string>();
  let passed = 0;
  let failed = 0;
  let unresolved = 0;

  for (const [category, criteria] of groups) {
    const card: ScoreCard = { category, maxPoints: 0, earnedPoints: 0, issues: [], strengths: [] };
    for (const [criterion, observations] of criteria) {
      const passes = new Set<string>();
      const failures = new Set<string>();
      const criticalFailures = new Set<string>();
      for (const entry of observations) {
        const finding = `${criterion}: ${entry.finding.trim()} [${entry.reference.trim()}]`;
        if (entry.outcome === 'pass') {
          passes.add(finding);
        } else {
          failures.add(finding);
          if (entry.critical === true) criticalFailures.add(finding);
        }
      }
      if (passes.size && failures.size) {
        unresolved++;
        card.issues.push(`Conflicting evidence — ${[...failures, ...passes].join(' · ')}`);
        continue;
      }

      card.maxPoints++;
      if (passes.size) {
        passed++;
        card.earnedPoints++;
        card.strengths.push(...passes);
      } else {
        failed++;
        card.issues.push(...failures);
        for (const finding of criticalFailures) criticalIssues.add(`${category} — ${finding}`);
      }
    }
    categories.push(card);
  }

  const resolved = passed + failed;
  const score = resolved ? Math.round(100 * passed / resolved) : null;
  return { score, passed, failed, unresolved, categories, criticalIssues: [...criticalIssues] };
}

function displayScore(score: number | null): string {
  return score === null ? 'Unscored' : `${score}/100`;
}

class NemesisScoringSystem {
  private latestReview: NemesisReview | undefined;

  // The description and requested categories supply context; only evidence earns points.
  selfEvaluate(_workDescription: string, categories: readonly string[], evidence: readonly ReviewEvidence[] = []): number | null {
    return summarize(evidence, new Set(categories.map(category => category.trim()))).score;
  }

  nemesisReview(_workDescription: string, coderScore: number | null, evidence: readonly ReviewEvidence[] = []): NemesisReview {
    const { score, passed, failed, unresolved, categories, criticalIssues } = summarize(evidence);
    const finalVerdict = score === null
      ? unresolved
        ? `Unscored — ${unresolved} unresolved criteria with conflicting evidence.`
        : 'Unscored — no usable evidence supplied.'
      : `Supplied evidence: ${passed} passed, ${failed} failed, ${unresolved} unresolved.`;

    const review: NemesisReview = {
      coderScore: coderScore !== null && Number.isFinite(coderScore) && coderScore >= 0 && coderScore <= 100
        ? coderScore : null,
      nemesisScore: score,
      categories,
      finalVerdict,
      criticalIssues,
      timestamp: new Date().toISOString(),
    };
    this.latestReview = review;
    return review;
  }

  generateReport(): void {
    const review = this.latestReview;
    if (!review) {
      console.log('No reviews available');
      return;
    }

    const difference = review.coderScore === null || review.nemesisScore === null
      ? 'Unscored' : review.coderScore - review.nemesisScore;
    const breakdown = review.categories.flatMap(card => [
      `   ${card.category}: ${card.maxPoints ? `${card.earnedPoints}/${card.maxPoints}` : 'Unscored'}`,
      ...card.issues.map(issue => `      Issue: ${issue}`),
      ...card.strengths.map(strength => `      Strength: ${strength}`),
    ]);
    console.log([
      'FINAL NEMESIS SCORING REPORT',
      `Timestamp: ${review.timestamp}`,
      'SCORES:',
      `   Coder Self-Score: ${displayScore(review.coderScore)} (reported)`,
      `   Nemesis Score: ${displayScore(review.nemesisScore)}`,
      `   Score Difference: ${difference}`,
      `FINAL VERDICT: ${review.finalVerdict}`,
      'CRITICAL ISSUES:',
      ...review.criticalIssues.map(issue => `   • ${issue}`),
      'CATEGORY BREAKDOWN:',
      ...breakdown,
    ].join('\n'));

    try {
      globalThis.localStorage?.setItem('nemesis-review', JSON.stringify(review));
    } catch {
      // The console report remains available when storage is blocked or full.
    }
  }
}

export const nemesisScoring = new NemesisScoringSystem();
