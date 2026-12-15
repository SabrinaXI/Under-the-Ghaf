import { formatLitres, formatNumber, t, whyText } from '../i18n/index.js'
import { explainToday, roundMinutes, savings } from '../lib/waterEngine.js'
import { useCountUp } from '../hooks/useCountUp.js'
import { DropIcon, ThermoIcon, WindIcon } from './Illustrations.jsx'
import { GhafBuddy } from './Scenes.jsx'

/**
 * The hero of the app: "Water each palm for X minutes today".
 * `day` is today's entry from dailyPlan().
 */
export default function Today({ day, yesterday, weekAvgEt0, settings, onOpenSavings }) {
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
          <GhafBuddy mood={mood} className="today-badge" />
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
      </section>

      <SavingCard day={day} settings={settings} onOpen={onOpenSavings} />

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

/** Shown only when today's advice uses less water than the usual routine. */
function SavingCard({ day, settings, onOpen }) {
  const s = savings({
    currentMinutes: settings.currentMinutes,
    flowLph: settings.flowLph,
    recommendedLitres: day.litres,
    plants: settings.palms,
  })
  if (!s || s.farm.day <= 0) return null
  return (
    <button type="button" className="card teaser saving-card" onClick={onOpen}>
      <span className="saving-title">{t('today.savingTitle')}</span>
      <span className="saving-farm">{t('today.savingFarm', { litres: formatLitres(s.farm.day) })}</span>
      <span className="teaser-cta">{t('savings.seeSavings')} →</span>
    </button>
  )
}
