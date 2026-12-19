import { getLanguage, setLanguage, t } from '../i18n/index.js'

/** One button that flips between English and Arabic. */
export default function LanguageSwitch({ onChange, className = '' }) {
  const next = getLanguage() === 'ar' ? 'en' : 'ar'
  return (
    <button
      type="button"
      className={`chip-btn lang-switch ${className}`}
      lang={next}
      aria-label={t('langLabel')}
      onClick={() => {
        setLanguage(next)
        onChange(next)
      }}
    >
      {t('langSwitch')}
    </button>
  )
}
