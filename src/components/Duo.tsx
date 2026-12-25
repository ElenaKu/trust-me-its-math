import { useMemo, useState } from 'react';
import type { UserInput } from '../algorithms';
import { calculateDuo } from '../algorithms/duo';
import { duoJoke } from '../content/summary';
import { C } from '../export/palette';
import { useI18n } from '../i18n';
import { DateFields, EMPTY, useDateForm } from './BirthInput';
import { LineChart } from './Chart';
export function DuoForm({ onFriend }: { onFriend: (f: UserInput) => void }) {
  const { t } = useI18n(), [draft, setDraft] = useState(EMPTY), form = useDateForm(draft);
  return <form className="form duoform" noValidate onSubmit={e => { e.preventDefault(); const f = form.check('f-'); if (f) onFriend(f); }}>
    <h2>{t('duo.title')}</h2><p>{t('duo.lead')}</p>
    <DateFields prefix="f-" legend={t('duo.fbirth')} nameLabel={t('duo.fname')} draft={draft} setDraft={setDraft} form={form} />
    <p className="small">{t('duo.consent')}</p><div className="row"><button className="primary">{t('duo.go')}</button></div>
  </form>;
}
export function DuoResultView({ input, friend, onChange }: { input: UserInput; friend: UserInput; onChange: () => void }) {
  const i = useI18n(), { t, num } = i, d = useMemo(() => calculateDuo(input, friend), [input, friend]);
  const na = input.name || t('duo.you'), nb = friend.name || t('duo.friend'), labelB = nb === na ? `${nb} (2)` : nb;
  return <div className="result"><section><h2><bdi>{na}</bdi> × <bdi>{nb}</bdi></h2>
    <dl className="metrics">{[[t('duo.r'), num(d.r)], [t('duo.shared'), t('metric.of8', { n: d.shared })], [t('duo.gap'), num(d.gap)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="verdict"><p>{t('ui.verdict')}</p><blockquote>{duoJoke(input, friend, i)}</blockquote><dl><dt>{t('ui.why')}</dt><dd>{t(`duo.${d.state}`)}</dd></dl></div>
    <p className="small">{t('duo.note')}</p><button className="link" onClick={onChange}>{t('duo.change')}</button></section>
    <section className="plots"><LineChart title={t('duo.chart')} xLabel={t('chart.position')} yLabel={t('chart.digit')} x={[0, 7]} y={[0, 9]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} summary={`${d.a.join(', ')} / ${d.b.join(', ')}`}
      series={[{ label: na, color: C.green, points: d.a.map((v, k) => [k, v]), dots: true }, { label: labelB, color: C.terra, points: d.b.map((v, k) => [k, v]), dots: true }]}
      table={{ head: ['n', na, labelB], rows: d.a.map((v, k) => [k, v, d.b[k]]) }} />
      <details className="math"><summary>{t('ui.math')}</summary><p>{t('duo.math')}</p><h4>{t('ui.formula')}</h4><pre>{'r = Σ(x − x̄)(y − ȳ) / √(Σ(x − x̄)² · Σ(y − ȳ)²)'}</pre><h4>{t('ui.input')}</h4><pre className="wrap">{`x = [${d.a.join(', ')}]\ny = [${d.b.join(', ')}]\nr = ${num(d.r, 6)}`}</pre></details></section></div>;
}
