'use client'

import { useCallback } from 'react'
import type { RangeProps } from './types'
import { valueToPercent, snapToClosest, preventCross } from './utils'
import { useRangeDrag } from './use-range-drag'
import styles from './range.module.css'
import { EditableLabel } from './editable-label'


export function Range(props: RangeProps) {
  const { value, onChange, formatLabel = String, editableLabels = false } = props

  // Normalize both modes into a domain [min, max] + a value transform.
  const fixedValues = props.mode === 'fixed' ? props.values : null
  const min = props.mode === 'fixed' ? props.values[0] : props.min
  const max = props.mode === 'fixed' ? props.values[props.values.length - 1] : props.max

  const transform = useCallback(
    (raw: number) => (fixedValues ? snapToClosest(raw, fixedValues) : Math.round(raw)),
    [fixedValues],
  )

  const { trackRef, activeHandle, onPointerDown, onPointerMove, onPointerUp } = useRangeDrag({
    min,
    max,
    value,
    onChange,
    transform,
  })

  const [minValue, maxValue] = value
  const minPercent = valueToPercent(minValue, min, max)
  const maxPercent = valueToPercent(maxValue, min, max)

  const commitLabel = (handle: 'min' | 'max') => (newValue: number) => {
    onChange(preventCross(handle, newValue, value))
  }

  return (
    <div className={`${styles.root} ${activeHandle ? styles.dragging : ''}`}>
        {editableLabels ? (
        <EditableLabel
            value={minValue}
            min={min}
            max={max}
            format={formatLabel}
            onCommit={commitLabel('min')}
        />
        ) : (
        <span className={styles.label}>{formatLabel(minValue)}</span>
        )}

        <div className={styles.track} ref={trackRef}>
            <div
            className={styles.trackFilled}
            style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
            />
            <button
            type="button"
            className={`${styles.handle} ${activeHandle === 'min' ? styles.handleActive : ''}`}
            style={{ left: `${minPercent}%` }}
            onPointerDown={onPointerDown('min')}
            onPointerMove={onPointerMove('min')}
            onPointerUp={onPointerUp}
            aria-label="Minimum value"
            />
            <button
            type="button"
            className={`${styles.handle} ${activeHandle === 'max' ? styles.handleActive : ''}`}
            style={{ left: `${maxPercent}%` }}
            onPointerDown={onPointerDown('max')}
            onPointerMove={onPointerMove('max')}
            onPointerUp={onPointerUp}
            aria-label="Maximum value"
            />
        </div>

        {editableLabels ? (
        <EditableLabel
            value={maxValue}
            min={min}
            max={max}
            format={formatLabel}
            onCommit={commitLabel('max')}
        />
        ) : (
        <span className={styles.label}>{formatLabel(maxValue)}</span>
        )}

    </div>
  )
}