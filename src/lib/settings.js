import { DEFAULT_CROP_ID, getCrop } from './crops.js'
import { LIWA } from './forecast.js'

/**
 * Default farm settings, an example only: 8 drippers × 8 L/h = 64 L/h per palm,
 * run for 170 min = about 181 L per palm per day. Farmers replace these with
 * their own numbers.
 */
export const DEFAULT_SETTINGS = {
  cropId: DEFAULT_CROP_ID,
  palms: 10,
  currentMinutes: 170,
  drippersPerPalm: 8,
  dripperLph: 8,
  flowLph: 8 * 8,
  kc: getCrop(DEFAULT_CROP_ID).kc,
  areaM2: getCrop(DEFAULT_CROP_ID).areaM2,
  location: { ...LIWA, isLiwa: true },
}

const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : d)

/**
 * Drippers per palm and the flow of each one. Older saved data only had the
 * total flow per palm: keep its result the same by treating it as 1 outlet.
 */
function normaliseDrippers(saved) {
  const count = saved?.drippersPerPalm
  const each = saved?.dripperLph
  if (num(count, 0) > 0 && num(each, 0) > 0) {
    return { drippersPerPalm: Math.max(1, Math.round(count)), dripperLph: each }
  }
  if (num(saved?.flowLph, 0) > 0) return { drippersPerPalm: 1, dripperLph: saved.flowLph }
  return { drippersPerPalm: DEFAULT_SETTINGS.drippersPerPalm, dripperLph: DEFAULT_SETTINGS.dripperLph }
}

/** Fill missing or broken fields from defaults (e.g. old saved data). */
export function normaliseSettings(saved) {
  const raw = saved && typeof saved === 'object' ? saved : {}
  const s = { ...DEFAULT_SETTINGS, ...raw }
  const { drippersPerPalm, dripperLph } = normaliseDrippers(raw)
  return {
    cropId: getCrop(s.cropId).id,
    palms: Math.max(1, Math.round(num(s.palms, DEFAULT_SETTINGS.palms))),
    currentMinutes: num(s.currentMinutes, DEFAULT_SETTINGS.currentMinutes),
    drippersPerPalm,
    dripperLph,
    // Total flow reaching one palm, used by the water engine.
    flowLph: drippersPerPalm * dripperLph,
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
