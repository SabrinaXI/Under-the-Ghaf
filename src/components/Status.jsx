import { formatTime, t } from '../i18n/index.js'
import { GhafBuddy } from './Scenes.jsx'

export function Loading() {
  return (
    <div className="card status-card" role="status">
      <GhafBuddy mood="calm" className="status-buddy bounce" />
      <p>{t('status.loading')}</p>
    </div>
  )
}

/** Full-card error when there is no forecast to show at all. */
export function ErrorCard({ error, onRetry }) {
  return (
    <div className="card status-card" role="alert">
      <GhafBuddy mood="thirsty" className="status-buddy" />
      <p className="status-title">{error === 'offline' ? t('status.offline') : t('status.error')}</p>
      <p className="muted">{t('status.noData')}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        {t('status.retry')}
      </button>
    </div>
  )
}

/** Thin banner when we show an older cached forecast. */
export function StaleBanner({ fetchedAt, onRetry }) {
  return (
    <div className="stale-banner" role="status">
      <span>{t('status.stale', { time: formatTime(fetchedAt) })}</span>
      <button type="button" className="link-btn" onClick={onRetry}>
        {t('status.retry')}
      </button>
    </div>
  )
}
