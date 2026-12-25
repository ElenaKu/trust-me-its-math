import type { AlgorithmId, Results, UserInput, Params } from '../algorithms';
import { calculateDuo } from '../algorithms/duo';
import type { I18n } from '../i18n';
import { adviceIndex, interpretationId, jokeIndex, pairIndex } from './interpretations';
export type Solo = AlgorithmId | 'full';
export type View = Solo | 'duo';
export const archetypeKey = (r: Results) => (r.fourier.metrics.peak === null ? 'none' : `k${r.fourier.metrics.peak}`);
export const verdict = (input: UserInput, r: Results, id: AlgorithmId, { t }: I18n) => t(`verdicts.${interpretationId(input, r[id])}`);
export const joke = (input: UserInput, id: Solo, { t }: I18n) => t(`jokes.${jokeIndex(input.birthDate, id === 'full' ? 'fourier' : id)}`);
export const advice = (input: UserInput, id: Solo, { t }: I18n) => t(`advice.${adviceIndex(input.birthDate, id === 'full' ? 'fourier' : id)}`);

/** One coarse, non-reversible figure for public cards and copied text. */
export function headline(r: Results, id: Solo, p: Params, { t, num }: I18n): { value: string; label: string } {
  switch (id) {
    case 'full': return { value: t(`arch.${archetypeKey(r)}`), label: t('ui.archetype') };
    case 'fourier': return r.fourier.metrics.peak === null
      ? { value: t('metric.noPeak'), label: t('chart.spectrum') } : { value: `k = ${r.fourier.metrics.peak}`, label: t('metric.peak') };
    case 'entropy': return { value: `${Math.round(r.entropy.metrics.index)}%`, label: t('metric.index') };
    case 'gradient': return { value: t(`metric.${r.gradient.metrics.state}`), label: `η = ${num(p.eta)}` };
    case 'monte-carlo': { const top = r['monte-carlo'].metrics.top; return { value: `${Math.round(r['monte-carlo'].chartData.shares[top] * 100)}%`, label: t(`event.${top}`) }; }
    case 'fingerprint': return { value: '256', label: t('chart.bits') };
  }
}
export const duoJoke = (a: UserInput, b: UserInput, { t }: I18n) => t(`pairs.${pairIndex(a.birthDate, b.birthDate)}`);
/** Everything a card or copied text may show by default. One joke only: all five together would point to a single date. */
export interface Summary { id: View; title: string; name: string; value: string; label: string; text: string }
export function summarize(input: UserInput, r: Results, id: View, p: Params, i: I18n, friend: UserInput | null): Summary | null {
  if (id === 'duo') return friend && { id, title: i.t('duo.title'), name: [input.name || i.t('duo.you'), friend.name || i.t('duo.friend')].join(' × '), value: `r = ${i.num(calculateDuo(input, friend).r, 1)}`, label: i.t('duo.r'), text: duoJoke(input, friend, i) };
  return { id, title: id === 'full' ? i.t('ui.fullAnalysis') : i.t(`algo.${id}.name`), name: input.name ?? '', ...headline(r, id, p, i), text: joke(input, id, i) };
}
/** Where a shared card leads people. Change it together with SITE_URL when the site moves. */
export const SITE = 'elenaku.github.io/trust-me-its-math';
export const plainText = (s: Summary) => `Trust Me, It’s Math: ${s.title}\n${s.label}: ${s.value}\n\n${s.text}\n\nhttps://${SITE}`;
