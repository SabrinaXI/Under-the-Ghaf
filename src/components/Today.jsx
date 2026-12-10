import { formatNumber, t, whyText } from '../i18n/index.js'
import { explainToday, roundMinutes } from '../lib/waterEngine.js'
import { useCountUp } from '../hooks/useCountUp.js'
import { DropIcon, ThermoIcon, WindIcon } from './Illustrations.jsx'
import { GhafBuddy } from './Scenes.jsx'

/**
 * The hero of the app: "Water each palm for X minutes today".
 * `day` is today's entry from dailyPlan().
 */
export default function Today({ day, yesterday, weekAvgEt0, settings }) {
  const minutes = roundMinutes(day.minutes)
  const diff = minutes - roundMinutes(settings.currentMinutes)
  const farmLitres = day.litres * settings.palms
  const explanation = explainToday(day, yesterday, weekAvgEt0)
  const shown = Math.round(useCountUp(minutes))
  // The buddy is happy when we save water, thirsty when palms need more.
  const mood = diff < 0 ? 'happy' : diff > 0 ? 'thirsty' : 'calm'

  return (
    <>
      <section className="card today-card" aria-labelledby="today-heading">
        <div className="today-top">
          <span className="pill pill-sun" id="today-heading">
            {t('today.label')}
          </span>
          <div className="buddy-wrap">
            <span className="buddy-says">{t(`today.buddy.${mood}`)}</span>
            <GhafBuddy mood={mood} className="today-badge" />
          </div>
        </div>
        <p className="today-lead">{t('today.waterEach')}</p>
        <p className="today-number">
          <span className="big-number" aria-label={formatNumber(minutes)}>
            {formatNumber(shown)}
          </span>
          <span className="big-unit">
            {minutes === 1 ? t('today.minute') : t('today.minutes')}
            <br />
            {t('today.today')}
          </span>
        </p>
        <p className="today-litres">
          <DropIcon className="icon icon-sm water-text" />
          {t('today.litres', { litres: formatNumber(day.litres) })}
        </p>
        <p className="today-farm muted">
          {t('today.farmTotal', { litres: formatNumber(farmLitres), palms: formatNumber(settings.palms) })}
        </p>
        <div className={`today-compare ${diff < 0 ? 'good' : diff > 0 ? 'warn' : ''}`}>
          <span>{t('today.vsNow', { minutes: formatNumber(roundMinutes(settings.currentMinutes)) })}</span>
          <strong>
            {diff < 0
              ? t('today.lessThanNow', { minutes: formatNumber(-diff) })
              : diff > 0
                ? t('today.moreThanNow', { minutes: formatNumber(diff) })
                : t('today.sameAsNow')}
          </strong>
        </div>
      </section>

      <section className="card why-card">
        <h2 className="card-title">{t('why.title')}</h2>
        <p className="why-text">{whyText(explanation)}</p>
        {day.tempMax !== null && day.windMax !== null && (
          <p className="weather-row muted">
            <ThermoIcon className="icon icon-sm" />
            {formatNumber(day.tempMax)}°C
            <WindIcon className="icon icon-sm" />
            {formatNumber(day.windMax)} km/h
          </p>
        )}
      </section>
    </>
  )
}
