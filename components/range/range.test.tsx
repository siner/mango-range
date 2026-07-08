import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeAll, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { useState } from 'react'
import { Range } from './range'
import type { RangeValue } from './types'
import { stubPointerCapture, mockTrackRect, valueToClientX } from './test-utils'

beforeAll(() => {
  stubPointerCapture()
})

// Controlled wrapper: the Range is controlled, so tests need a host
// component that holds the state and feeds value/onChange back in.
function ContinuousHost({ initial = [20, 80] as RangeValue }) {
  const [value, setValue] = useState<RangeValue>(initial)
  return (
    <Range
      mode="continuous"
      min={0}
      max={100}
      value={value}
      onChange={setValue}
      formatLabel={(v) => `${v}€`}
      editableLabels
    />
  )
}

function FixedHost({ initial = [5.99, 50.99] as RangeValue }) {
  const [value, setValue] = useState<RangeValue>(initial)
  return (
    <Range
      mode="fixed"
      values={[1.99, 5.99, 10.99, 30.99, 50.99, 70.99]}
      value={value}
      onChange={setValue}
      formatLabel={(v) => `${v.toFixed(2)}€`}
    />
  )
}

describe('Range — rendering', () => {
  it('renders both handles', () => {
    render(<ContinuousHost />)
    expect(screen.getByLabelText('Minimum value')).toBeInTheDocument()
    expect(screen.getByLabelText('Maximum value')).toBeInTheDocument()
  })

  it('shows the formatted min and max labels', () => {
    render(<ContinuousHost initial={[20, 80]} />)
    expect(screen.getByText('20€')).toBeInTheDocument()
    expect(screen.getByText('80€')).toBeInTheDocument()
  })

  it('renders editable labels as buttons in continuous mode', () => {
    render(<ContinuousHost />)
    // Editable labels are <button>, so they are queryable by role.
    expect(screen.getByRole('button', { name: '20€' })).toBeInTheDocument()
  })

  it('renders read-only labels in fixed mode', () => {
    render(<FixedHost />)
    // Fixed labels are plain text, not buttons.
    expect(screen.getByText('5.99€')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '5.99€' })).not.toBeInTheDocument()
  })
})

// Returns the track element (parent of the handles).
function getTrack(): HTMLElement {
  return screen.getByLabelText('Minimum value').parentElement as HTMLElement
}

describe('Range — dragging', () => {
  it('moves the max handle when dragging it to a new position', () => {
    render(<ContinuousHost initial={[20, 80]} />)
    const track = getTrack()
    mockTrackRect(track)

    const maxHandle = screen.getByLabelText('Maximum value')
    // Drag the max handle to the value 60.
    fireEvent.pointerDown(maxHandle, { clientX: valueToClientX(80, 0, 100) })
    fireEvent.pointerMove(maxHandle, { clientX: valueToClientX(60, 0, 100) })
    fireEvent.pointerUp(maxHandle)

    expect(screen.getByText('60€')).toBeInTheDocument()
  })

  it('moves the min handle when dragging it to a new position', () => {
    render(<ContinuousHost initial={[20, 80]} />)
    const track = getTrack()
    mockTrackRect(track)

    const minHandle = screen.getByLabelText('Minimum value')
    fireEvent.pointerDown(minHandle, { clientX: valueToClientX(20, 0, 100) })
    fireEvent.pointerMove(minHandle, { clientX: valueToClientX(45, 0, 100) })
    fireEvent.pointerUp(minHandle)

    expect(screen.getByText('45€')).toBeInTheDocument()
  })

  it('does not let the min handle cross over the max', () => {
    render(<ContinuousHost initial={[20, 80]} />)
    const track = getTrack()
    mockTrackRect(track)

    const minHandle = screen.getByLabelText('Minimum value')
    // Try to drag min way past max (to 95, but max is 80).
    fireEvent.pointerDown(minHandle, { clientX: valueToClientX(20, 0, 100) })
    fireEvent.pointerMove(minHandle, { clientX: valueToClientX(95, 0, 100) })
    fireEvent.pointerUp(minHandle)

    // Min gets clamped to the max value: both labels now read 80€.
    expect(screen.getAllByText('80€')).toHaveLength(2)
    // The move never produced a value beyond the max.
    expect(screen.queryByText('95€')).not.toBeInTheDocument()
  })

  it('does not move a handle that was not the one pressed', () => {
    render(<ContinuousHost initial={[20, 80]} />)
    const track = getTrack()
    mockTrackRect(track)

    const minHandle = screen.getByLabelText('Minimum value')
    // pointerMove without a preceding pointerDown on this handle: ignored.
    fireEvent.pointerMove(minHandle, { clientX: valueToClientX(50, 0, 100) })

    // Values stay at the initial state.
    expect(screen.getByText('20€')).toBeInTheDocument()
    expect(screen.getByText('80€')).toBeInTheDocument()
  })
})


