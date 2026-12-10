import { formatNumber, t } from '../i18n/index.js'

/** The only place we explain evapotranspiration. Collapsed by default. */
export default function HowItWorks({ et0, kc, areaM2 }) {
  return (
    <details className="card how-card">
      <summary>{t('how.title')}</summary>
      <p>{t('how.p1')}</p>
      <p>{t('how.p2')}</p>
      <div className="formula">
        <code>{t('how.formula1')}</code>
        <code>{t('how.formula2')}</code>
      </div>
      {et0 != null && (
        <p className="small water-text">
          {t('how.todayEt0', { et0: formatNumber(et0, 2) })} × {formatNumber(kc, 2)} ×{' '}
          {formatNumber(areaM2, 1)} m² = {formatNumber(et0 * kc * areaM2)} L
        </p>
      )}
      <p>{t('how.p3')}</p>
      <p className="muted small">{t('how.p4')}</p>
    </details>
  )
}
