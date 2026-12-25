import type { UserInput } from './types';
import { digitsOf } from './date';
export type DuoState = 'same' | 'sync' | 'drift' | 'anti';
export interface DuoResult { a: number[]; b: number[]; r: number; shared: number; gap: number; state: DuoState }
/** Pearson correlation. Two flat signals have no defined r; 0 is reported for them. */
export function pearson(x: number[], y: number[]) {
  const mean = (v: number[]) => v.reduce((s, q) => s + q, 0) / v.length, mx = mean(x), my = mean(y);
  let xy = 0, xx = 0, yy = 0;
  x.forEach((v, i) => { xy += (v - mx) * (y[i] - my); xx += (v - mx) ** 2; yy += (y[i] - my) ** 2; });
  return xx && yy ? Math.max(-1, Math.min(1, xy / Math.sqrt(xx * yy))) : 0;
}
/** Symmetric: swapping the two people changes nothing but the order of the signals. */
export function calculateDuo(one: UserInput, two: UserInput): DuoResult {
  const a = digitsOf(one.birthDate), b = digitsOf(two.birthDate), r = pearson(a, b), n = (v: number[], d: number) => v.filter(q => q === d).length;
  return {
    a, b, r, shared: Array.from({ length: 10 }, (_, d) => Math.min(n(a, d), n(b, d))).reduce((s, v) => s + v, 0), gap: Math.max(...a.map((v, i) => Math.abs(v - b[i]))),
    state: one.birthDate === two.birthDate ? 'same' : r >= 0.7 ? 'sync' : r >= 0.3 ? 'drift' : 'anti',
  };
}
