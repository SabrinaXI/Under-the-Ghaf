import { t } from '../i18n/index.js'
import { HeroScene } from './Scenes.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'

export default function Home({ hasSetup, onStart, onLanguage }) {
  return (
    <main className="screen home">
      <LanguageSwitch className="home-lang" onChange={onLanguage} />
      <div className="home-hero">
        <HeroScene className="home-scene" />
      </div>
      <div className="home-body">
        <h1 className="home-title">{t('appName')}</h1>
        <p className="home-tagline">{t('tagline')}</p>
        <p className="home-intro">{t('home.intro')}</p>
      </div>
      <div className="bottom-bar">
        <button type="button" className="btn btn-primary btn-block" onClick={onStart}>
          {hasSetup ? t('home.continue') : t('home.getStarted')}
        </button>
      </div>
    </main>
  )
}
