/**
 * Under the Ghaf: water engine
 * ============================
 *
 * Turns a weather forecast into "how long should I water each palm today?".
 * Pure functions only (no React, no fetch, no storage), so the same module can
 * later run on a backend that sends daily WhatsApp/SMS messages.
 *
 * Model (FAO-56 single crop coefficient method)
 * ---------------------------------------------
 *   ET0   reference evapotranspiration, mm/day: how much water a standard
 *         grass surface would lose to the air today. Comes from Open-Meteo.
 *   Kc    crop coefficient: how a date palm compares to that reference.
 *   area  effective area per palm, m².
 *
 *   litres per palm per day   = ET0 × Kc × area      (1 mm over 1 m² = 1 L)
 *   minutes per palm per day  = litres ÷ (flow ÷ 60)  (flow in L/hour)
 *
 * Assumptions: drip/bubbler irrigation delivers water at the rated flow,
 * there is no rain credit, and there is no extra water for salt leaching or
 * system losses. See README "Assumptions and limitations".
 */

export const DAYS_PER_WEEK = 7
export const DAYS_PER_YEAR = 365

/** True for a finite number above zero. */
function isPositive(n) {
  return typeof n === 'number' && Number.isFinite(n) && n > 0
}

/**
 * Crop water need for one plant for one day.
 * @param {number} et0  reference evapotranspiration, mm/day
 * @param {number} kc   crop coefficient
 * @param {number} areaM2 effective area per plant, m²
 * @returns {number|null} litres/day, or null if an input is invalid
 */
export function litresPerPlant(et0, kc, areaM2) {
  if (typeof et0 !== 'number' || !Number.isFinite(et0) || et0 < 0) return null
  if (!isPositive(kc) || !isPositive(areaM2)) return null
  return et0 * kc * areaM2
}

/**
 * How long to run the drippers to deliver a volume.
 * @param {number} litres  litres needed
 * @param {number} flowLph dripper flow per plant, litres/hour
 * @returns {number|null} minutes, or null if an input is invalid
 */
export function minutesForLitres(litres, flowLph) {
  if (typeof litres !== 'number' || !Number.isFinite(litres) || litres < 0) return null
  if (!isPositive(flowLph)) return null
  return litres / (flowLph / 60)
}

/**
 * Litres delivered by running the drippers for a number of minutes.
 * @returns {number|null}
 */
export function litresForMinutes(minutes, flowLph) {
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 0) return null
  if (!isPositive(flowLph)) return null
  return minutes * (flowLph / 60)
}

/**
 * Daily plan for every forecast day.
 * @param {{date:string, et0:number}[]} days
 * @param {{kc:number, areaM2:number, flowLph:number}} settings
 * @returns {{date:string, et0:number, litres:number|null, minutes:number|null}[]}
 */
export function dailyPlan(days, { kc, areaM2, flowLph }) {
  return days.map((d) => {
    const litres = litresPerPlant(d.et0, kc, areaM2)
    const minutes = litres === null ? null : minutesForLitres(litres, flowLph)
    return { ...d, litres, minutes }
  })
}

/**
 * Compare the farmer's current routine with the recommendation.
 *
 * "Year" is a projection at the given daily rate (rate × 365). It is not a
 * seasonal estimate: in winter it overstates yearly savings, in summer it
 * understates them. The UI labels it accordingly.
 *
 * Negative savings mean the palms need MORE than the current routine.
 *
 * @param {object} p
 * @param {number} p.currentMinutes   current watering, minutes/day per plant
 * @param {number} p.flowLph          dripper flow, L/hour per plant
 * @param {number} p.recommendedLitres recommended litres/day per plant
 * @param {number} p.plants           number of plants
 * @returns {null | {
 *   currentLitres:number, recommendedLitres:number,
 *   perPlant:{day:number, week:number, year:number},
 *   farm:{day:number, week:number, year:number},
 *   percent:number
 * }}
 */
