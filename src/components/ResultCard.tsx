import { useState } from 'react';
import { ALGORITHMS, type AlgorithmId, type Params, type Results, type UserInput } from '../algorithms';
import { advice, archetypeKey, joke, plainText, summarize, verdict, type View } from '../content/summary';
import { useI18n } from '../i18n';
import { AlgorithmChart } from './AlgorithmChart';
import { AlgorithmPicker } from './BirthInput';
import { DuoForm, DuoResultView } from './Duo';
import { ExportCard } from './ExportCard';
import { MathDetails } from './MathDetails';
export function Metrics({ id, r }: { id: AlgorithmId; r: Results }) {
  const { t, num } = useI18n(), f = r.fourier.metrics, e = r.entropy.metrics, g = r.gradient.metrics, m = r['monte-carlo'].metrics;
  const list: [string, string][] = {
    fourier: [[t('metric.peak'), f.peak === null ? t('metric.noPeak') : `k = ${f.peak}`], ...(f.peak === null ? [] : [[t('metric.amp'), num(f.peakMagnitude)] as [string, string]]), [t('metric.mean'), num(f.mean)]] as [string, string][],
    entropy: [[t('metric.index'), `${num(e.index, 1)}%`], [t('metric.entropy'), `${num(e.bits, 3)} ${t('chart.bits')}`], [t('metric.unique'), t('metric.of8', { n: e.unique })]] as [string, string][],
    gradient: [[t('metric.state'), t(`metric.${g.state}`)], [t('metric.finalZ'), num(g.finalZ, 4)], [t('metric.finalLoss'), num(g.finalLoss, 6)]] as [string, string][],
    'monte-carlo': [[t('metric.top'), t(`event.${m.top}`)], [t('metric.surprise'), t(`event.${m.surprise}`)], [t('metric.sims'), num(m.n)]] as [string, string][],
    fingerprint: [[t('metric.length'), t('metric.hex')], [t('metric.colors'), t('metric.of16', { n: r.fingerprint.metrics.distinct })]] as [string, string][],
  }[id];
  return <dl className="metrics">{list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v.length > 14 ? 'long' : ''}>{v}</dd></div>)}</dl>;
}
function Controls({ id, p, setP, r }: { id: AlgorithmId; p: Params; setP: (p: Params) => void; r: Results }) {
  const { t, num } = useI18n();
  if (id === 'fourier') return <div className="control"><label htmlFor="cutoff">{t('param.cutoff')}: <output>{p.cutoff}</output></label><input id="cutoff" type="range" min={0} max={4} step={1} value={p.cutoff} onChange={e => setP({ ...p, cutoff: +e.target.value })} /><p className="small">{t('param.cutoffHint')}</p></div>;
  if (id === 'gradient') return <div className="control"><label htmlFor="eta">{t('param.eta')}: <output>{num(p.eta)}</output></label><input id="eta" type="range" min={1} max={24} step={1} value={Math.round(p.eta * 20)} aria-valuetext={num(p.eta)} onChange={e => setP({ ...p, eta: +e.target.value / 20 })} /><p className="small">{t('param.etaHint')}</p>
    {r.gradient.metrics.unstable && <p className="warn">{t(p.eta > 1 ? 'param.unstableDiv' : 'param.unstableOsc')}</p>}</div>;
  if (id === 'monte-carlo') return <fieldset className="control"><legend>{t('param.n')}</legend><div className="chips">{[100, 1000, 10000].map(n => <label key={n}><input type="radio" name="n" checked={p.n === n} onChange={() => setP({ ...p, n })} /><span>{num(n)}</span></label>)}</div><p className="small">{t('param.nHint')}</p></fieldset>;
  return null;
}
export function ResultCard({ input, r, id, setId, p, setP, onReset, isExample, friend, setFriend }: { friend: UserInput | null; setFriend: (f: UserInput | null) => void; input: UserInput; r: Results; id: View; setId: (v: View) => void; p: Params; setP: (p: Params) => void; onReset: () => void; isExample: boolean }) {
  const i = useI18n(), { t } = i, [card, setCard] = useState(false), [copied, setCopied] = useState<'' | 'ok' | 'fail'>('');
  const sum = summarize(input, r, id, p, i, friend), text = sum ? plainText(sum, i) : '';
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('ok'); setTimeout(() => setCopied(''), 2500); } catch { setCopied('fail'); } };
  const next = () => { const all: View[] = [...ALGORITHMS, 'full', 'duo']; setId(all[(all.indexOf(id) + 1) % all.length]); setCopied(''); document.getElementById('result')?.scrollIntoView(); };
  return <main className="wide" id="result">
    <h1 tabIndex={-1}>{input.name ? t('ui.doneNamed', { name: i.dir === 'rtl' ? `\u2068${input.name}\u2069` : input.name }) : t('ui.done')}</h1>
    {isExample && <p className="small">{t('ui.exampleNote')}</p>}
    <AlgorithmPicker name="result-algo" value={id} onChange={v => { setId(v); setCopied(''); }} />
    {id === 'duo' ? friend ? <DuoResultView input={input} friend={friend} onChange={() => setFriend(null)} /> : <DuoForm onFriend={setFriend} /> : id === 'full' ? <>
      <section className="arch"><p>{t('ui.archetype')}</p><h2>{t(`arch.${archetypeKey(r)}`)}</h2><p className="say">{t(`archText.${archetypeKey(r)}`)}</p><p>{t('ui.advice')}: {advice(input, id, i)}</p><p className="small">{t('ui.archetypeNote')}</p></section>
      <div className="fullgrid">{ALGORITHMS.map(a => <article key={a}><h3>{t(`algo.${a}.name`)}</h3><Metrics id={a} r={r} /><p className="say">{joke(input, a, i)}</p><p className="small">{verdict(input, r, a, i)}</p><AlgorithmChart id={a} r={r} p={p} compact /><button className="link" onClick={() => setId(a)}>{t('ui.open')}: {t(`algo.${a}.tab`)}</button></article>)}</div>
    </> : <div className="result">
      <section><h2>{t(`algo.${id}.name`)}</h2><Metrics id={id} r={r} />
        <div className="verdict"><p>{t('ui.verdict')}</p><blockquote>{joke(input, id, i)}</blockquote><dl><dt>{t('ui.why')}</dt><dd>{verdict(input, r, id, i)}</dd><dt>{t('ui.advice')}</dt><dd>{advice(input, id, i)}</dd></dl></div><p className="small">{t(`note.${id}`)}</p></section>
      <section className="plots"><Controls id={id} p={p} setP={setP} r={r} /><AlgorithmChart id={id} r={r} p={p} />
        {id === 'fingerprint' && <pre className="wrap hash">{r.fingerprint.metrics.hash}</pre>}
        <MathDetails id={id} input={input} r={r} p={p} /></section></div>}
    <div className="row actions">{sum && <><button className="primary" aria-expanded={card} onClick={() => setCard(!card)}>{t('ui.card')}</button><button className="ghost" onClick={copy}>{t(copied === 'ok' ? 'ui.copied' : 'ui.copy')}</button></>}<button className="ghost" onClick={next}>{t('ui.tryAnother')}</button><button className="ghost" onClick={onReset}>{t('ui.reset')}</button></div>
    {sum && copied === 'fail' && <><p className="err" role="alert">{t('ui.copyFail')}</p><textarea readOnly rows={7} value={text} aria-label={t('ui.copy')} /></>}
    {card && sum && <ExportCard input={input} r={r} id={id} p={p} friend={friend} />}
  </main>;
}
