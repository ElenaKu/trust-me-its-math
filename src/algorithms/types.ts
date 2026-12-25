export interface UserInput { birthDate: string; name?: string }
export type AlgorithmId = 'fourier' | 'entropy' | 'gradient' | 'monte-carlo' | 'fingerprint';
export const ALGORITHMS: AlgorithmId[] = ['fourier', 'entropy', 'gradient', 'monte-carlo', 'fingerprint'];
export interface Params { cutoff: number; eta: number; n: number }
export const DEFAULTS: Params = { cutoff: 4, eta: 0.2, n: 1000 };
export interface AnalysisResult<M, C> {
  algorithmId: AlgorithmId; version: 1; metrics: M; chartData: C;
  interpretationKey: string; mathExplanationKey: string;
}
