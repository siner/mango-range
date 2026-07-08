import type { RangeValue } from './types'

/** Restricts a value to the [min, max] range. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Maps a value from the [min, max] domain to a 0–100 percentage. */
export function valueToPercent(value: number, min: number, max: number): number {
  if (max === min) return 0
  return ((value - min) / (max - min)) * 100
}

/** Maps a 0–100 percentage back to a value in the [min, max] domain. */
export function percentToValue(percent: number, min: number, max: number): number {
  return min + (percent / 100) * (max - min)
}

/**
 * Translates a pointer position (px) over the track into a domain value.
 * clientX = pointer position; trackLeft/trackWidth = track geometry.
 */
export function positionToValue(
  clientX: number,
  trackLeft: number,
  trackWidth: number,
  min: number,
  max: number,
): number {
  if (trackWidth === 0) return min
  const percent = clamp(((clientX - trackLeft) / trackWidth) * 100, 0, 100)
  return percentToValue(percent, min, max)
}

/** Returns the value from the array closest to the given value (fixed mode). */
export function snapToClosest(value: number, values: number[]): number {
  return values.reduce((prev, curr) =>
    Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev,
  )
}

/**
 * Prevents handles from crossing each other.
 * For the 'min' handle: never above the max value.
 * For the 'max' handle: never below the min value.
 */
export function preventCross(
  handle: 'min' | 'max',
  candidate: number,
  current: RangeValue,
): RangeValue {
  const [lo, hi] = current
  if (handle === 'min') return [Math.min(candidate, hi), hi]
  return [lo, Math.max(candidate, lo)]
}