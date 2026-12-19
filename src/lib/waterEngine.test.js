import { describe, expect, it } from 'vitest'
import { CROPS } from './crops.js'
import {
  average,
  dailyPlan,
  dripperSizeFromCupTest,
  explainToday,
  litresForMinutes,
  litresPerPlant,
  minutesForLitres,
  roundMinutes,
  savings,
} from './waterEngine.js'

describe('litresPerPlant', () => {
  it('multiplies ET0 × Kc × area', () => {
    expect(litresPerPlant(5, 0.9, 17)).toBeCloseTo(76.5)
  })
  it('returns 0 when ET0 is 0', () => {
    expect(litresPerPlant(0, 0.9, 17)).toBe(0)
  })
  it('rejects invalid input', () => {
    expect(litresPerPlant(-1, 0.9, 17)).toBeNull()
    expect(litresPerPlant(5, 0, 17)).toBeNull()
    expect(litresPerPlant(5, 0.9, -3)).toBeNull()
    expect(litresPerPlant(NaN, 0.9, 17)).toBeNull()
    expect(litresPerPlant('5', 0.9, 17)).toBeNull()
  })
})

describe('date palm defaults stay in the realistic range', () => {
  const { kc, areaM2 } = CROPS.datePalm
  it('gives about 50 L/day in mid-winter (ET0 ≈ 3.2 mm)', () => {
    const l = litresPerPlant(3.2, kc, areaM2)
    expect(l).toBeGreaterThan(40)
    expect(l).toBeLessThan(60)
  })
  it('gives about 150 L/day at summer peak (ET0 ≈ 9.8 mm)', () => {
    const l = litresPerPlant(9.8, kc, areaM2)
    expect(l).toBeGreaterThan(135)
    expect(l).toBeLessThan(165)
  })
  it('is well below the common flat 275 L/day even in summer', () => {
    expect(litresPerPlant(10, kc, areaM2)).toBeLessThan(275)
  })
})

describe('minutesForLitres / litresForMinutes', () => {
  it('converts litres to minutes using L/hour flow', () => {
    // 60 L/h = 1 L/min
    expect(minutesForLitres(60, 60)).toBe(60)
    // 120 L/h = 2 L/min, so 100 L takes 50 min
    expect(minutesForLitres(100, 120)).toBe(50)
  })
  it('is the inverse of litresForMinutes', () => {
    const m = minutesForLitres(77, 100)
    expect(litresForMinutes(m, 100)).toBeCloseTo(77)
  })
  it('rejects zero or negative flow', () => {
    expect(minutesForLitres(50, 0)).toBeNull()
    expect(minutesForLitres(50, -10)).toBeNull()
    expect(litresForMinutes(10, 0)).toBeNull()
  })
})

describe('dailyPlan', () => {
  it('adds litres and minutes to every day', () => {
    const plan = dailyPlan(
      [
        { date: '2026-01-01', et0: 2 },
        { date: '2026-01-02', et0: 4 },
      ],
      { kc: 1, areaM2: 10, flowLph: 60 },
    )
    expect(plan[0]).toMatchObject({ date: '2026-01-01', litres: 20, minutes: 20 })
    expect(plan[1]).toMatchObject({ litres: 40, minutes: 40 })
  })
  it('keeps going when one day has bad data', () => {
    const plan = dailyPlan([{ date: 'x', et0: null }], { kc: 1, areaM2: 10, flowLph: 60 })
    expect(plan[0].litres).toBeNull()
    expect(plan[0].minutes).toBeNull()
  })
})

