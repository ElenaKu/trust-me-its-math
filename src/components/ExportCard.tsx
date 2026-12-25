import { useEffect, useMemo, useState } from 'react';
import type { Params, Results, UserInput } from '../algorithms';
import { calculateDuo } from '../algorithms/duo';
import { summarize, type View } from '../content/summary';
import { renderCard, saveBlob, toBlob } from '../export/cardRenderer';
import { useI18n } from '../i18n';
export function ExportCard({ input, r, id, p, friend }: { input: UserInput; r: Results; id: View; p: Params; friend: UserInput | null }) {
  const i = useI18n(), { t } = i, [showName, setName] = useState(false), [showChart, setChart] = useState(false), [img, setImg] = useState(''), [blob, setBlob] = useState<Blob | null>(null), [msg, setMsg] = useState('');
  const sum = useMemo(() => summarize(input, r, id, p, i, friend), [input, r, id, p, i, friend]), duo = useMemo(() => (friend ? calculateDuo(input, friend) : null), [input, friend]);
  useEffect(() => {
    let live = true; setBlob(null); setMsg('');
    if (!sum) return;
    renderCard(sum, r, i, { showName, showChart }, duo).then(async c => { const b = await toBlob(c); if (live) { setImg(c.toDataURL()); setBlob(b); } }).catch(() => live && setMsg('cardFail'));
    return () => { live = false; };
  }, [sum, r, i, duo, showName, showChart]);
  const file = `statistically-spiritual-${id}.png`, shareData = blob && { files: [new File([blob], file, { type: 'image/png' })] };
  const canShare = import.meta.env.MODE !== 'embed' && !!shareData && !!navigator.canShare?.(shareData);
  const save = async () => { try { await saveBlob(blob!, file); setMsg('cardDone'); } catch { setMsg('cardFail'); } };
  return <section className="export" aria-label={t('ui.cardTitle')}>
    <div className="shot">{img && <img src={img} width={1080} height={1080} alt={t('ui.cardTitle')} />}</div>
    <div><h3>{t('ui.cardTitle')}</h3>
      {sum?.name && (input.name || friend?.name) && <label className="check"><input type="checkbox" checked={showName} onChange={e => setName(e.target.checked)} />{t('ui.cardName')}</label>}
      <label className="check"><input type="checkbox" checked={showChart} onChange={e => setChart(e.target.checked)} />{t('ui.cardChart')}</label>
      {showChart && <p className="warn">{t('ui.cardWarn')}</p>}
      <p className="small">{t('ui.cardNote')}</p>
      <div className="row"><button className="primary" disabled={!blob} onClick={save}>{t(blob ? 'ui.cardSave' : 'ui.cardBusy')}</button>
        {canShare && <button className="ghost" onClick={() => navigator.share(shareData!).catch(() => {})}>{t('ui.share')}</button>}</div>
      <p role="status" className={msg === 'cardFail' ? 'err' : 'small'}>{msg && t(`ui.${msg}`)}</p></div>
  </section>;
}
