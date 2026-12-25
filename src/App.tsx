import { useEffect, useMemo, useRef, useState } from 'react';
import { ALGORITHMS, calculateAll, DEFAULTS, type AlgorithmId, type Params, type Results, type UserInput } from './algorithms';
import { detectLang, I18nContext, isLang, LANG_IDS, LANGS, makeI18n, useI18n, type Lang } from './i18n';
import { BirthInput, EMPTY, type Draft } from './components/BirthInput';
import { AlgorithmChart } from './components/AlgorithmChart';
import { Metrics, ResultCard } from './components/ResultCard';
import { joke, type View } from './content/summary';
type Page = 'home' | 'algorithms' | 'about' | 'result';
const EMBED = import.meta.env.MODE === 'embed';
// Page addresses never contain anything the visitor typed.
const href = (lang: Lang, p: Page) => (EMBED ? `#${p}` : `${import.meta.env.BASE_URL}${lang}/${p === 'home' ? '' : p === 'result' ? '#result' : `${p}/`}`);
const PAGES: string[] = ['home', 'algorithms', 'about', 'result'];
/** "/" picks the browser language; "/es/about/" and so on are explicit. */
function readRoute(): { page: Page; lang: Lang | null } {
  const [a = '', b = ''] = EMBED ? [] : location.pathname.slice(import.meta.env.BASE_URL.length - 1).split('/').filter(Boolean), s = location.hash.slice(1) || b;
  return { page: (PAGES.includes(s) ? s : 'home') as Page, lang: isLang(a) ? a : null };
}
const SAMPLE: UserInput = { birthDate: '1988-03-14', name: 'Ada Sample' }, SAMPLE_FRIEND: UserInput = { birthDate: '1991-10-26', name: 'Max Sample' };
function useResults(input: UserInput | null, p: Params) {
  const [r, set] = useState<{ r: Results; input: UserInput; p: Params } | null>(null);
  useEffect(() => { let live = true; if (input) calculateAll(input, p).then(v => live && set({ r: v, input, p })); else set(null); return () => { live = false; }; }, [input, p]);
  return r;
}
function Sample() {
  const i = useI18n(), { t } = i, s = useResults(SAMPLE, DEFAULTS);
  return <aside className="sample"><p className="small">{SAMPLE.name}</p>{s && <><AlgorithmChart id="fourier" r={s.r} p={s.p} compact /><blockquote>{joke(SAMPLE, 'fourier', i)}</blockquote></>}
    <span className="sticker s1" aria-hidden="true"><b>k = 1</b></span><span className="sticker s2" aria-hidden="true">p &gt;<b>0.05</b></span></aside>;
}
const TICKER = [54, 3, 44, 16, 55, 30, 22, 48, 11, 40, 9, 26];
/** Decorative strip of jokes; the list is doubled so the loop has no seam. */
function Ticker() {
  const { t, lang } = useI18n(), run = [...TICKER, ...TICKER];
  return <div className="ticker" dir="ltr" aria-hidden="true"><div className="ticker-run" key={lang}>{run.map((n, k) => <span key={k}><bdi>{t(`jokes.${n}`)}</bdi><i>✳</i></span>)}</div></div>;
}
/** Marks the second half of the headline. */
const Headline = ({ text }: { text: string }) => { const m = text.match(/^(.+?[.।。，])\s*(.+)$/); return m ? <>{m[1]} <mark>{m[2]}</mark></> : <>{text}</>; };
const Glyph = ({ id }: { id: AlgorithmId }) => <svg viewBox="0 0 120 60" aria-hidden="true">{{
  fourier: <path d="M0 30C10 2 20 2 30 30S50 58 60 30 80 2 90 30s20 28 30 0" />,
  entropy: <path d="M8 60V40M23 60V12M38 60V30M53 60V52M68 60V6M83 60V34M98 60V46M113 60V22" strokeWidth={9} />,
  gradient: <><path d="M5 4Q60 110 115 4" /><g className="dots"><circle cx="18" cy="24" r="5" /><circle cx="33" cy="42" r="5" /><circle cx="46" cy="53" r="5" /></g></>,
  'monte-carlo': <g className="dots">{[[12, 14], [28, 40], [41, 9], [52, 30], [60, 50], [72, 17], [80, 38], [95, 10], [104, 47], [112, 26], [20, 54], [88, 54]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" />)}</g>,
  fingerprint: <g className="cells">{[0, 1, 3, 4, 6, 9, 10, 12, 15, 16, 17, 19, 22, 23, 25, 26, 29, 31].map(n => <rect key={n} x={(n % 8) * 15} y={Math.floor(n / 8) * 15} width="15" height="15" />)}</g>,
}[id]}</svg>;
export function App() {
  const [lang, setLang] = useState<Lang>(() => readRoute().lang ?? detectLang()), i18n = useMemo(() => makeI18n(lang), [lang]), { t } = i18n;
  const [page, setPage] = useState<Page>(() => readRoute().page), [draft, setDraft] = useState<Draft>(EMPTY), [input, setInput] = useState<UserInput | null>(null), [isEx, setEx] = useState(false), [friend, setFriend] = useState<UserInput | null>(null);
  const [id, setId] = useState<View>('fourier'), [p, setP] = useState<Params>(DEFAULTS), res = useResults(input, p), first = useRef(true);
  useEffect(() => { const f = () => { const r = readRoute(); setPage(r.page); if (r.lang) setLang(r.lang); }; addEventListener('popstate', f); addEventListener('hashchange', f); return () => { removeEventListener('popstate', f); removeEventListener('hashchange', f); }; }, []);
  useEffect(() => { const h = document.documentElement; h.lang = lang; h.dir = i18n.dir; if (!EMBED) document.title = `Trust Me, It’s Math: ${t('ui.heroSub')}`; document.querySelector('.langs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [lang, i18n, t]);
  const shown: Page = page === 'result' && !input ? 'home' : page;
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }); }, [shown]);
  const go = (to: Page, l = lang) => { if (EMBED) location.hash = to; else history.pushState(null, '', href(l, to)); setPage(to); setLang(l); };
  const link = (to: Page, label: string, cls?: string) => <a href={href(lang, to)} className={cls} aria-current={shown === to ? 'page' : undefined} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to); }}>{label}</a>;
  const run = (i: UserInput, v: View, ex = false) => { setInput(i); setId(v); setP(DEFAULTS); setEx(ex); setFriend(ex ? SAMPLE_FRIEND : null); go('result'); };
  const example = (v: View = 'fourier') => run(SAMPLE, v, true);
  const reset = () => { setInput(null); setDraft(EMPTY); setP(DEFAULTS); setEx(false); setFriend(null); go('home'); };
  const catalog = <section className="catalog"><div className="wide"><h2>{t('ui.catalogTitle')}</h2><p>{t('ui.catalogSub')}</p><div className="cards">{ALGORITHMS.map(a => <button key={a} onClick={() => { if (input && !isEx) { setId(a); go('result'); } else example(a); }}><Glyph id={a} /><b>{t(`algo.${a}.name`)}</b><span>{t(`algo.${a}.short`)}</span><small>{t('ui.chartKind')}: {t(`algo.${a}.chart`)}</small></button>)}</div><button className="duoband" onClick={() => { if (input && !isEx) { setId('duo'); go('result'); } else example('duo'); }}><svg viewBox="0 0 240 60" aria-hidden="true"><path d="M0 30C20 0 40 0 60 30S100 60 120 30 160 0 180 30s40 30 60 0" /><path d="M0 40C25 5 50 5 70 34S110 55 130 24 165 10 185 36s35 20 55-14" /></svg><span><b>{t('duo.title')}</b>{t('duo.lead')}</span></button></div></section>;
  return <I18nContext.Provider value={i18n}>
    <header><div className="wide">{link('home', 'Trust Me, It’s Math', 'logo')}<nav>{link('algorithms', t('ui.navAlgorithms'))}{link('about', t('ui.navAbout'))}</nav></div>
      <nav className="langs" dir="ltr" aria-label={t('ui.language')}><div className="wide">{LANG_IDS.map(l => <a key={l} href={href(l, shown)} lang={l} hrefLang={l} data-lang={l} aria-current={lang === l || undefined} onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (EMBED) setLang(l); else go(shown, l); }}>{LANGS[l]}</a>)}</div></nav></header>
    <div className="page">
      {shown === 'home' && <main><div className="hero"><div className="wide"><div className="intro"><p className="kicker">{t('ui.footer')}</p><h1 tabIndex={-1}><Headline text={t('ui.heroTitle')} /></h1><p className="lead">{t('ui.heroSub')}</p></div><BirthInput draft={draft} setDraft={setDraft} onSubmit={run} onExample={() => example(draft.algo)} /><Sample /></div></div><Ticker />{catalog}</main>}
      {shown === 'algorithms' && <main><h1 className="sr" tabIndex={-1}>{t('ui.navAlgorithms')}</h1>{catalog}</main>}
      {shown === 'about' && <main className="wide about"><h1 tabIndex={-1}>{t('ui.aboutTitle')}</h1><p className="lead">{t('about.p1')}</p><p>{t('about.p2')}</p><p>{t('about.p3')}</p><h2>{t('about.h4')}</h2><p>{t('about.p4')}</p><h2>{t('about.h5')}</h2><p>{t('about.p5')}</p></main>}
      {shown === 'result' && (res ? <ResultCard input={res.input} r={res.r} id={id} setId={setId} p={res.p} setP={setP} onReset={reset} friend={friend} setFriend={setFriend} /> : <main className="wide" aria-busy="true" />)}
    </div>
    <footer><div className="wide"><p className="big">{t('ui.footer2')}</p><p><b>{t('ui.disclaimer')}.</b> {t('ui.tagline')}</p></div></footer>
  </I18nContext.Provider>;
}
