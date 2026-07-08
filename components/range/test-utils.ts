import { vi } from 'vitest'

/** Track geometry we simulate in jsdom: starts at x=0, 200px wide. */
export const TRACK_LEFT = 0
export const TRACK_WIDTH = 200

/**
 * Forces a known bounding box on the track element, since jsdom does not
 * compute layout and returns all zeros by default.
 */
export function mockTrackRect(track: HTMLElement) {
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
    left: TRACK_LEFT,
    width: TRACK_WIDTH,
    top: 0,
    height: 4,
    right: TRACK_WIDTH,
    bottom: 4,
    x: TRACK_LEFT,
    y: 0,
    toJSON: () => {},
  })
}

/**
 * Converts a domain value into the clientX a pointer event should carry,
 * given the simulated track geometry. Inverse of positionToValue.
 */
export function valueToClientX(value: number, min: number, max: number): number {
  const percent = (value - min) / (max - min)
  return TRACK_LEFT + percent * TRACK_WIDTH
}

/** Stubs pointer capture methods, which jsdom does not implement. */
export function stubPointerCapture() {
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = vi.fn()
    Element.prototype.releasePointerCapture = vi.fn()
  }
}