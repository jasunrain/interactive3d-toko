/**
 * Restock recommendation: Simple Additive Weighting (SAW).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * SOURCE. Unlike the sample modules in features.ts, the method on this page is
 * taken from the project's own write-up, "Sistem Pendukung Keputusan Persediaan
 * Daging Menggunakan Metode Simple Additive Weighting (SAW)": the five criteria,
 * which of them are benefit or cost, the weights and the 1–5 rating scales are
 * copied from its tables. The product figures the method runs on are still demo
 * data (src/data/demo.ts), because the write-up's own data table is not filled in.
 *
 * If the weights or scales change in the paper, change them here; the feature
 * chapter, the mockup and the dashboard panel all read this file.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type CriterionId = 'C1' | 'C2' | 'C3' | 'C4' | 'C5';

export type Criterion = {
  id: CriterionId;
  name: string;
  short: string;
  unit: 'kg' | 'money' | 'percent' | 'receipts';
  /** benefit: higher is better. cost: lower is better. */
  type: 'benefit' | 'cost';
  /** Weight in percent, as set by the shop owner. The five add up to 100. */
  weight: number;
  /**
   * Rating scale, highest band first: a value of at least `min` gets `rating`.
   * Values are per month (the write-up rates one month of sales).
   */
  scale: { min: number; rating: number }[];
};

export const criteria: Criterion[] = [
  {
    id: 'C1', name: 'Sales volume', short: 'Volume', unit: 'kg', type: 'benefit', weight: 30,
    scale: [{ min: 300, rating: 5 }, { min: 170, rating: 4 }, { min: 130, rating: 3 }, { min: 100, rating: 2 }, { min: 0, rating: 1 }],
  },
  {
    id: 'C2', name: 'Sales revenue', short: 'Revenue', unit: 'money', type: 'benefit', weight: 25,
    scale: [{ min: 15_000_000, rating: 5 }, { min: 8_000_000, rating: 4 }, { min: 5_000_000, rating: 3 }, { min: 1_000_000, rating: 2 }, { min: 0, rating: 1 }],
  },
  {
    id: 'C3', name: 'Profit margin', short: 'Margin', unit: 'percent', type: 'benefit', weight: 20,
    scale: [{ min: 21, rating: 5 }, { min: 19, rating: 4 }, { min: 16, rating: 3 }, { min: 12, rating: 2 }, { min: 0, rating: 1 }],
  },
  {
    id: 'C4', name: 'Till transactions', short: 'Receipts', unit: 'receipts', type: 'benefit', weight: 15,
    scale: [{ min: 230, rating: 5 }, { min: 140, rating: 4 }, { min: 120, rating: 3 }, { min: 95, rating: 2 }, { min: 0, rating: 1 }],
  },
  {
    // "none" rates 1 and anything above zero rates at least 2, hence the tiny second-lowest band
    id: 'C5', name: 'Shrinkage and damage', short: 'Shrinkage', unit: 'kg', type: 'cost', weight: 10,
    scale: [{ min: 10, rating: 5 }, { min: 3, rating: 4 }, { min: 1, rating: 3 }, { min: 0.0001, rating: 2 }, { min: 0, rating: 1 }],
  },
];

export const documentedWeights = Object.fromEntries(criteria.map((c) => [c.id, c.weight])) as Record<CriterionId, number>;

export const restockSource = {
  label: 'From your SAW study',
  title: 'Sistem Pendukung Keputusan Persediaan Daging Menggunakan Metode Simple Additive Weighting (SAW)',
  note: 'Criteria, weights and rating scales come from the study. The product figures are demo data.',
};

export const rate = (criterion: Criterion, monthlyValue: number) =>
  criterion.scale.find((band) => monthlyValue >= band.min)?.rating ?? 1;

export type Alternative<T> = { item: T; values: Record<CriterionId, number> };

export type Ranked<T> = Alternative<T> & {
  ratings: Record<CriterionId, number>;
  normalized: Record<CriterionId, number>;
  /** Weighted share each criterion adds to the score. */
  parts: Record<CriterionId, number>;
  /** Preference value V, between 0 and 1. */
  score: number;
  rank: number;
};

/**
 * SAW, step by step as in the write-up:
 *   1. rate every alternative on every criterion (decision matrix X)
 *   2. normalise: benefit r = x / max(x), cost r = min(x) / x
 *   3. preference V = Σ weight × r
 *   4. rank by V, highest first
 * `weights` may be any non-negative numbers; they are scaled to add up to 1.
 */
export function rankSAW<T>(alternatives: Alternative<T>[], weights: Record<CriterionId, number> = documentedWeights): Ranked<T>[] {
  if (alternatives.length === 0) return [];
  const total = criteria.reduce((sum, c) => sum + Math.max(0, weights[c.id] ?? 0), 0) || 1;
  const rated = alternatives.map((alt) => ({
    ...alt,
    ratings: Object.fromEntries(criteria.map((c) => [c.id, rate(c, alt.values[c.id])])) as Record<CriterionId, number>,
  }));
  const max = Object.fromEntries(criteria.map((c) => [c.id, Math.max(...rated.map((r) => r.ratings[c.id]))])) as Record<CriterionId, number>;
  const min = Object.fromEntries(criteria.map((c) => [c.id, Math.min(...rated.map((r) => r.ratings[c.id]))])) as Record<CriterionId, number>;

  const scored = rated.map((r) => {
    const normalized = {} as Record<CriterionId, number>;
    const parts = {} as Record<CriterionId, number>;
    let score = 0;
    for (const c of criteria) {
      const x = r.ratings[c.id];
      const n = c.type === 'benefit' ? x / max[c.id] : min[c.id] / x;
      normalized[c.id] = n;
      parts[c.id] = (Math.max(0, weights[c.id] ?? 0) / total) * n;
      score += parts[c.id];
    }
    return { ...r, normalized, parts, score };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}
