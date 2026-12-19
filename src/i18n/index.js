import ar from './ar.js'
import en from './en.js'
import { loadJson, saveJson } from '../lib/storage.js'

/**
 * Tiny translation helper for English and Arabic. The choice is saved on the
 * phone. LANG_DIR tells the layout which way to flow.
 */
const LANGS = { en, ar }
export const LANG_DIR = { en: 'ltr', ar: 'rtl' }
const LANG_KEY = 'lang'

let current = LANGS[loadJson(LANG_KEY, 'en')] ? loadJson(LANG_KEY, 'en') : 'en'

/** Switch language, remember it, and flip the page direction. */
export function setLanguage(lang) {
  if (!LANGS[lang]) return
  current = lang
  saveJson(LANG_KEY, lang)
  applyLanguageToPage()
}

export function applyLanguageToPage() {
  document.documentElement.lang = current
  document.documentElement.dir = LANG_DIR[current]
  document.title = LANGS[current].appName
}

// UAE Arabic uses Western digits (1, 2, 3) in daily life.
const locale = () => (current === 'ar' ? 'ar-AE-u-nu-latn' : 'en-AE')

export function getLanguage() {
  return current
}

/** Look up a dotted key, e.g. t('today.litres', { litres: 50 }). */
export function t(key, vars) {
  const value = key.split('.').reduce((o, k) => (o == null ? o : o[k]), LANGS[current])
  if (typeof value !== 'string') return value ?? key
  if (!vars) return value
  return value.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`))
}

/** Locale-aware number formatting. */
export function formatNumber(n, maxFractionDigits = 0) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '–'
  return new Intl.NumberFormat(locale(), {
    maximumFractionDigits: maxFractionDigits,
  }).format(n)
}

/** Short weekday + date, e.g. "Fri 12 Dec". */
export function formatDay(isoDate) {
  const d = new Date(`${isoDate}T12:00:00`)
  return new Intl.DateTimeFormat(current === 'ar' ? locale() : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d)
}

export function formatTime(ms) {
  return new Intl.DateTimeFormat(current === 'ar' ? locale() : 'en-GB', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms))
}

/** "minute", "minutes", or Arabic دقائق for 3–10. */
export function minutesWord(n) {
  if (n === 1) return t('today.minute')
  if (current === 'ar' && n >= 3 && n <= 10) return t('today.minutesFew')
  return t('today.minutes')
}

/** Large litre values in a readable way: "1,250 L" or "1.3 million L". */
export function formatLitres(n) {
  if (Math.abs(n) >= 1_000_000) {
    return t('savings.millionLitres', { n: formatNumber(n / 1_000_000, 1) })
  }
  return t('savings.litres', { n: formatNumber(n) })
}

/** Turn the engine's explainToday() result into a friendly sentence. */
export function whyText({ key, drivers }) {
  if (key === 'rain') return t('why.rain')
  if (drivers.length > 0 && (key === 'lessWater' || key === 'moreWater')) {
    const words = drivers.map((d) => t(`why.drivers.${d}`)).join(` ${t('why.and')} `)
    const sentence = t(key === 'lessWater' ? 'why.lessWithDrivers' : 'why.moreWithDrivers', {
      drivers: words,
    })
    return sentence.charAt(0).toUpperCase() + sentence.slice(1)
  }
  return t(`why.${key}`)
}
