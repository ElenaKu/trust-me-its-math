import type { AnalysisResult, UserInput } from './types';
import { ddmmyyyy } from './date';
import { fnv1a, mulberry32 } from './hash';
export const PROBS = [0.4, 0.25, 0.2, 0.15];
/** Half-open intervals: [0,.40) [.40,.65) [.65,.85) [.85,1). */
export const categoryOf = (u: number) => (u < 0.4 ? 0 : u < 0.65 ? 1 : u < 0.85 ? 2 : 3);
export function simulate(seed: number, n: number) {
  const next = mulberry32(seed), counts = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) counts[categoryOf(next())]++;
  return counts;
}
export interface MonteCarloMetrics { seed: number; n: number; top: number; surprise: number }
export function calculateMonteCarlo(input: UserInput, p: { n: number }): AnalysisResult<MonteCarloMetrics, { counts: number[]; shares: number[] }> {
  const seed = fnv1a(ddmmyyyy(input.birthDate) + '|monte-carlo|v1'), counts = simulate(seed, p.n), shares = counts.map(c => c / p.n);
  const top = counts.indexOf(Math.max(...counts));
  // "Surprise": the category that most exceeds its made-up theoretical share.
  const over = shares.map((s, i) => s - PROBS[i]), surprise = over.indexOf(Math.max(...over));
  return { algorithmId: 'monte-carlo', version: 1, metrics: { seed, n: p.n, top, surprise }, chartData: { counts, shares }, interpretationKey: `monte-carlo.c${surprise}`, mathExplanationKey: 'monte-carlo' };
}
