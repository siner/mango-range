import { NextResponse } from 'next/server'

export interface ContinuousRangeResponse {
  min: number
  max: number
}

export function GET() {
  const data: ContinuousRangeResponse = { min: 1, max: 100 }
  return NextResponse.json(data)
}