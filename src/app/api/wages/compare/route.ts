// Wage levels for up to 10 occupations in one area, today and estimated under the new rule
import { NextRequest, NextResponse } from 'next/server'
import { compareWages } from '@/lib/wages/compare'

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const socCodes = params.get('soc')?.split(',') ?? []
  const areaCode = params.get('area') ?? ''
  if (socCodes.length === 0 || socCodes.length > 10 || !socCodes.every(c => /^\d{2}-\d{4}$/.test(c)) || !/^\d{5,7}$/.test(areaCode)) {
    return NextResponse.json({ error: 'Use ?soc=15-1252,15-2051&area=35620 with 1 to 10 occupation codes' }, { status: 400 })
  }

  try {
    return NextResponse.json(await compareWages(socCodes, areaCode), {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (error) {
    console.error('Wage comparison error:', error)
    return NextResponse.json({ error: 'Wages could not be loaded' }, { status: 500 })
  }
}
