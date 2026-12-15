import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, normaliseSettings } from './settings.js'

describe('normaliseSettings drippers', () => {
  it('works out total flow per palm from drippers × flow of each', () => {
    const s = normaliseSettings({ drippersPerPalm: 6, dripperLph: 4 })
    expect(s.flowLph).toBe(24)
  })

  it('uses 12 × 8 L/h by default', () => {
    const s = normaliseSettings(null)
    expect(s.drippersPerPalm).toBe(12)
    expect(s.dripperLph).toBe(8)
    expect(s.flowLph).toBe(DEFAULT_SETTINGS.flowLph)
  })

  it('keeps old saved total flow as one outlet, so results do not change', () => {
    const s = normaliseSettings({ flowLph: 100, currentMinutes: 165 })
    expect(s).toMatchObject({ drippersPerPalm: 1, dripperLph: 100, flowLph: 100 })
  })

  it('falls back to defaults for broken values', () => {
    const s = normaliseSettings({ drippersPerPalm: 0, dripperLph: -2 })
    expect(s.flowLph).toBe(96)
  })
})
