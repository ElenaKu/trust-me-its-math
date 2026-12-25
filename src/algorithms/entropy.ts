import type { AnalysisResult, UserInput } from './types';
import { digitsOf } from './date';
export function shannon(x: number[]) {
  const counts = Array.from({ length: 10 }, (_, d) => x.filter(v => v === d).length);
  const bits = counts.reduce((h, c) => (c ? h - (c / x.length) * Math.log2(c / x.length) : h), 0);
  return { counts, bits, index: (bits / 3) * 100, unique: counts.filter(Boolean).length };
}
export interface EntropyMetrics { bits: number; index: number; unique: number }
export function calculateEntropy(input: UserInput): AnalysisResult<EntropyMetrics, { counts: number[] }> {
  const { counts, ...metrics } = shannon(digitsOf(input.birthDate));
  const state = metrics.index < 35 ? 'low' : metrics.index < 75 ? 'mid' : 'high';
  return { algorithmId: 'entropy', version: 1, metrics, chartData: { counts }, interpretationKey: `entropy.${state}`, mathExplanationKey: 'entropy' };
}
