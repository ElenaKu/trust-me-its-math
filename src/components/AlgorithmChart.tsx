import type { AlgorithmId, Params, Results } from '../algorithms';
import { PROBS } from '../algorithms/monteCarlo';
import { useI18n } from '../i18n';
import { C, HEX16 } from '../export/palette';
import { BarChart, LineChart } from './Chart';
/** compact: one chart per method, for Full Analysis and the sample report. */
export function AlgorithmChart({ id, r, p, compact }: { id: AlgorithmId; r: Results; p: Params; compact?: boolean }) {
  const { t, num } = useI18n(), H = compact ? 200 : 250;
  if (id === 'fourier') {
    const { signal, magnitudes, filtered, coefficients, phases } = r.fourier.chartData, peak = r.fourier.metrics.peak;
    const lo = Math.min(0, ...filtered), hi = Math.max(9, ...filtered);
    return <>
      <LineChart title={t('chart.signal')} xLabel={t('chart.position')} yLabel={t('chart.digit')} height={H} x={[0, 7]} y={[Math.floor(lo), Math.ceil(hi)]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} summary={signal.join(', ')}
        series={[{ label: t('chart.signal'), color: C.green, points: signal.map((v, i) => [i, v]), dots: true }, ...(compact ? [] : [{ label: t('chart.filtered'), color: C.terra, points: filtered.map((v, i) => [i, v] as [number, number]), dash: '7 5', dots: p.cutoff < 4 }])]}
        table={compact ? undefined : { head: ['n', t('chart.signal'), t('chart.filtered')], rows: signal.map((v, i) => [i, v, num(filtered[i], 4)]) }} />
      {!compact && <BarChart title={t('chart.spectrum')} xLabel={t('chart.harmonic')} yLabel={t('chart.mag')} labels={magnitudes.map((_, k) => `${k}`)} yMax={Math.max(...magnitudes) || 1} highlight={peak} muted={k => Math.min(k, 8 - k) > p.cutoff}
        sets={[{ label: t('chart.mag'), color: C.green, values: magnitudes }]} summary={magnitudes.map((v, k) => `k${k}: ${num(v)}`).join(', ')}
        table={{ head: ['k', t('chart.real'), t('chart.imag'), '|X[k]|', t('chart.phase')], rows: coefficients.map((c, k) => [k, num(Math.abs(c.re) < 1e-9 ? 0 : c.re, 3), num(Math.abs(c.im) < 1e-9 ? 0 : c.im, 3), num(magnitudes[k], 3), num(phases[k], 3)]) }} />}
    </>;
  }
  if (id === 'entropy') {
    const { counts } = r.entropy.chartData, m = r.entropy.metrics;
    return <>
      <BarChart title={t('chart.histogram')} xLabel={t('chart.digitAxis')} yLabel={t('chart.count')} height={H} labels={counts.map((_, d) => `${d}`)} yMax={Math.max(...counts)} digits={0} sets={[{ label: t('chart.count'), color: C.violet, values: counts }]}
        summary={counts.map((c, d) => `${d}: ${c}`).join(', ')} table={compact ? undefined : { head: ['d', t('chart.count'), 'p(d)'], rows: counts.map((c, d) => [d, c, num(c / 8, 3)]) }} />
      {!compact && <div className="bound"><b>{t('chart.bounds')}</b><div className="track"><i style={{ width: `${m.index}%` }} /></div><div className="ends"><span>0 {t('chart.bits')}</span><span>3 {t('chart.bits')}</span></div></div>}
    </>;
  }
  if (id === 'gradient') {
    const { z, loss } = r.gradient.chartData, a = r.gradient.metrics.target;
    const reach = Math.max(0.12, ...z.map(v => Math.abs(v - a))) * 1.12, f = (v: number) => (v - a) ** 2;
    const curve = Array.from({ length: 81 }, (_, i) => a - reach + (reach * 2 * i) / 80).map(v => [v, f(v)] as [number, number]);
    return <>
      <LineChart title={t('chart.objective')} xLabel={t('chart.zAxis')} yLabel={t('chart.fAxis')} height={H} x={[a - reach, a + reach]} y={[0, f(a + reach)]} summary={`z: ${num(z[0], 4)} → ${num(z[20], 4)}`}
        series={[{ label: 'f(z) = (z − a)²', color: C.green, points: curve }, { label: 'z₀ … z₂₀', color: C.terra, points: z.map(v => [v, f(v)]), dots: true, line: false }]} />
      {!compact && <LineChart title={t('chart.loss')} xLabel={t('chart.step')} yLabel={t('chart.lossAxis')} height={220} x={[0, 20]} xTicks={[0, 5, 10, 15, 20]} y={[0, Math.max(...loss) || 1]} summary={`${num(loss[0], 4)} → ${num(loss[20], 4)}`}
        series={[{ label: t('chart.loss'), color: C.violet, points: loss.map((v, i) => [i, v]), dots: true }]} table={{ head: ['t', 'z', 'f(z)'], rows: z.map((v, i) => [i, num(v, 6), num(loss[i], 6)]) }} />}
    </>;
  }
  if (id === 'monte-carlo') {
    const { counts, shares } = r['monte-carlo'].chartData, max = Math.max(...shares, ...PROBS);
    return <figure className="chart"><figcaption><b>{t('chart.outcomes')}</b><span className="legend"><span><i style={{ background: '#A9BDB5' }} />{t('chart.theory')}</span><span><i style={{ background: C.green }} />{t('chart.observed')}</span></span></figcaption>
      <div className="hbars">{shares.map((s, i) => <div key={i}><span>{t(`event.${i}`)}</span><span className="n">{num(s * 100, 1)}%{!compact && <small> / {num(PROBS[i] * 100)}%</small>}</span>
        <div className="pair" aria-hidden="true"><i style={{ width: `${(PROBS[i] / max) * 100}%`, background: '#A9BDB5' }} /><i style={{ width: `${(s / max) * 100}%`, background: C.green }} /></div></div>)}</div>
      {!compact && <details><summary>{t('ui.table')}</summary><div className="scroll"><table><thead><tr><th>{t('chart.outcomes')}</th><th>{t('chart.count')}</th><th>{t('chart.observed')}</th><th>{t('chart.theory')}</th></tr></thead><tbody>{counts.map((c, i) => <tr key={i}><td>{t(`event.${i}`)}</td><td>{num(c)}</td><td>{num(shares[i] * 100)}%</td><td>{num(PROBS[i] * 100)}%</td></tr>)}<tr><th>Σ</th><td>{num(p.n)}</td><td>100%</td><td>100%</td></tr></tbody></table></div></details>}
    </figure>;
  }
  const cells = r.fingerprint.chartData.cells;
  return <figure className="chart"><figcaption><b>{t('chart.grid')}</b></figcaption>
    <svg className="grid8" viewBox="0 0 8 8" role="img" aria-label={`${t('chart.grid')}. ${cells.map(c => c.toString(16)).join('')}`} shapeRendering="crispEdges">{cells.map((c, i) => <rect key={i} x={i % 8} y={Math.floor(i / 8)} width={1} height={1} fill={HEX16[c]} />)}</svg></figure>;
}
