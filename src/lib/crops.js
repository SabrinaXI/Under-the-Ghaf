/**
 * Crop catalogue.
 *
 * Each crop describes the defaults the water engine needs. To add a crop
 * later (vegetables, fodder, crops with published ICBA coefficients), add an
 * entry here and a matching name in src/i18n/en.js. Nothing else changes.
 *
 * Fields
 *   id           stable key, stored in localStorage
 *   kc           crop coefficient (FAO-56). Crop water use = ET0 × Kc
 *   areaM2       effective area per plant in m², which turns mm/day into
 *                litres/day (1 mm of water over 1 m² = 1 litre)
 *   unitKey      i18n key for what one "plant" is called (palm, tree, bed...)
 *
 * ── Date palm defaults ─────────────────────────────────────────────────────
 * Kc = 0.9
 *   FAO-56 (Allen et al., 1998), Table 12, gives date palms a Kc of about
 *   0.90 to 0.95 through the year. We use the lower end, 0.9.
 *
 * areaM2 = 17
 *   This is the shaded "canopy" area of a mature palm, not the whole plot
 *   between trees. A crown about 4.7 m across covers π × 2.35² ≈ 17 m².
 *
 * Check against the target range for a mature palm (≈50 L/day in mid-winter
 * to ≈150 L/day at summer peak):
 *   winter, ET0 ≈ 3.2 mm/day:  3.2 × 0.9 × 17 ≈ 49 L/day
 *   summer, ET0 ≈ 9.8 mm/day:  9.8 × 0.9 × 17 ≈ 150 L/day
 * ET0 values for inland Abu Dhabi typically span about 3 to 10 mm/day,
 * so these defaults land inside the target range.
 */
export const CROPS = {
  datePalm: {
    id: 'datePalm',
    kc: 0.9,
    areaM2: 17,
    unitKey: 'palm',
  },
}

export const DEFAULT_CROP_ID = 'datePalm'

export function getCrop(id) {
  return CROPS[id] ?? CROPS[DEFAULT_CROP_ID]
}
