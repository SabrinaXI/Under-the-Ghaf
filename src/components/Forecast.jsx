import { formatDay, formatNumber, t } from '../i18n/index.js'
import { roundMinutes } from '../lib/waterEngine.js'

/** 7-day list: minutes and litres per palm per day, with a simple bar. */
export default function Forecast({ plan }) {
  const max = Math.max(...plan.map((d) => d.minutes ?? 0), 1)
  const weekLitres = plan.reduce((sum, d) => sum + (d.litres ?? 0), 0)

  return (
    <section className="card">
      <h2 className="card-title">{t('week.title')}</h2>
      <p className="muted small">{t('week.subtitle')}</p>
      <ol className="week-list">
        {plan.map((d, i) => {
          const minutes = roundMinutes(d.minutes)
          const label = i === 0 ? t('week.today') : i === 1 ? t('week.tomorrow') : formatDay(d.date)
          return (
            <li key={d.date} className={`week-row${i === 0 ? ' is-today' : ''}`}>
              <span className="week-day">
                {label}
                {i < 2 && <span className="muted small week-date">{formatDay(d.date)}</span>}
              </span>
              <span className="week-bar" aria-hidden="true">
                <span style={{ width: `${((d.minutes ?? 0) / max) * 100}%` }} />
              </span>
              <span className="week-values">
                <strong className="week-min">
                  {minutes === null ? '–' : formatNumber(minutes)} <small>{t('setup.minutes')}</small>
                </strong>
                <span className="water-text small">
                  {t('week.litresShort', { litres: formatNumber(d.litres) })}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      <p className="week-total">{t('week.weekTotal', { litres: formatNumber(weekLitres) })}</p>
    </section>
  )
}
