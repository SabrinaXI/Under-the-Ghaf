import { useEffect, useMemo, useState } from 'react'
import { formatLitres, getLanguage, LANG_DIR, t } from './i18n/index.js'
import { loadJson, saveJson } from './lib/storage.js'
import { DEFAULT_SETTINGS, normaliseSettings } from './lib/settings.js'
import { average, dailyPlan, savings } from './lib/waterEngine.js'
import { useForecast } from './hooks/useForecast.js'
// The chat preview (components/AskAboutPalms.jsx) is kept for when the real chat is built.
import ComingSoon from './components/ComingSoon.jsx'
import BottomNav from './components/BottomNav.jsx'
// The 7-day list (components/Forecast.jsx) is kept for later; the tab shows "coming soon" for now.
import Home from './components/Home.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Savings from './components/Savings.jsx'
import Setup from './components/Setup.jsx'
import { ErrorCard, Loading, StaleBanner } from './components/Status.jsx'
import Today from './components/Today.jsx'
import TopBar from './components/TopBar.jsx'
import { NightSky } from './components/Scenes.jsx'

const SETTINGS_KEY = 'settings'
const SETUP_DONE_KEY = 'setupDone'

export default function App() {
  return (
    <>
      <NightSky />
      <Screens />
    </>
  )
}

function Screens() {
  const [settings, setSettings] = useState(() =>
    normaliseSettings(loadJson(SETTINGS_KEY, DEFAULT_SETTINGS)),
  )
  const [setupDone, setSetupDone] = useState(() => loadJson(SETUP_DONE_KEY, false) === true)
  // Returning farmers go straight to today's answer.
  const [screen, setScreen] = useState(setupDone ? 'app' : 'home')
  const [tab, setTab] = useState('today')

  useEffect(() => {
    const lang = getLanguage()
    document.documentElement.lang = lang
    document.documentElement.dir = LANG_DIR[lang]
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, tab])

  const saveSettings = (next) => {
    const clean = normaliseSettings(next)
    setSettings(clean)
    setSetupDone(true)
    saveJson(SETTINGS_KEY, clean)
    saveJson(SETUP_DONE_KEY, true)
    setTab('today')
    setScreen('app')
  }

  if (screen === 'home') {
    return (
      <div className="app">
        <Home hasSetup={setupDone} onStart={() => setScreen(setupDone ? 'app' : 'setup')} />
      </div>
    )
  }

  if (screen === 'setup') {
    return (
      <div className="app">
        <TopBar
          title={t('setup.title')}
          onBack={() => setScreen(setupDone ? 'app' : 'home')}
        />
        <Setup settings={settings} onSave={saveSettings} />
      </div>
    )
  }

  return (
    <div className="app">
      <TopBar
        title={tab === 'today' ? t('appName') : t(`nav.${tab}`)}
        onLogo={() => setScreen('home')}
        onSettings={() => setScreen('setup')}
      />
      <Dashboard settings={settings} tab={tab} onTab={setTab} />
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

function Dashboard({ settings, tab, onTab }) {
  const { forecast, loading, error, stale, fetchedAt, retry } = useForecast(settings.location)

  const plan = useMemo(
    () => (forecast ? dailyPlan(forecast.days, settings) : []),
    [forecast, settings],
  )
  const today = plan[0]
  const hasData = today && today.litres !== null

  // These tabs don't need weather data.
  if (tab === 'week') {
    return (
      <main className="screen content with-nav">
        <ComingSoon title={t('week.title')} description={t('soon.week')} />
      </main>
    )
  }
  if (tab === 'ask') {
    return (
      <main className="screen content with-nav">
        <ComingSoon title={t('ask.title')} description={t('soon.ask')} />
      </main>
    )
  }

  if (!hasData) {
    return (
      <main className="screen content with-nav">
        {loading ? <Loading /> : <ErrorCard error={error ?? 'error'} onRetry={retry} />}
      </main>
    )
  }

  const weekAvgEt0 = average(plan.map((d) => d.et0))

  return (
    <main className="screen content with-nav">
      {(stale || error) && fetchedAt && <StaleBanner fetchedAt={fetchedAt} onRetry={retry} />}

      {tab === 'today' && (
        <>
          <Today
            day={today}
            yesterday={forecast.yesterday}
            weekAvgEt0={weekAvgEt0}
            settings={settings}
          />
          <SavingsTeaser day={today} settings={settings} onOpen={() => onTab('savings')} />
          <HowItWorks et0={today.et0} kc={settings.kc} areaM2={settings.areaM2} />
        </>
      )}
      {tab === 'savings' && <Savings day={today} settings={settings} />}
    </main>
  )
}

function SavingsTeaser({ day, settings, onOpen }) {
  const s = savings({
    currentMinutes: settings.currentMinutes,
    flowLph: settings.flowLph,
    recommendedLitres: day.litres,
    plants: settings.palms,
  })
  if (!s || s.farm.day <= 0) return null
  return (
    <button type="button" className="card teaser" onClick={onOpen}>
      <span>{t('savings.teaser', { litres: formatLitres(s.farm.day) })}</span>
      <span className="teaser-cta">{t('savings.seeSavings')} →</span>
    </button>
  )
}
