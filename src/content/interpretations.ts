import { ALGORITHMS, type AlgorithmId, type AnalysisResult, type UserInput } from '../algorithms/types';
import { ddmmyyyy } from '../algorithms/date';
import { fnv1a } from '../algorithms/hash';
/** Number of verdicts per result state. The computed state picks the group; a date hash picks one line in it. */
export const INTERPRETATIONS: Record<string, number> = {
  'fourier.k1': 2, 'fourier.k2': 2, 'fourier.k3': 2, 'fourier.k4': 3, 'fourier.none': 1, 'fourier.zen': 2,
  'entropy.low': 2, 'entropy.mid': 3, 'entropy.high': 3,
  'gradient.converged': 3, 'gradient.decreasing': 2, 'gradient.oscillating': 2, 'gradient.diverging': 3,
  'monte-carlo.c0': 3, 'monte-carlo.c1': 3, 'monte-carlo.c2': 3, 'monte-carlo.c3': 3,
  'fingerprint.any': 6,
};
export function interpretationId(input: UserInput, r: AnalysisResult<unknown, unknown>) {
  const n = INTERPRETATIONS[r.interpretationKey];
  return `${r.interpretationKey}.${fnv1a(`${ddmmyyyy(input.birthDate)}|${r.interpretationKey}|v${r.version}`) % n}`;
}
export const ARCHETYPES = ['none', 'k1', 'k2', 'k3', 'k4'];

export const JOKES = 60, ADVICE = 24, PAIRS = 40;
/** Days since 1 March 0000, computed from the plain calendar date. */
export function dayNumber(iso: string) {
  let y = +iso.slice(0, 4); const m = +iso.slice(5, 7), d = +iso.slice(8, 10);
  if (m < 3) y--;
  return 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
}
/** Main joke. Any two dates less than 60 days apart differ, and so do the five algorithms for one date. */
export const jokeIndex = (iso: string, id: AlgorithmId) => (dayNumber(iso) * 37 + ALGORITHMS.indexOf(id) * 12) % JOKES;
export const adviceIndex = (iso: string, id: AlgorithmId) => (fnv1a(`${ddmmyyyy(iso)}|advice|v1`) % ADVICE + ALGORITHMS.indexOf(id) * 5) % ADVICE;
/** The order of the two people does not matter. */
export const pairIndex = (a: string, b: string) => ((dayNumber(a) + dayNumber(b)) * 17) % PAIRS;
