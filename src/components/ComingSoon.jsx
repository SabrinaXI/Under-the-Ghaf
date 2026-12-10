import { t } from '../i18n/index.js'
import { GhafBuddy } from './Scenes.jsx'

/** Placeholder card for a tab whose feature isn't built yet. */
export default function ComingSoon({ title, description }) {
  return (
    <section className="card status-card coming-soon">
      <GhafBuddy mood="calm" className="status-buddy" />
      <h2 className="card-title">{title}</h2>
      <span className="pill pill-soon">{t('soon.feature')}</span>
      <p className="muted">{description}</p>
    </section>
  )
}
