import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchContinuousRange, fetchFixedRange } from './range-service'

describe('range-service', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetchContinuousRange returns the parsed payload', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ min: 1, max: 100 }),
      }),
    )

    await expect(fetchContinuousRange()).resolves.toEqual({ min: 1, max: 100 })
    expect(fetch).toHaveBeenCalledWith('/api/exercise1')
  })

  it('fetchFixedRange returns the parsed payload', async () => {
    const rangeValues = [1.99, 5.99, 10.99, 30.99, 50.99, 70.99]
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ rangeValues }),
      }),
    )

    await expect(fetchFixedRange()).resolves.toEqual({ rangeValues })
    expect(fetch).toHaveBeenCalledWith('/api/exercise2')
  })

  it('throws when the response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: () => Promise.resolve({}) }),
    )

    await expect(fetchContinuousRange()).rejects.toThrow(/status 500/)
  })
})