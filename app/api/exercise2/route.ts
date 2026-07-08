import { NextResponse } from 'next/server'

export interface FixedRangeResponse {
  rangeValues: number[]
}

export function GET() {
  const data: FixedRangeResponse = {
    rangeValues: [1.99, 5.99, 10.99, 30.99, 50.99, 70.99],
  }
  return NextResponse.json(data)
}