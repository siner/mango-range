import type { ContinuousRangeResponse } from '@/app/api/exercise1/route'
import type { FixedRangeResponse } from '@/app/api/exercise2/route'

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Request to ${url} failed with status ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function fetchContinuousRange(): Promise<ContinuousRangeResponse> {
  return getJson<ContinuousRangeResponse>('/api/exercise1')
}

export function fetchFixedRange(): Promise<FixedRangeResponse> {
  return getJson<FixedRangeResponse>('/api/exercise2')
}