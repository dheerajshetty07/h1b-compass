// Matches a job title to SOC occupations, with the evidence for each match

import { NextRequest, NextResponse } from 'next/server'
import { matchJobTitle, titleIndexMeta } from '@/lib/soc'

const MAX_TITLE_LENGTH = 200

function respond(title: unknown) {
  if (typeof title !== 'string' || !title.trim()) {
    return NextResponse.json({ error: 'A job title is required' }, { status: 400 })
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return NextResponse.json({ error: `Job titles can be up to ${MAX_TITLE_LENGTH} characters` }, { status: 400 })
  }
  return NextResponse.json({ jobTitle: title.trim(), ...matchJobTitle(title), source: titleIndexMeta })
}

export async function GET(request: NextRequest) {
  return respond(request.nextUrl.searchParams.get('q'))
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  return respond(body?.jobTitle)
}