describe('savings', () => {
  it('computes per palm and whole-farm savings', () => {
    // 165 min at 100 L/h = 275 L. Recommended 75 L. Saves 200 L/palm/day.
    const s = savings({ currentMinutes: 165, flowLph: 100, recommendedLitres: 75, plants: 10 })
    expect(s.currentLitres).toBeCloseTo(275)
    expect(s.perPlant.day).toBeCloseTo(200)
    expect(s.perPlant.week).toBeCloseTo(1400)
    expect(s.perPlant.year).toBeCloseTo(73000)
    expect(s.farm.day).toBeCloseTo(2000)
    expect(s.farm.year).toBeCloseTo(730000)
    expect(s.percent).toBeCloseTo((200 / 275) * 100)
  })
  it('returns negative savings when palms need more water', () => {
    const s = savings({ currentMinutes: 30, flowLph: 60, recommendedLitres: 100, plants: 2 })
    expect(s.perPlant.day).toBeCloseTo(-70)
    expect(s.farm.day).toBeCloseTo(-140)
  })
  it('rejects invalid input', () => {
    expect(savings({ currentMinutes: 10, flowLph: 0, recommendedLitres: 50, plants: 1 })).toBeNull()
    expect(savings({ currentMinutes: 10, flowLph: 60, recommendedLitres: 50, plants: 0 })).toBeNull()
    expect(savings({ currentMinutes: 10, flowLph: 60, recommendedLitres: 50, plants: 1.5 })).toBeNull()
    expect(savings({ currentMinutes: 10, flowLph: 60, recommendedLitres: null, plants: 1 })).toBeNull()
  })
})

describe('average', () => {
  it('ignores missing values', () => {
    expect(average([2, null, 4, undefined])).toBe(3)
    expect(average([])).toBeNull()
  })
})

describe('explainToday', () => {
  it('reports rain first', () => {
    expect(explainToday({ et0: 3, rain: 5 }, { et0: 4 }).key).toBe('rain')
  })
  it('says less water when cooler and calmer', () => {
    const r = explainToday(
      { et0: 3, tempMax: 24, windMax: 10 },
      { et0: 4, tempMax: 28, windMax: 20 },
    )
    expect(r.key).toBe('lessWater')
    expect(r.drivers).toEqual(['cooler', 'calmer'])
  })
  it('says more water when hotter and windier', () => {
    const r = explainToday(
      { et0: 6, tempMax: 40, windMax: 30 },
      { et0: 5, tempMax: 36, windMax: 20 },
    )
    expect(r.key).toBe('moreWater')
    expect(r.drivers).toEqual(['hotter', 'windier'])
  })
  it('treats small changes as about the same', () => {
    expect(explainToday({ et0: 5.1 }, { et0: 5 }).key).toBe('sameWater')
  })
  it('drops drivers that disagree with the direction', () => {
    const r = explainToday(
      { et0: 3, tempMax: 30, windMax: 10 },
      { et0: 4, tempMax: 25, windMax: 25 },
    )
    expect(r.key).toBe('lessWater')
    expect(r.drivers).toEqual(['calmer'])
  })
  it('falls back to the week average without yesterday', () => {
    expect(explainToday({ et0: 3 }, null, 5).key).toBe('lessWater')
  })
})

describe('roundMinutes', () => {
  it('rounds to whole minutes and never shows 0 when water is needed', () => {
    expect(roundMinutes(44.6)).toBe(45)
    expect(roundMinutes(0.3)).toBe(1)
    expect(roundMinutes(0)).toBe(0)
    expect(roundMinutes(null)).toBeNull()
  })
})

describe('dripperSizeFromCupTest', () => {
  it('picks the closest of 2, 4 or 8 L/h', () => {
    expect(dripperSizeFromCupTest(6)).toBe(2) // 0.36 L/h
    expect(dripperSizeFromCupTest(33)).toBe(2) // 1.98 L/h
    expect(dripperSizeFromCupTest(67)).toBe(4) // 4.02 L/h
    expect(dripperSizeFromCupTest(90)).toBe(4) // 5.4 L/h
    expect(dripperSizeFromCupTest(110)).toBe(8) // 6.6 L/h
    expect(dripperSizeFromCupTest(500)).toBe(8) // 30 L/h
  })

  it('rejects empty, zero or negative amounts', () => {
    expect(dripperSizeFromCupTest(0)).toBeNull()
    expect(dripperSizeFromCupTest(-5)).toBeNull()
    expect(dripperSizeFromCupTest(NaN)).toBeNull()
  })
})
