import { describe, expect, it } from 'vitest';
import { parseDate, digitsOf } from '../src/algorithms/date';
import { analyzeSignal, fft, ifft, lowPass, calculateFourier } from '../src/algorithms/fourier';
import { shannon } from '../src/algorithms/entropy';
import { descend } from '../src/algorithms/gradient';
import { fnv1a, mulberry32 } from '../src/algorithms/hash';
import { calculateDuo, pearson } from '../src/algorithms/duo';
import { ALGORITHMS } from '../src/algorithms/types';
import { calculateMonteCarlo, categoryOf, simulate } from '../src/algorithms/monteCarlo';
import { calculateFingerprint, fingerprintInput, sha256 } from '../src/algorithms/fingerprint';
import { ADVICE, INTERPRETATIONS, interpretationId, jokeIndex, JOKES, pairIndex, PAIRS } from '../src/content/interpretations';
import { detectLang, DICT, LANG_IDS } from '../src/i18n';

const T = '2026-12-24', x = [1, 7, 0, 5, 1, 9, 9, 0]; // reference vector: 17.05.1990, expected values computed separately in Python
describe('dates', () => {
  it('validates the calendar', () => {
    expect(parseDate('29', '2', '2024', T)).toEqual({ iso: '2024-02-29' });
    expect(parseDate('29', '2', '2023', T)).toEqual({ error: 'invalid' });
    expect(parseDate('29', '2', '1900', T)).toEqual({ error: 'invalid' });
    expect(parseDate('31', '12', '1899', T)).toEqual({ error: 'range' });
    expect(parseDate('25', '12', '2026', T)).toEqual({ error: 'future' });
    expect(parseDate('', '1', '2000', T)).toEqual({ error: 'incomplete' });
    expect(digitsOf('2000-01-01')).toEqual([0, 1, 0, 1, 2, 0, 0, 0]);
  });
});
describe('fourier', () => {
  it('matches the reference', () => {
    const { metrics: m, chartData: c } = analyzeSignal(x);
    expect([m.dc, m.mean, m.peak]).toEqual([32, 4, 2]);
    [32.0, 8.474446, 13.038405, 12.173075, 10.0].forEach((v, k) => expect(c.magnitudes[k]).toBeCloseTo(v, 6));
  });
  it('agrees with a direct DFT, is conjugate symmetric and inverts', () => {
    const X = fft(x);
    X.forEach((c, k) => {
      const re = x.reduce((s, v, n) => s + v * Math.cos((2 * Math.PI * k * n) / 8), 0), im = -x.reduce((s, v, n) => s + v * Math.sin((2 * Math.PI * k * n) / 8), 0);
      expect(Math.hypot(c.re - re, c.im - im)).toBeLessThan(1e-9);
      expect(Math.hypot(c.re - X[(8 - k) % 8].re, c.im + X[(8 - k) % 8].im)).toBeLessThan(1e-9);
    });
    ifft(X).forEach((v, i) => expect(Math.abs(v - x[i])).toBeLessThan(1e-9));
    ifft(lowPass(X, 0)).forEach(v => expect(v).toBeCloseTo(4, 12));
  });
  it('handles a flat signal', () => expect(analyzeSignal(Array(8).fill(3)).metrics.peak).toBeNull());
});
describe('entropy', () => {
  it('matches the reference and bounds', () => {
    expect(shannon(x).bits).toBeCloseTo(2.250000000, 8);
    expect(shannon(Array(8).fill(1)).bits).toBe(0);
    expect(shannon([0, 1, 2, 3, 4, 5, 6, 7]).bits).toBeCloseTo(3, 12);
  });
});
describe('gradient', () => {
  it('classifies every regime', () => {
    expect(descend(4.6 / 9, 0.2).state).toBe('converged');
    expect(descend(0.9, 0.05).state).toBe('decreasing');
    expect(descend(0.9, 1).state).toBe('oscillating');
    expect(descend(0.9, 1.2).state).toBe('diverging');
    expect(descend(4.6 / 9, 1.05).state).toBe('diverging');
    expect(descend(0.5, 1.2).state).toBe('converged');
  });
});
describe('monte carlo', () => {
  it('uses reference hash and PRNG', () => {
    expect(fnv1a('')).toBe(0x811c9dc5); expect(fnv1a('a')).toBe(0xe40c292c); expect(fnv1a('foobar')).toBe(0xbf9cf968);
    const r = mulberry32(0); // published first outputs for seed 0
    expect(r()).toBeCloseTo(0.26642920868471265, 15); expect(r()).toBeCloseTo(0.0003297457005828619, 15);
  });
  it('is repeatable, complete, prefix-stable, half-open', () => {
    for (const n of [100, 1000, 10000]) { const c = simulate(7, n); expect(c).toEqual(simulate(7, n)); expect(c.reduce((a, b) => a + b)).toBe(n); }
    simulate(7, 100).forEach((v, i) => expect(v).toBeLessThanOrEqual(simulate(7, 1000)[i]));
    expect([0, 0.3999, 0.4, 0.65, 0.85, 0.9999].map(categoryOf)).toEqual([0, 0, 1, 2, 3, 3]);
  });
});
describe('fingerprint', () => {
  it('hashes predictably', async () => {
    expect(await sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(fingerprintInput({ birthDate: '2000-01-01', name: '  Jose\u0301 ' })).toBe('statistically-spiritual:v1|2000-01-01|Jos\u00e9');
    expect((await calculateFingerprint({ birthDate: '2000-01-01' })).metrics.hash).toMatch(/^[0-9a-f]{64}$/);
  });
});
describe('duo', () => {
  it('is symmetric and correct', () => {
    expect(pearson([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 12); expect(pearson([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1, 12); expect(pearson([1, 1], [1, 2])).toBe(0);
    const a = { birthDate: '1988-03-14' }, b = { birthDate: '1991-10-26' }, ab = calculateDuo(a, b), ba = calculateDuo(b, a);
    expect([ab.r, ab.shared, ab.gap, ab.state]).toEqual([ba.r, ba.shared, ba.gap, ba.state]);
    expect(pairIndex(a.birthDate, b.birthDate)).toBe(pairIndex(b.birthDate, a.birthDate)); expect(calculateDuo(a, a).state).toBe('same');
    for (const d of Object.values(DICT)) expect(new Set(Object.values(d.pairs as object)).size).toBe(PAIRS);
  });
});
describe('content', () => {
  it('varies the main joke', () => {
    for (const d of Object.values(DICT)) { expect(new Set(Object.values(d.jokes as object)).size).toBe(JOKES); expect(new Set(Object.values(d.advice as object)).size).toBe(ADVICE); }
    expect(new Set(ALGORITHMS.map(a => jokeIndex('1990-05-17', a))).size).toBe(5);
    const seen = new Set<number>(); let n = 0;
    for (let m = 1; m <= 2; m++) for (let day = 1; day <= (m === 1 ? 31 : 29); day++) { seen.add(jokeIndex(`2000-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`, 'fourier')); n++; }
    expect(seen.size).toBe(n);
  });
  it('has every verdict in every language, at least 5 per algorithm, and stable picks', () => {
    const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k]));
    expect(LANG_IDS).toHaveLength(10);
    for (const l of LANG_IDS) expect(keys(DICT[l]), l).toEqual(keys(DICT.en));
    expect([detectLang(['pt-PT', 'en']), detectLang(['de', 'zh-TW']), detectLang(['de'])]).toEqual(['pt', 'zh', 'en']);
    const per: Record<string, number> = {};
    for (const [k, n] of Object.entries(INTERPRETATIONS)) {
      per[k.split('.')[0]] = (per[k.split('.')[0]] ?? 0) + n;
      for (let i = 0; i < n; i++) for (const d of Object.values(DICT)) expect((d.verdicts as Record<string, string>)[`${k}.${i}`], `${k}.${i}`).toBeTruthy();
    }
    Object.values(per).forEach(n => expect(n).toBeGreaterThanOrEqual(5));
    const input = { birthDate: '1990-05-17' };
    expect(interpretationId(input, calculateFourier(input, { cutoff: 4 }))).toBe(interpretationId(input, calculateFourier(input, { cutoff: 4 })));
    expect(calculateMonteCarlo(input, { n: 1000 })).toEqual(calculateMonteCarlo(input, { n: 1000 }));
  });
});
