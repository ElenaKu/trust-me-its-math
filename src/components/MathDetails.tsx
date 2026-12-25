import type { AlgorithmId, Params, Results, UserInput } from '../algorithms';
import { ddmmyyyy, digitsOf } from '../algorithms/date';
import { fingerprintInput } from '../algorithms/fingerprint';
import { useI18n } from '../i18n';
const FORMULA: Record<AlgorithmId, string> = {
  fourier: 'X[k] = Σ x[n] · e^(−2πi·k·n/N),  n = 0…N−1,  N = 8\nx[n] = (1/N) · Σ X[k] · e^(2πi·k·n/N)',
  entropy: 'H = −Σ p(d) · log₂ p(d),  p(d) = count(d) / 8\nindex = H / log₂ 8 · 100%',
  gradient: 'f(z) = (z − a)²,  a = mean(x) / 9\nz(t+1) = z(t) − 2η · (z(t) − a),  z(0) = 0.5',
  'monte-carlo': 'seed = FNV-1a₃₂(DDMMYYYY + "|monte-carlo|v1")\nu = Mulberry32(seed)\n[0, .40)  [.40, .65)  [.65, .85)  [.85, 1)',
  fingerprint: 'hash = SHA-256(UTF-8(text))\ncell[i] = palette[hex digit i],  i = 0…63',
};
export function MathDetails({ id, input, r, p }: { id: AlgorithmId; input: UserInput; r: Results; p: Params }) {
  const { t, num } = useI18n(), x = digitsOf(input.birthDate), f = r.fourier.metrics, g = r.gradient.metrics, e = r.entropy.metrics;
  const raw = {
    fourier: `x = [${x.join(', ')}]\nc = ${p.cutoff}\nX[0] = ${num(f.dc)},  X[0]/N = ${num(f.mean, 4)}\nmax |X[k]| = ${num(f.peakMagnitude, 6)}`,
    entropy: `x = [${x.join(', ')}]\nH = ${num(e.bits, 9)}\nH / 3 = ${num(e.index, 4)}%`,
    gradient: `x = [${x.join(', ')}]\na = ${num(g.target, 6)}\nη = ${num(p.eta)},  1 − 2η = ${num(1 - 2 * p.eta)}\nz(20) = ${num(g.finalZ, 9)}`,
    'monte-carlo': `"${ddmmyyyy(input.birthDate)}|monte-carlo|v1"\nseed = ${r['monte-carlo'].metrics.seed}\nN = ${p.n}`,
    fingerprint: `"${fingerprintInput(input)}"`,
  }[id];
  return <details className="math"><summary>{t('ui.math')}</summary><p>{t(`math.${id}`)}</p><h4>{t('ui.formula')}</h4><pre>{FORMULA[id]}</pre><h4>{t('ui.input')}</h4><pre className="wrap">{raw}</pre><p className="small">{t(`note.${id}`)}</p></details>;
}
