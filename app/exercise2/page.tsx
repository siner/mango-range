'use client'

import { useState } from 'react'
import { Range } from '@/components/range/range'
import type { RangeValue } from '@/components/range/types'
import { useAsync } from '@/hooks/use-async'
import { fetchFixedRange } from '@/services/range-service'

export default function Exercise2Page() {
  const { data, loading, error } = useAsync(fetchFixedRange)
  const [value, setValue] = useState<RangeValue | null>(null)

  if (loading) return <main style={{ padding: 32 }}>Loading…</main>
  if (error) return <main style={{ padding: 32 }}>Error: {error.message}</main>
  if (!data || data.rangeValues.length === 0) return null

  const { rangeValues } = data
  const current =
    value ?? [rangeValues[0], rangeValues[rangeValues.length - 1]]

  return (
    <main style={{ padding: 32, maxWidth: 480 }}>
      <h1>Exercise 2 — Fixed Values</h1>
      <Range
        mode="fixed"
        values={rangeValues}
        value={current}
        onChange={setValue}
        formatLabel={(v) => `${v.toFixed(2)}€`}
      />
    </main>
  )
}