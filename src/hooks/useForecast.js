import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchForecastJson, parseForecast } from '../lib/forecast.js'
import { loadJson, saveJson } from '../lib/storage.js'

const CACHE_KEY = 'forecastCache'

function cacheKeyFor({ lat, lon }) {
  return `${lat.toFixed(2)},${lon.toFixed(2)}`
}

/**
 * Loads the forecast for a location.
 *
 * The last good response is kept in localStorage, so with no internet the
 * app still shows the remaining days of the last forecast (marked stale).
 *
 * Returns:
 *   forecast   { yesterday, days[] } with days[0] = today, or null
 *   loading    true while the first forecast is being fetched
 *   error      null | 'offline' | 'error'
 *   stale      true when showing cached data after a failed refresh
 *   fetchedAt  ms timestamp of the data shown
 *   retry()    fetch again
 */
export function useForecast(location) {
  const key = cacheKeyFor(location)
  const [state, setState] = useState(() => initialState(key))
  const [attempt, setAttempt] = useState(0)
  const [prevKey, setPrevKey] = useState(key)

  // Location changed: switch to that place's cache (render-time reset).
  if (prevKey !== key) {
    setPrevKey(key)
    setState(initialState(key))
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchForecastJson(location, { signal: controller.signal })
      .then((json) => {
        const fetchedAt = Date.now()
        saveJson(CACHE_KEY, { key, json, fetchedAt })
        setState({ json, fetchedAt, loading: false, stale: false, error: null })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false
        setState((prev) => ({
          ...prev,
          loading: false,
          stale: Boolean(prev.json),
          error: offline ? 'offline' : 'error',
        }))
      })
    return () => controller.abort()
    // `key` already captures location.lat/lon
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  // Try again automatically when the connection comes back.
  useEffect(() => {
    const onOnline = () => setAttempt((a) => a + 1)
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  const retry = useCallback(() => {
    setState((prev) => ({ ...prev, loading: !prev.json, error: null }))
    setAttempt((a) => a + 1)
  }, [])

  const forecast = useMemo(() => {
    if (!state.json) return null
    try {
      return parseForecast(state.json)
    } catch {
      return null
    }
  }, [state.json])

  return {
    forecast,
    loading: state.loading,
    error: state.error,
    stale: state.stale,
    fetchedAt: state.fetchedAt,
    retry,
  }
}

function initialState(key) {
  const cache = loadJson(CACHE_KEY, null)
  if (cache && cache.key === key && cache.json) {
    return { json: cache.json, fetchedAt: cache.fetchedAt, loading: false, stale: false, error: null }
  }
  return { json: null, fetchedAt: null, loading: true, stale: false, error: null }
}