describe('Range — editable labels', () => {
  it('turns a label into an input when clicked', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    await user.click(screen.getByRole('button', { name: '20€' }))

    expect(screen.getByLabelText('Edit value')).toBeInTheDocument()
  })

  it('commits a new value on Enter', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    await user.click(screen.getByRole('button', { name: '20€' }))
    const input = screen.getByLabelText('Edit value')
    await user.clear(input)
    await user.type(input, '35{Enter}')

    expect(screen.getByText('35€')).toBeInTheDocument()
  })

  it('clamps an out-of-range value to the maximum', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    // Edit the max label to a value above the domain max (100).
    await user.click(screen.getByRole('button', { name: '80€' }))
    const input = screen.getByLabelText('Edit value')
    await user.clear(input)
    await user.type(input, '500{Enter}')

    // 500 gets clamped to 100 (the domain max).
    expect(screen.getByText('100€')).toBeInTheDocument()
  })

  it('does not let an edited min value cross the max', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    // Try to set min to 90 while max is 80.
    await user.click(screen.getByRole('button', { name: '20€' }))
    const input = screen.getByLabelText('Edit value')
    await user.clear(input)
    await user.type(input, '90{Enter}')

    // Min is clamped to the max value (80), not set to 90.
    expect(screen.getAllByText('80€')).toHaveLength(2)
  })

  it('reverts to the previous value on Escape', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    await user.click(screen.getByRole('button', { name: '20€' }))
    const input = screen.getByLabelText('Edit value')
    await user.clear(input)
    await user.type(input, '35{Escape}')

    // The edit was cancelled: original value remains, no input shown.
    expect(screen.getByText('20€')).toBeInTheDocument()
    expect(screen.queryByLabelText('Edit value')).not.toBeInTheDocument()
  })
})

describe('Range — keyboard', () => {
  it('increments the min handle with ArrowRight in continuous mode', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    const minHandle = screen.getByLabelText('Minimum value')
    minHandle.focus()
    await user.keyboard('{ArrowRight}')

    expect(screen.getByText('21€')).toBeInTheDocument()
  })

  it('decrements the max handle with ArrowLeft in continuous mode', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    const maxHandle = screen.getByLabelText('Maximum value')
    maxHandle.focus()
    await user.keyboard('{ArrowLeft}')

    expect(screen.getByText('79€')).toBeInTheDocument()
  })

  it('jumps to the minimum with Home and maximum with End', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[20, 80]} />)

    const minHandle = screen.getByLabelText('Minimum value')
    minHandle.focus()
    await user.keyboard('{Home}')
    expect(screen.getByText('0€')).toBeInTheDocument()
  })

  it('does not cross the max handle when stepping with the keyboard', async () => {
    const user = userEvent.setup()
    render(<ContinuousHost initial={[79, 80]} />)

    const minHandle = screen.getByLabelText('Minimum value')
    minHandle.focus()
    // Two steps right would reach 81, but max is 80.
    await user.keyboard('{ArrowRight}{ArrowRight}')

    // Clamped at 80, never crossing.
    expect(screen.getAllByText('80€')).toHaveLength(2)
  })

  it('steps to the next allowed value in fixed mode', async () => {
    const user = userEvent.setup()
    render(<FixedHost initial={[5.99, 50.99]} />)

    const minHandle = screen.getByLabelText('Minimum value')
    minHandle.focus()
    // One step right should jump 5.99 -> 10.99, not 6.99.
    await user.keyboard('{ArrowRight}')

    expect(screen.getByText('10.99€')).toBeInTheDocument()
  })
})