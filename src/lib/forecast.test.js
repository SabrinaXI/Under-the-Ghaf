import { describe, expect, it } from 'vitest'
import { buildForecastUrl, parseForecast, todayInUae } from './forecast.js'

const sample = {
  daily: {
    time: ['2026-12-09', '2026-12-10', '2026-12-11'],
    et0_fao_evapotranspiration: [4.92, 4.75, 4.1],
    temperature_2m_max: [31.3, 24.6, 23.3],
    wind_speed_10m_max: [31.4, 26.4, 25.1],
    precipitation_sum: [0, 0, 0],
  },
}

describe('forecast', () => {
  it('builds the Open-Meteo URL', () => {
    const url = buildForecastUrl({ lat: 23.13, lon: 53.79 })
    expect(url).toContain('latitude=23.13')
    expect(url).toContain('et0_fao_evapotranspiration')
    expect(url).toContain('timezone=Asia%2FDubai')
  })
  it('splits yesterday and today', () => {
    const { yesterday, days } = parseForecast(sample, '2026-12-10')
    expect(yesterday.date).toBe('2026-12-09')
    expect(days[0]).toMatchObject({ date: '2026-12-10', et0: 4.75, tempMax: 24.6 })
    expect(days).toHaveLength(2)
  })
  it('skips past days in an old cached forecast', () => {
    const { yesterday, days } = parseForecast(sample, '2026-12-11')
    expect(yesterday.date).toBe('2026-12-10')
    expect(days.map((d) => d.date)).toEqual(['2026-12-11'])
  })
  it('returns no days when the forecast is completely out of date', () => {
    expect(parseForecast(sample, '2027-01-01').days).toEqual([])
  })
  it('throws on a bad response', () => {
    expect(() => parseForecast({})).toThrow()
  })
  it('gives the UAE date', () => {
    // 22:00 UTC on Dec 10 is already Dec 11 in the UAE (UTC+4)
    expect(todayInUae(new Date('2026-12-10T22:00:00Z'))).toBe('2026-12-11')
  })
})
