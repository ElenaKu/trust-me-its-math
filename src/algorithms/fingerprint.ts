import type { AnalysisResult, UserInput } from './types';
export async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const normalizeName = (name = '') => name.normalize('NFC').trim();
export const fingerprintInput = (i: UserInput) => `statistically-spiritual:v1|${i.birthDate}|${normalizeName(i.name)}`;
export async function calculateFingerprint(input: UserInput): Promise<AnalysisResult<{ hash: string; distinct: number }, { cells: number[] }>> {
  const hash = await sha256(fingerprintInput(input)), cells = [...hash].map(c => parseInt(c, 16));
  return { algorithmId: 'fingerprint', version: 1, metrics: { hash, distinct: new Set(cells).size }, chartData: { cells }, interpretationKey: 'fingerprint.any', mathExplanationKey: 'fingerprint' };
}
