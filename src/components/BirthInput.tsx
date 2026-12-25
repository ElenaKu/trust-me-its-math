import { useState } from 'react';
import { ALGORITHMS, type UserInput } from '../algorithms';
import { parseDate, type DateError } from '../algorithms/date';
import type { View } from '../content/summary';
import { useI18n } from '../i18n';
export interface Draft { day: string; month: string; year: string; name: string; algo: View }
export const EMPTY: Draft = { day: '', month: '', year: '', name: '', algo: 'fourier' };
export function AlgorithmPicker({ value, onChange, name }: { value: View; onChange: (v: View) => void; name: string }) {
  const { t } = useI18n();
  return <div className="chips algos">{([...ALGORITHMS, 'full', 'duo'] as View[]).map(a => <label key={a}><input type="radio" name={name} value={a} checked={value === a} onChange={() => onChange(a)} /><span>{a === 'full' ? t('ui.fullAnalysis') : a === 'duo' ? t('duo.tab') : t(`algo.${a}.tab`)}</span></label>)}</div>;
}
/** Validation shared by the main form and the friend form. Returns null and shows messages when something is wrong. */
export function useDateForm(draft: Draft) {
  const [err, setErr] = useState<DateError | null>(null), [nameErr, setNameErr] = useState(false);
  const check = (prefix = ''): UserInput | null => {
    const d = parseDate(draft.day, draft.month, draft.year), long = [...draft.name.trim()].length > 80;
    setNameErr(long);
    if ('error' in d) { setErr(d.error); document.getElementById(`${prefix}day`)?.focus(); return null; }
    return long ? null : { birthDate: d.iso, name: draft.name.trim() || undefined };
  };
  return { err, setErr, nameErr, setNameErr, check };
}
export function DateFields({ prefix = '', legend, nameLabel, draft, setDraft, form }: { prefix?: string; legend: string; nameLabel: string; draft: Draft; setDraft: (d: Draft) => void; form: ReturnType<typeof useDateForm> }) {
  const { t, months, monthsLong } = useI18n(), { err, setErr, nameErr, setNameErr } = form;
  const set = (k: keyof Draft) => (v: string) => { setDraft({ ...draft, [k]: v }); setErr(null); if (k === 'name') setNameErr([...v].length > 80); };
  const num = (k: 'day' | 'year', len: number) => ({ id: prefix + k, inputMode: 'numeric' as const, autoComplete: 'off', maxLength: len, dir: 'ltr' as const, value: draft[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k)(e.target.value.replace(/\D/g, '')), 'aria-invalid': !!err, 'aria-describedby': `${prefix}date-err` });
  return <><fieldset><legend>{legend}</legend>
      <div className="dy"><label htmlFor={`${prefix}day`}>{t('ui.day')}<input {...num('day', 2)} placeholder="17" /></label><label htmlFor={`${prefix}year`}>{t('ui.year')}<input {...num('year', 4)} placeholder="1990" /></label></div>
      <div className="chips months" role="radiogroup" aria-label={t('ui.month')}>{months.map((m, i) => <label key={i}><input type="radio" name={`${prefix}month`} value={i + 1} aria-label={monthsLong[i]} checked={draft.month === `${i + 1}`} onChange={() => set('month')(`${i + 1}`)} /><span>{m}</span></label>)}</div>
      <p id={`${prefix}date-err`} className="err" role="alert">{err && t(`ui.err_${err}`)}</p></fieldset>
    <label htmlFor={`${prefix}name`} className="nm">{nameLabel}<input id={`${prefix}name`} dir="auto" autoComplete="off" value={draft.name} onChange={e => set('name')(e.target.value)} aria-invalid={nameErr} aria-describedby={`${prefix}name-err`} /></label>
    <p id={`${prefix}name-err`} className="err" role="alert">{nameErr && t('ui.err_name')}</p></>;
}
export function BirthInput({ draft, setDraft, onSubmit, onExample }: { draft: Draft; setDraft: (d: Draft) => void; onSubmit: (i: UserInput, v: View) => void; onExample: () => void }) {
  const { t } = useI18n(), form = useDateForm(draft);
  return <form className="form" noValidate onSubmit={e => { e.preventDefault(); const i = form.check(); if (i) onSubmit(i, draft.algo); }}>
    <DateFields legend={t('ui.birth')} nameLabel={t('ui.name')} draft={draft} setDraft={setDraft} form={form} />
    <fieldset><legend>{t('ui.algorithm')}</legend><AlgorithmPicker name="algo" value={draft.algo} onChange={v => setDraft({ ...draft, algo: v })} /></fieldset>
    <div className="row"><button className="primary">{t('ui.calculate')}</button><button type="button" className="ghost" onClick={onExample}>{t('ui.example')}</button></div>
    <p className="small">{t('ui.privacyLine')}</p>
  </form>;
}
