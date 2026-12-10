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

  const max = Math.max(s.currentLitres, s.recommendedLitres, 1)
  const needMore = s.perPlant.day < 0

  return (
    <>
    <section className="card planet-card">
      <OasisPlanet percent={needMore ? 0 : s.percent} className="planet" />
      {needMore ? (
        <p className="planet-caption">{t('savings.planetThirsty')}</p>
      ) : (
        <>
          <p className="planet-counter">{formatNumber(counter)}</p>
          <p className="planet-unit">{t('savings.counterLabel')}</p>
          <p className="planet-caption muted">{t('savings.planetCaption')}</p>
        </>
      )}
    </section>
    <section className="card savings-card">
      <h2 className="card-title">{t('savings.title')}</h2>
      <p className="muted small">{t('savings.subtitle')}</p>

      <div className="compare-bars">
        <div className="compare-row">
          <span className="compare-label">{t('savings.now')}</span>
          <span className="compare-bar now" style={{ width: `${(s.currentLitres / max) * 100}%` }} />
          <strong>{formatNumber(s.currentLitres)} L</strong>
        </div>
        <div className="compare-row">
          <span className="compare-label">{t('savings.recommended')}</span>
          <span className="compare-bar rec" style={{ width: `${(s.recommendedLitres / max) * 100}%` }} />
          <strong>{formatNumber(s.recommendedLitres)} L</strong>
        </div>
      </div>

      {needMore ? (
        <p className="notice warn">{t('savings.needMore')}</p>
      ) : (
        <>
          <p className="save-percent">
            {t('savings.percentLess', { percent: formatNumber(s.percent) })}
          </p>
          <h3 className="save-group-title">{t('savings.perPalm')}</h3>
          <div className="save-grid">
            <Row label={t('savings.day')} value={s.perPlant.day} />
            <Row label={t('savings.week')} value={s.perPlant.week} />
            <Row label={t('savings.year')} value={s.perPlant.year} />
          </div>
          <h3 className="save-group-title">
            {t('savings.wholeFarm', { palms: formatNumber(settings.palms) })}
          </h3>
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
