/**
 * Open-Meteo forecast client. No API key needed.
 * Docs: https://open-meteo.com/en/docs
 *
 * We ask for yesterday + 7 days so we can explain today's number by
 * comparing it with yesterday.
 */

export const TIMEZONE = 'Asia/Dubai'
export const LIWA = { lat: 23.13, lon: 53.79 }

const BASE_URL = 'https://api.open-meteo.com/v1/forecast'
const DAILY_VARS = [
  'et0_fao_evapotranspiration',
  'temperature_2m_max',
  'wind_speed_10m_max',
  'precipitation_sum',
]

export function buildForecastUrl({ lat, lon }) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: DAILY_VARS.join(','),
    timezone: TIMEZONE,
    forecast_days: '7',
    past_days: '1',
  })
  return `${BASE_URL}?${params}`
}

/** Today's date (YYYY-MM-DD) in the UAE, whatever the phone's timezone. */
export function todayInUae(now = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(now)
}

/**
 * Turn the Open-Meteo response into { yesterday, days[] } where days[0] is today.
 * @returns {{ yesterday: object|null, days: object[] }}
 */
export function parseForecast(json, today = todayInUae()) {
  const d = json?.daily
  if (!d || !Array.isArray(d.time) || !Array.isArray(d.et0_fao_evapotranspiration)) {
    throw new Error('Unexpected forecast format')
  }
  const all = d.time.map((date, i) => ({
    date,
    et0: d.et0_fao_evapotranspiration[i],
    tempMax: d.temperature_2m_max?.[i] ?? null,
    windMax: d.wind_speed_10m_max?.[i] ?? null,
    rain: d.precipitation_sum?.[i] ?? null,
  }))
  // Today, or the first future day if the data is older/newer than expected.
  // ISO dates compare correctly as strings.
  const idx = all.findIndex((x) => x.date >= today)
  if (idx === -1) return { yesterday: null, days: [] } // forecast is too old
  return {
    yesterday: idx > 0 ? all[idx - 1] : null,
    days: all.slice(idx, idx + 7),
  }
}

/** Fetch the raw Open-Meteo JSON. Parse it with parseForecast at display time. */
export async function fetchForecastJson(location, { signal } = {}) {
  const res = await fetch(buildForecastUrl(location), { signal })
  if (!res.ok) throw new Error(`Forecast request failed (${res.status})`)
  const json = await res.json()
  parseForecast(json) // validate shape now, so bad data is reported as an error
  return json
}
