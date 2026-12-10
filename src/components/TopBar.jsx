import { t } from '../i18n/index.js'
import { BackIcon, GearIcon, GhafMark } from './Illustrations.jsx'

/**
 * App top bar. Shows a back button when `onBack` is given, otherwise the logo
 * (tapping it opens the home screen). `onSettings` shows the "My farm" button.
 */
export default function TopBar({ title, onBack, onLogo, onSettings }) {
  return (
    <header className="top-bar">
      {onBack ? (
        <button type="button" className="icon-btn" onClick={onBack} aria-label={t('nav.back')}>
          <BackIcon />
        </button>
      ) : (
        <button type="button" className="logo-btn" onClick={onLogo} aria-label={t('appName')}>
          <GhafMark className="logo-mark" />
        </button>
      )}
      <h1 className="top-title">{title}</h1>
      {onSettings ? (
        <button type="button" className="chip-btn" onClick={onSettings}>
          <GearIcon className="icon icon-sm" />
          {t('nav.farm')}
        </button>
      ) : (
        <span className="top-spacer" />
      )}
    </header>
  )
}
