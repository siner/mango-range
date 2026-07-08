'use client'

import { useState } from 'react'
import { Range } from '@/components/range/range'
import type { RangeValue } from '@/components/range/types'
import { useAsync } from '@/hooks/use-async'
import { fetchContinuousRange } from '@/services/range-service'

export default function Exercise1Page() {
  const { data, loading, error } = useAsync(fetchContinuousRange)
  const [value, setValue] = useState<RangeValue | null>(null)

  if (loading) return <main style={{ padding: 32 }}>Loading…</main>
  if (error) return <main style={{ padding: 32 }}>Error: {error.message}</main>
  if (!data) return null

  const current = value ?? [data.min, data.max]

  return (
    <main style={{ padding: 32, maxWidth: 480 }}>
      <h1>Exercise 1 — Normal Range</h1>
      <Range
        mode="continuous"
        min={data.min}
        max={data.max}
        value={current}
        onChange={setValue}
        formatLabel={(v) => `${v}€`}
        editableLabels
      />
    </main>
  )
}