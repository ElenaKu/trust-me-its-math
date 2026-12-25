import type { AnalysisResult, UserInput } from './types';
import { digitsOf } from './date';
export interface Complex { re: number; im: number }
const EPS = 1e-9;

/** Recursive radix-2 Cooley-Tukey FFT. sign -1: forward, +1: inverse without the 1/N factor. */
function radix2(a: Complex[], sign: 1 | -1): Complex[] {
  const N = a.length;
  if (N === 1) return [a[0]];
  if (N % 2) throw new Error('FFT length must be a power of two');
  const even = radix2(a.filter((_, i) => i % 2 === 0), sign), odd = radix2(a.filter((_, i) => i % 2 === 1), sign);
  const out: Complex[] = new Array(N);
  for (let k = 0; k < N / 2; k++) {
    const t = (sign * 2 * Math.PI * k) / N, c = Math.cos(t), s = Math.sin(t);
    const re = odd[k].re * c - odd[k].im * s, im = odd[k].re * s + odd[k].im * c;
    out[k] = { re: even[k].re + re, im: even[k].im + im };
    out[k + N / 2] = { re: even[k].re - re, im: even[k].im - im };
  }
  return out;
}
export const fft = (x: number[]) => radix2(x.map(re => ({ re, im: 0 })), -1);
export const ifft = (X: Complex[]) => radix2(X, 1).map(c => c.re / X.length);
export const lowPass = (X: Complex[], c: number) => X.map((v, k) => (Math.min(k, X.length - k) <= c ? v : { re: 0, im: 0 }));

export interface FourierMetrics { dc: number; mean: number; peak: number | null; peakMagnitude: number }
export interface FourierChart { signal: number[]; coefficients: Complex[]; magnitudes: number[]; phases: number[]; filtered: number[] }
export function analyzeSignal(x: number[], cutoff = 4) {
  const X = fft(x), mags = X.map(c => Math.hypot(c.re, c.im));
  let peak: number | null = null;
  for (let k = 1; k <= x.length / 2; k++) if (mags[k] > EPS && (peak === null || mags[k] > mags[peak] + EPS)) peak = k;
  return {
    metrics: { dc: X[0].re, mean: X[0].re / x.length, peak, peakMagnitude: peak === null ? 0 : mags[peak] },
    chartData: {
      signal: x, coefficients: X, magnitudes: mags,
      phases: X.map((c, k) => (mags[k] < EPS ? 0 : Math.atan2(Math.abs(c.im) < EPS ? 0 : c.im, c.re))),
      filtered: ifft(lowPass(X, cutoff)),
    },
  };
}
export function calculateFourier(input: UserInput, p: { cutoff: number }): AnalysisResult<FourierMetrics, FourierChart> {
  const r = analyzeSignal(digitsOf(input.birthDate), p.cutoff);
  const state = p.cutoff === 0 ? 'zen' : r.metrics.peak === null ? 'none' : `k${r.metrics.peak}`;
  return { algorithmId: 'fourier', version: 1, ...r, interpretationKey: `fourier.${state}`, mathExplanationKey: 'fourier' };
}