export function savings({ currentMinutes, flowLph, recommendedLitres, plants }) {
  const currentLitres = litresForMinutes(currentMinutes, flowLph)
  if (currentLitres === null) return null
  if (typeof recommendedLitres !== 'number' || !Number.isFinite(recommendedLitres)) return null
  if (!Number.isInteger(plants) || plants < 1) return null

  const day = currentLitres - recommendedLitres
  const perPlant = { day, week: day * DAYS_PER_WEEK, year: day * DAYS_PER_YEAR }
  const farm = {
    day: perPlant.day * plants,
    week: perPlant.week * plants,
    year: perPlant.year * plants,
  }
  const percent = currentLitres > 0 ? (day / currentLitres) * 100 : 0
  return { currentLitres, recommendedLitres, perPlant, farm, percent }
}

/** Average of the numbers in a list, ignoring null/undefined. */
export function average(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v))
  if (nums.length === 0) return null
  return nums.reduce((a, b) => a + b, 0) / nums.length
}

/**
 * Pick a short, plain-language reason for today's number.
 *
 * Returns a message key plus the main driver(s), so the UI can translate it.
 * Compares today with yesterday; if yesterday is missing, with the week
 * average.
 *
 * Keys: 'rain', 'lessWater', 'moreWater', 'sameWater'
 * Drivers (may be empty): 'cooler', 'hotter', 'calmer', 'windier'
 *
 * @param {{et0:number, tempMax?:number, windMax?:number, rain?:number}} today
 * @param {{et0:number, tempMax?:number, windMax?:number}|null} yesterday
 * @param {number|null} weekAvgEt0
 */
export function explainToday(today, yesterday, weekAvgEt0 = null) {
  if (typeof today?.rain === 'number' && today.rain >= 2) {
    return { key: 'rain', drivers: [], changePercent: 0 }
  }

  const base = yesterday?.et0 ?? weekAvgEt0
  if (!isPositive(base) || typeof today?.et0 !== 'number') {
    return { key: 'sameWater', drivers: [], changePercent: 0 }
  }

  const changePercent = ((today.et0 - base) / base) * 100
  const drivers = []
  if (yesterday) {
    const dT = (today.tempMax ?? NaN) - (yesterday.tempMax ?? NaN)
    const dW = (today.windMax ?? NaN) - (yesterday.windMax ?? NaN)
    if (dT <= -1.5) drivers.push('cooler')
    if (dT >= 1.5) drivers.push('hotter')
    if (dW <= -4) drivers.push('calmer')
    if (dW >= 4) drivers.push('windier')
  }

  // Within ±5% we call it "about the same" to avoid noisy messages.
  let key = 'sameWater'
  if (changePercent <= -5) key = 'lessWater'
  else if (changePercent >= 5) key = 'moreWater'

  // Only keep drivers that agree with the direction of change.
  const agrees = {
    lessWater: ['cooler', 'calmer'],
    moreWater: ['hotter', 'windier'],
    sameWater: [],
  }[key]
  return {
    key,
    drivers: drivers.filter((d) => agrees.includes(d)),
    changePercent,
  }
}

/** Round minutes for display: whole minutes, at least 1 if any water is needed. */
export function roundMinutes(minutes) {
  if (minutes === null || !Number.isFinite(minutes)) return null
  if (minutes > 0 && minutes < 1) return 1
  return Math.round(minutes)
}

/** Common dripper sizes, litres/hour. */
export const DRIPPER_SIZES = [2, 4, 8]

/**
 * Turn a cup test into a dripper size: water caught in 1 minute (ml) × 60 ÷ 1000
 * gives litres/hour, then pick the closest common size (2, 4 or 8 L/h).
 * @param {number} mlPerMinute
 * @returns {number|null}
 */
export function dripperSizeFromCupTest(mlPerMinute) {
  if (!isPositive(mlPerMinute)) return null
  const lph = (mlPerMinute * 60) / 1000
  return DRIPPER_SIZES.reduce((best, size) =>
    Math.abs(size - lph) < Math.abs(best - lph) ? size : best,
  )
}
