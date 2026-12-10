import en from './en.js'

/**
 * Tiny translation helper. Today only English exists; add `ar` here later and
 * pick it from the user's choice. LANG_DIR tells the layout which way to flow.
 */
const LANGS = { en }
export const LANG_DIR = { en: 'ltr', ar: 'rtl' }

let current = 'en'

export function setLanguage(lang) {
  if (LANGS[lang]) current = lang
}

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
  return new Intl.NumberFormat(current === 'ar' ? 'ar-AE' : 'en-AE', {
    maximumFractionDigits: maxFractionDigits,
  }).format(n)
}

/** Short weekday + date, e.g. "Fri 12 Dec". */
export function formatDay(isoDate) {
  const d = new Date(`${isoDate}T12:00:00`)
  return new Intl.DateTimeFormat(current === 'ar' ? 'ar-AE' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(d)
}

export function formatTime(ms) {
  return new Intl.DateTimeFormat(current === 'ar' ? 'ar-AE' : 'en-GB', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms))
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
