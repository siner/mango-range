'use client'

import { useCallback, useRef, useState } from 'react'
import type { RangeValue } from './types'
import { positionToValue, preventCross, clamp } from './utils'

export type Handle = 'min' | 'max'

interface UseRangeDragParams {
  min: number
  max: number
  value: RangeValue
  onChange: (value: RangeValue) => void
  transform: (raw: number) => number
  stepValue: (current: number, direction: 1 | -1) => number
}

export function useRangeDrag({ min, max, value, onChange, transform, stepValue }: UseRangeDragParams) {
    const trackRef = useRef<HTMLDivElement>(null)
    const [activeHandle, setActiveHandle] = useState<Handle | null>(null)

    const moveHandle = useCallback(
        (handle: Handle, clientX: number) => {
        const track = trackRef.current
        if (!track) return
        const { left, width } = track.getBoundingClientRect()
        const raw = positionToValue(clientX, left, width, min, max)
        onChange(preventCross(handle, transform(raw), value))
        },
        [min, max, value, onChange, transform],
    )

    const onPointerDown = useCallback(
        (handle: Handle) => (event: React.PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        setActiveHandle(handle)
        moveHandle(handle, event.clientX)
        },
        [moveHandle],
    )

    const onPointerMove = useCallback(
        (handle: Handle) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (activeHandle !== handle) return
        moveHandle(handle, event.clientX)
        },
        [activeHandle, moveHandle],
    )

    const onPointerUp = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.releasePointerCapture?.(event.pointerId)
        setActiveHandle(null)
    }, [])

    const onKeyDown = useCallback(
    (handle: Handle) => (event: React.KeyboardEvent<HTMLButtonElement>) => {
        const [lo, hi] = value
        const currentValue = handle === 'min' ? lo : hi
        let next: number | null = null

        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        next = stepValue(currentValue, 1)
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        next = stepValue(currentValue, -1)
        } else if (event.key === 'Home') {
        next = min
        } else if (event.key === 'End') {
        next = max
        }

        if (next === null) return
        event.preventDefault()
        onChange(preventCross(handle, clamp(next, min, max), value))
    },
    [value, onChange, min, max, stepValue],
    )

 return { trackRef, activeHandle, onPointerDown, onPointerMove, onPointerUp, onKeyDown }
}