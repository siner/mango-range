export type RangeValue = [number, number]

interface BaseRangeProps {
  value: RangeValue
  onChange: (value: RangeValue) => void
  formatLabel?: (value: number) => string
  editableLabels?: boolean
}

export interface ContinuousRangeProps extends BaseRangeProps {
  mode: 'continuous'
  min: number
  max: number
}

export interface FixedRangeProps extends BaseRangeProps {
  mode: 'fixed'
  values: number[]
}


export type RangeProps = ContinuousRangeProps | FixedRangeProps