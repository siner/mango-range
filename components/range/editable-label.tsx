'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './range.module.css'

interface EditableLabelProps {
  value: number
  min: number
  max: number
  format: (value: number) => string
  onCommit: (value: number) => void
}

export function EditableLabel({ value, min, max, format, onCommit }: EditableLabelProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.select()
  }, [editing])

  function startEditing() {
    setDraft(String(value))
    setEditing(true)
  }

  function commit() {
    const parsed = Number(draft)
    if (draft.trim() !== '' && !Number.isNaN(parsed)) {
      const clamped = Math.min(Math.max(parsed, min), max)
      onCommit(clamped)
    }
    setEditing(false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') commit()
    if (event.key === 'Escape') setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        className={styles.labelInput}
        value={draft}
        min={min}
        max={max}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        aria-label="Edit value"
      />
    )
  }

  return (
    <button type="button" className={styles.labelButton} onClick={startEditing}>
      {format(value)}
    </button>
  )
}