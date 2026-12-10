import { DEFAULT_CROP_ID, getCrop } from './crops.js'
import { LIWA } from './forecast.js'

/**
 * Default farm settings. The example routine matches the common practice
 * reported in research: about 275 L per palm per day all year round
 * (165 min × 100 L/h ÷ 60 = 275 L). Farmers replace these with their own.
 */
export const DEFAULT_SETTINGS = {
  cropId: DEFAULT_CROP_ID,
  palms: 100,
  currentMinutes: 165,
  flowLph: 100,
  kc: getCrop(DEFAULT_CROP_ID).kc,
  areaM2: getCrop(DEFAULT_CROP_ID).areaM2,
  location: { ...LIWA, isLiwa: true },
}

/** Fill missing or broken fields from defaults (e.g. old saved data). */
export function normaliseSettings(saved) {
  const s = { ...DEFAULT_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) }
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d)
  return {
    cropId: getCrop(s.cropId).id,
    palms: Math.max(1, Math.round(num(s.palms, DEFAULT_SETTINGS.palms))),
    currentMinutes: num(s.currentMinutes, DEFAULT_SETTINGS.currentMinutes),
    flowLph: num(s.flowLph, DEFAULT_SETTINGS.flowLph),
    kc: num(s.kc, DEFAULT_SETTINGS.kc),
    areaM2: num(s.areaM2, DEFAULT_SETTINGS.areaM2),
    location: isValidLocation(s.location) ? s.location : DEFAULT_SETTINGS.location,
  }
}

export function isValidLocation(loc) {
  return (
    loc &&
    Number.isFinite(loc.lat) &&
    Number.isFinite(loc.lon) &&
    Math.abs(loc.lat) <= 90 &&
    Math.abs(loc.lon) <= 180
  )
}
