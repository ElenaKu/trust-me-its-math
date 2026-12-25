import { createContext, useContext } from 'react';
// The ten languages with the most speakers (first plus second language), in that order.
export const LANGS = { en: 'English', zh: '中文', hi: 'हिन्दी', es: 'Español', ar: 'العربية', fr: 'Français', bn: 'বাংলা', pt: 'Português', ru: 'Русский', id: 'Bahasa Indonesia' } as const;
export type Lang = keyof typeof LANGS;
export const LANG_IDS = Object.keys(LANGS) as Lang[];
const files = import.meta.glob<Record<string, unknown>>('./*.json', { eager: true, import: 'default' });
export const DICT = Object.fromEntries(LANG_IDS.map(l => [l, files[`./${l}.json`]])) as Record<Lang, Record<string, unknown>>;
export const isLang = (s: string): s is Lang => s in LANGS;
export function detectLang(wanted: readonly string[] = navigator.languages ?? []): Lang {
  for (const w of wanted) { const l = w.toLowerCase().split('-')[0]; if (isLang(l)) return l; }
  return 'en';
}
export function makeI18n(lang: Lang) {
  // Latin digits everywhere, so numbers match the formulas and charts.
  const locale = `${lang === 'zh' ? 'zh-CN' : lang === 'pt' ? 'pt-BR' : lang}-u-nu-latn`, dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';
  const t = (path: string, vars: Record<string, string | number> = {}) => {
    const [ns, ...rest] = path.split('.');
    let v = (DICT[lang] as Record<string, unknown>)[ns];
    // Verdict ids contain dots themselves, so that namespace is a flat map.
    v = ns === 'verdicts' ? (v as Record<string, string>)[rest.join('.')] : rest.reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], v);
    if (typeof v !== 'string') throw new Error(`Missing text: ${lang} ${path}`);
    return v.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
  };
  const num = (v: number, digits = 2) => {
    const a = Math.abs(v);
    if (a !== 0 && (a >= 1e6 || a < 0.5 * 10 ** -Math.max(digits, 4))) {
      const [m, e] = v.toExponential(2).split('e');
      const sup = [...e.replace('+', '')].map(c => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])).join('');
      const s = `${new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(+m)} × 10${sup}`;
      return dir === 'rtl' ? `\u2066${s}\u2069` : s;
    }
    const min = a !== 0 && a < 0.5 * 10 ** -digits ? 4 : digits;
    return new Intl.NumberFormat(locale, { maximumFractionDigits: min }).format(Object.is(v, -0) ? 0 : v);
  };
  const months = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2000, m, 15)).replace('.', ''));
  const monthsLong = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, m, 15)));
  return { lang, dir, t, num, months, monthsLong };
}
export type I18n = ReturnType<typeof makeI18n>;
export const I18nContext = createContext<I18n>(makeI18n('en'));
export const useI18n = () => useContext(I18nContext);
