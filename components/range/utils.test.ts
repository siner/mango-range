import { describe, it, expect } from 'vitest'
import {
  clamp,
  valueToPercent,
  percentToValue,
  positionToValue,
  snapToClosest,
  preventCross,
} from './utils'

describe('clamp', () => {
  it('returns the value when it is within range', () => {
    expect(clamp(5, 0, 10)).toBe(5)
  })
  it('clamps to the minimum', () => {
    expect(clamp(-3, 0, 10)).toBe(0)
  })
  it('clamps to the maximum', () => {
    expect(clamp(15, 0, 10)).toBe(10)
  })
})

describe('valueToPercent', () => {
  it('maps the minimum to 0%', () => {
    expect(valueToPercent(0, 0, 100)).toBe(0)
  })
  it('maps the maximum to 100%', () => {
    expect(valueToPercent(100, 0, 100)).toBe(100)
  })
  it('maps the midpoint to 50%', () => {
    expect(valueToPercent(50, 0, 100)).toBe(50)
  })
  it('avoids division by zero when min === max', () => {
    expect(valueToPercent(5, 5, 5)).toBe(0)
  })
})

describe('percentToValue', () => {
  it('0% returns the minimum', () => {
    expect(percentToValue(0, 0, 100)).toBe(0)
  })
  it('100% returns the maximum', () => {
    expect(percentToValue(100, 0, 100)).toBe(100)
  })
  it('is the inverse of valueToPercent', () => {
    const v = 37
    expect(percentToValue(valueToPercent(v, 0, 100), 0, 100)).toBeCloseTo(v)
  })
})

describe('positionToValue', () => {
  // track: starts at x=100px, 200px wide, domain 0–100
  it('clicking at the start of the track returns the minimum', () => {
    expect(positionToValue(100, 100, 200, 0, 100)).toBe(0)
  })
  it('clicking at the end of the track returns the maximum', () => {
    expect(positionToValue(300, 100, 200, 0, 100)).toBe(100)
  })
  it('clicking at the center returns the midpoint', () => {
    expect(positionToValue(200, 100, 200, 0, 100)).toBe(50)
  })
  it('clicking before the track clamps to the minimum', () => {
    expect(positionToValue(0, 100, 200, 0, 100)).toBe(0)
  })
  it('clicking after the track clamps to the maximum', () => {
    expect(positionToValue(999, 100, 200, 0, 100)).toBe(100)
  })
})

describe('snapToClosest', () => {
  const values = [1.99, 5.99, 10.99, 30.99, 50.99, 70.99]
  it('returns the exact value when it matches', () => {
    expect(snapToClosest(10.99, values)).toBe(10.99)
  })
  it('snaps to the closest value below', () => {
    expect(snapToClosest(6, values)).toBe(5.99)
  })
  it('snaps to the closest value above', () => {
    expect(snapToClosest(9, values)).toBe(10.99)
  })
})

describe('preventCross', () => {
  it('the min handle does not exceed the max', () => {
    expect(preventCross('min', 80, [20, 60])).toEqual([60, 60])
  })
  it('the max handle does not drop below the min', () => {
    expect(preventCross('max', 10, [20, 60])).toEqual([20, 20])
  })
  it('allows valid moves of the min handle', () => {
    expect(preventCross('min', 30, [20, 60])).toEqual([30, 60])
  })
  it('allows valid moves of the max handle', () => {
    expect(preventCross('max', 50, [20, 60])).toEqual([20, 50])
  })
})