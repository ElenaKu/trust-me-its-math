import { calculateFourier } from './fourier';
import { calculateEntropy } from './entropy';
import { calculateGradient } from './gradient';
import { calculateMonteCarlo } from './monteCarlo';
import { calculateFingerprint } from './fingerprint';
import type { Params, UserInput } from './types';
export async function calculateAll(input: UserInput, p: Params) {
  return {
    fourier: calculateFourier(input, p), entropy: calculateEntropy(input), gradient: calculateGradient(input, p),
    'monte-carlo': calculateMonteCarlo(input, p), fingerprint: await calculateFingerprint(input),
  };
}
export type Results = Awaited<ReturnType<typeof calculateAll>>;
export * from './types';
