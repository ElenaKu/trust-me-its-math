import type { AnalysisResult, UserInput } from './types';
import { digitsOf } from './date';
export type GradientState = 'converged' | 'decreasing' | 'oscillating' | 'diverging';
export const STEPS = 20, Z0 = 0.5;
export function descend(a: number, eta: number) {
  const z = [Z0];
  for (let t = 0; t < STEPS; t++) z.push(z[t] - 2 * eta * (z[t] - a));
  const loss = z.map(v => (v - a) ** 2), first = loss[0], last = loss[STEPS], tol = 1e-9 * Math.max(first, 1e-12);
  // Growth is checked before the loss threshold: a tiny start that keeps growing is not convergence.
  const state: GradientState =
    first < 1e-24 ? 'converged'
      : last > first + tol ? 'diverging'
        : Math.abs(last - first) <= tol ? 'oscillating'
          : last < 1e-6 ? 'converged' : 'decreasing';
  return { z, loss, state };
}
export interface GradientMetrics { target: number; finalZ: number; finalLoss: number; state: GradientState; unstable: boolean }
export function calculateGradient(input: UserInput, p: { eta: number }): AnalysisResult<GradientMetrics, { z: number[]; loss: number[] }> {
  const a = digitsOf(input.birthDate).reduce((s, v) => s + v, 0) / 72, { z, loss, state } = descend(a, p.eta);
  return {
    algorithmId: 'gradient', version: 1, chartData: { z, loss },
    metrics: { target: a, finalZ: z[STEPS], finalLoss: loss[STEPS], state, unstable: p.eta >= 1 && loss[0] > 1e-24 },
    interpretationKey: `gradient.${state}`, mathExplanationKey: 'gradient',
  };
}
