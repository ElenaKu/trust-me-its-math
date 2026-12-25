import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { C } from '../export/palette';
export interface Series { label: string; color: string; points: [number, number][]; line?: boolean; dots?: boolean; dash?: string }
interface Table { head: string[]; rows: (string | number)[][] }
interface Base { title: string; xLabel: string; yLabel: string; height?: number; summary: string; table?: Table; children?: ReactNode }

export function DataTable({ head, rows }: Table) {
  return <div className="scroll" tabIndex={0}><table><thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
}
export const ticks = (min: number, max: number, n = 5) => {
  const raw = (max - min) / n || 1, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(s => s * mag).find(s => s >= raw * 0.999)!;
  const out: number[] = []; for (let i = Math.ceil(min / step - 1e-9); i * step <= max + step * 1e-6; i++) out.push(i * step);
  return out;
};
function useWidth() {
  const ref = useRef<HTMLDivElement>(null), [w, set] = useState(320);
  useEffect(() => { const el = ref.current!, ro = new ResizeObserver(() => set(Math.max(200, el.clientWidth))); set(el.clientWidth || 320); ro.observe(el); return () => ro.disconnect(); }, []);
  return [ref, w] as const;
}
function Frame({ title, xLabel, yLabel, summary, table, legend, width, h, refEl, children, note }: Base & { legend: [string, string][]; width: number; h: number; refEl: React.RefObject<HTMLDivElement | null>; note?: ReactNode }) {
  const { t } = useI18n();
  return <figure className="chart">
    <figcaption><b>{title}</b>{legend.length > 1 && <span className="legend">{legend.map(([l, c]) => <span key={l}><i style={{ background: c }} />{l}</span>)}</span>}</figcaption>
    <div ref={refEl}><svg width={width} height={h} role="img" aria-label={`${title}. ${summary}`}>
      <text x={0} y={12} className="ax">{yLabel}</text>{children}<text x={width - 2} y={h - 4} textAnchor="end" className="ax">{xLabel}</text>
    </svg></div>{note}
    {table && <details><summary>{t('ui.table')}</summary><DataTable {...table} /></details>}
  </figure>;
}
export function LineChart(p: Base & { series: Series[]; x: [number, number]; y: [number, number]; xTicks?: number[] }) {
  const [ref, w] = useWidth(), { num } = useI18n(), h = p.height ?? 250;
  const yt = ticks(p.y[0], p.y[1]), dec = Math.max(2, yt[1] - yt[0] > 0 ? Math.ceil(-Math.log10(yt[1] - yt[0])) : 2), lab = yt.map(v => num(v, Math.min(dec, 6))), L = Math.max(...lab.map(s => s.length)) * 7.6 + 12, R = 12, T = 24, B = 40;
  const sx = (v: number) => L + ((v - p.x[0]) / (p.x[1] - p.x[0] || 1)) * (w - L - R), sy = (v: number) => h - B - ((v - p.y[0]) / (p.y[1] - p.y[0] || 1)) * (h - T - B);
  const xt = p.xTicks ?? ticks(p.x[0], p.x[1], w < 420 ? 3 : 6);
  return <Frame {...p} width={w} h={h} refEl={ref} legend={p.series.map(s => [s.label, s.color])}>
    {yt.map((v, i) => <g key={i}><line x1={L} x2={w - R} y1={sy(v)} y2={sy(v)} stroke={C.line} /><text x={L - 7} y={sy(v) + 4} textAnchor="end" className="tick">{lab[i]}</text></g>)}
    {xt.map((v, i) => <text key={i} x={sx(v)} y={h - B + 17} textAnchor="middle" className="tick">{num(v)}</text>)}
    {p.series.map(s => <g key={s.label}>
      {s.line !== false && <polyline points={s.points.map(([a, b]) => `${sx(a)},${sy(b)}`).join(' ')} fill="none" stroke={s.color} strokeWidth={3.5} strokeDasharray={s.dash} strokeLinejoin="round" />}
      {s.dots && s.points.map(([a, b], i) => <circle key={i} cx={sx(a)} cy={sy(b)} r={4.5} fill={s.color} stroke={C.ink} strokeWidth={1.8} />)}</g>)}
  </Frame>;
}
export function BarChart(p: Base & { labels: string[]; sets: { label: string; color: string; values: number[] }[]; yMax: number; muted?: (i: number) => boolean; highlight?: number | null; digits?: number }) {
  const [ref, w] = useWidth(), { num } = useI18n(), h = p.height ?? 250, L = 30, R = 4, T = 32, B = 40;
  const yt = ticks(0, p.yMax).filter(v => (p.digits === 0 ? Number.isInteger(v) : true)), sy = (v: number) => h - B - (v / (p.yMax || 1)) * (h - T - B), step = (w - L - R) / p.labels.length, bw = Math.min(64, step * 0.72) / p.sets.length;
  return <Frame {...p} width={w} h={h} refEl={ref} legend={p.sets.map(s => [s.label, s.color])}>
    {yt.map(v => <g key={v}><line x1={L} x2={w - R} y1={sy(v)} y2={sy(v)} stroke={C.line} /><text x={L - 7} y={sy(v) + 4} textAnchor="end" className="tick">{num(v)}</text></g>)}
    {p.labels.map((l, i) => { const cx = L + step * (i + 0.5); return <g key={i}>
      {p.sets.map((s, j) => { const v = s.values[i], x = cx + (j - p.sets.length / 2) * bw; return <g key={j} opacity={p.muted?.(i) ? 0.22 : 1}>
        <rect x={x + 1} width={Math.max(2, bw - 2)} y={sy(v)} height={Math.max(0, h - B - sy(v))} fill={p.highlight === i ? C.terra : s.color} stroke={C.ink} strokeWidth={1.5} />
        {v > 1e-9 && step > 30 && <text x={x + bw / 2} y={sy(v) - 5} textAnchor="middle" className="val">{num(v, p.digits ?? 1)}</text>}</g>; })}
      <text x={cx} y={h - B + 17} textAnchor="middle" className="tick">{l}</text></g>; })}
  </Frame>;
}
