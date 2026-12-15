import { formatLitres as litres, formatNumber, t } from '../i18n/index.js'
import { savings } from '../lib/waterEngine.js'
import { useCountUp } from '../hooks/useCountUp.js'
import { OasisPlanet } from './Scenes.jsx'

function Row({ label, value }) {
  return (
    <div className="save-cell">
      <span className="save-label">{label}</span>
      <strong className="save-value">{litres(value)}</strong>
    </div>
  )
}

/** Current routine vs recommended, and water saved per day/week/year. */
export default function Savings({ day, settings }) {
  const s = savings({
    currentMinutes: settings.currentMinutes,
    flowLph: settings.flowLph,
    recommendedLitres: day.litres,
    plants: settings.palms,
  })
  const counter = useCountUp(s ? Math.max(0, s.farm.day) : 0, 1200)
  if (!s) return null

  // Everything on this screen is for the whole farm.
  const usualFarm = s.currentLitres * settings.palms
  const recFarm = s.recommendedLitres * settings.palms
  const max = Math.max(usualFarm, recFarm, 1)
  const needMore = s.perPlant.day < 0

  return (
    <>
    <section className="card planet-card">
      <OasisPlanet percent={needMore ? 0 : s.percent} className="planet" />
      {needMore ? (
        <p className="planet-caption">{t('savings.planetThirsty')}</p>
      ) : (
        <>
          <p className="planet-counter">{formatNumber(counter)} L</p>
          <p className="planet-unit">{t('savings.counterLabel')}</p>
          <p className="planet-caption muted">{t('savings.planetCaption')}</p>
        </>
      )}
    </section>
    <section className="card savings-card">
      <h2 className="card-title">{t('savings.title')}</h2>
      <p className="muted small">{t('savings.subtitle', { palms: formatNumber(settings.palms) })}</p>

      <div className="compare-bars">
        <div className="compare-row">
          <span className="compare-label">{t('savings.now')}</span>
          <span className="compare-bar now" style={{ width: `${(usualFarm / max) * 100}%` }} />
          <strong>{formatNumber(usualFarm)} L</strong>
        </div>
        <div className="compare-row">
          <span className="compare-label">{t('savings.recommended')}</span>
          <span className="compare-bar rec" style={{ width: `${(recFarm / max) * 100}%` }} />
          <strong>{formatNumber(recFarm)} L</strong>
        </div>
      </div>

      {needMore ? (
        <p className="notice warn">{t('savings.needMore')}</p>
      ) : (
        <>
          <p className="save-percent">
            {t('savings.percentLess', { percent: formatNumber(s.percent) })}
          </p>
          <h3 className="save-group-title">{t('savings.savedTitle')}</h3>
          <div className="save-grid farm">
            <Row label={t('savings.day')} value={s.farm.day} />
            <Row label={t('savings.week')} value={s.farm.week} />
            <Row label={t('savings.year')} value={s.farm.year} />
          </div>
          <p className="muted small">{t('savings.yearNote')}</p>
        </>
      )}
    </section>
    </>
  )
}
