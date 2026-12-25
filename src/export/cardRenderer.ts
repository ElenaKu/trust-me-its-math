import type { Results } from '../algorithms';
import type { DuoResult } from '../algorithms/duo';
import type { I18n } from '../i18n';
import { SITE, type Summary, type View } from '../content/summary';
import { C, HEX16 } from './palette';
export interface CardOptions { showName: boolean; showChart: boolean }
const S = 1080, M = 112, W = S - 2 * M;
const DISPLAY = '"Fraunces Variable", "Literata Variable", "Inter Variable", system-ui, sans-serif';
const SANS = '"Inter Variable", system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';

function wrap(g: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []; let line = '';
  for (let word of text.split(/\s+/)) {
    while (g.measureText(word).width > width) { // a single unbroken string, e.g. a long nickname
      let n = word.length; while (n > 1 && g.measureText(word.slice(0, n)).width > width) n--;
      if (n > 1 && /[，。、：；？！”）]/.test(word[n])) n--; // never start a line with closing punctuation
      if (line) { lines.push(line); line = ''; }
      lines.push(word.slice(0, n)); word = word.slice(n);
    }
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  return line ? [...lines, line] : lines;
}
/** Shrinks the type until the whole text fits, so nothing is ever cut off. Returns the bottom y. */
function fit(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, weight: number, max: number, lh: number, family = SANS) {
  for (let size = max; ; size -= 2) {
    g.font = `${weight} ${size}px ${family}`;
    const lines = wrap(g, text, w);
    if (lines.length * size * lh <= h || size <= 16) { lines.forEach((l, i) => g.fillText(l, x, y + size * (0.95 + i * lh))); return y + lines.length * size * lh; }
  }
}
/** Decorative wave. Identical on every card, so it carries no personal information. */
function motif(g: CanvasRenderingContext2D, y: number, h: number) {
  [[C.green, 1, 1], [C.terra, 2, 0.6], [C.violet, 3, 0.36]].forEach(([color, f, amp]) => {
    g.beginPath(); g.strokeStyle = color as string; g.lineWidth = 7;
    for (let x = 0; x <= S; x += 4) g.lineTo(x, y + h / 2 + Math.sin((x / S) * Math.PI * 2 * (f as number) + (f as number)) * (h / 2 - 8) * (amp as number));
    g.stroke();
  });
}
function detail(g: CanvasRenderingContext2D, r: Results, id: View, y: number, h: number, duo: DuoResult | null) {
  g.direction = 'ltr'; g.textAlign = 'left';
  const bars = (v: number[], labels: string[], second?: number[]) => {
    const max = Math.max(...v, ...(second ?? [])) || 1, step = W / v.length;
    v.forEach((q, i) => {
      const w = step * (second ? 0.36 : 0.66), x = M + i * step;
      if (second) { g.fillStyle = C.theory; const k = (second[i] / max) * (h - 40); g.fillRect(x, y + h - 40 - k, w, k); }
      g.fillStyle = C.green; const k = (q / max) * (h - 40); g.fillRect(x + (second ? w : 0), y + h - 40 - k, w, k);
      g.fillStyle = C.soft; g.font = `400 24px ${MONO}`; g.fillText(labels[i], x, y + h - 6);
    });
  };
  if (id === 'fourier' || id === 'full') bars(r.fourier.chartData.magnitudes, r.fourier.chartData.magnitudes.map((_, k) => `${k}`));
  if (id === 'duo' && duo) {
    g.strokeStyle = C.line; g.lineWidth = 2; g.strokeRect(M, y, W, h);
    [duo.a, duo.b].forEach((v, n) => { g.beginPath(); g.strokeStyle = n ? C.terra : C.green; g.lineWidth = 8; g.lineJoin = 'round'; v.forEach((q, k) => g.lineTo(M + 14 + (k / 7) * (W - 28), y + h - 14 - (q / 9) * (h - 28))); g.stroke(); });
  }
  if (id === 'entropy') bars(r.entropy.chartData.counts, r.entropy.chartData.counts.map((_, k) => `${k}`));
  if (id === 'monte-carlo') bars(r['monte-carlo'].chartData.shares, r['monte-carlo'].chartData.shares.map(s => `${Math.round(s * 100)}%`), [0.4, 0.25, 0.2, 0.15]);
  if (id === 'gradient') {
    const l = r.gradient.chartData.loss, max = Math.max(...l) || 1;
    g.strokeStyle = C.line; g.lineWidth = 2; g.strokeRect(M, y, W, h);
    g.beginPath(); g.strokeStyle = C.green; g.lineWidth = 7;
    l.forEach((v, i) => g.lineTo(M + (i / (l.length - 1)) * W, y + h - 8 - (v / max) * (h - 16))); g.stroke();
  }
  if (id === 'fingerprint') { const s = h / 8; r.fingerprint.chartData.cells.forEach((c, i) => { g.fillStyle = HEX16[c]; g.fillRect(M + (i % 8) * s, y + Math.floor(i / 8) * s, s + 0.5, s + 0.5); }); }
}
export async function renderCard(s: Summary, r: Results, i: I18n, o: CardOptions, duo: DuoResult | null) {
  await Promise.all([600, 700, 800].map(w => document.fonts.load(`${w} 40px "Inter Variable"`, 'AaЯя')).concat(document.fonts.load('800 40px "Fraunces Variable"', 'Aa'), document.fonts.load('800 40px "Literata Variable"', 'Яя'), document.fonts.load('400 24px "IBM Plex Mono"')));
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!, rtl = i.dir === 'rtl', X = rtl ? S - M : M;
  const tall = ['ar', 'hi', 'bn', 'zh'].includes(i.lang); // scripts that need more line height
  c.lang = i.lang; const align = () => { g.direction = i.dir; g.textAlign = rtl ? 'right' : 'left'; };
  const box = (x: number, y: number, w: number, h: number, q: number) => { g.beginPath(); g.roundRect(x, y, w, h, q); };
  g.fillStyle = C.lemon; g.fillRect(0, 0, S, S);
  ([[C.pink, 980, 60, 330], [C.mint, 60, 1060, 230]] as [string, number, number, number][]).forEach(([f, x, y, q]) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); });
  g.fillStyle = 'rgba(42,31,51,.13)'; for (let x = 16; x < S; x += 36) for (let y = 16; y < S; y += 36) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
  g.fillStyle = C.ink; g.font = `800 44px ${SANS}`; align(); g.fillText('Trust Me, It’s Math', rtl ? S - 66 : 66, 98);
  g.fillStyle = C.ink; box(72, 154, 960, 788, 44); g.fill();
  g.fillStyle = '#fff'; box(56, 138, 960, 788, 44); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 8; g.stroke();
  g.fillStyle = C.brand; let y = fit(g, s.title, X, 176, W, 48, 800, 36, 1.2);
  if (o.showName && s.name) { g.fillStyle = C.ink; y = fit(g, s.name, X, y + 4, W, 80, 700, 36, 1.2); }
  g.fillStyle = C.ink; y = fit(g, s.value, X, y + 14, W, 160, 800, tall ? 100 : 128, tall ? 1.35 : 1.12, DISPLAY);
  g.fillStyle = C.soft; y = fit(g, s.label, X, y + 4, W, 46, 600, 32, 1.2);
  const bottom = o.showChart ? 650 : 730;
  g.fillStyle = C.ink; fit(g, s.text, X, y + 26, W, bottom - y - 26, 700, 56, tall ? 1.35 : 1.22, DISPLAY);
  if (o.showChart) detail(g, r, s.id, 672, 226, duo); else { g.save(); box(60, 142, 952, 780, 40); g.clip(); motif(g, 744, 160); g.restore(); }
  g.fillStyle = C.ink; g.font = `700 30px ${SANS}`; align(); g.fillText(SITE, rtl ? S - 66 : 66, 1016);
  return c;
}
export const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('PNG failed'))), 'image/png'));
type Host = { use(n: 'downloads'): Promise<{ save(f: { filename: string; data: Blob }): Promise<unknown> } | null> };
export async function saveBlob(blob: Blob, filename: string) {
  if (import.meta.env.MODE === 'embed') { // sandboxed preview: the host saves the file
    const d = await (window as unknown as { claude?: Host }).claude?.use('downloads');
    if (!d) throw new Error('downloads unavailable');
    await d.save({ filename, data: blob }); return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
