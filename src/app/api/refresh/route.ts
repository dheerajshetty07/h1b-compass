// Refreshes Federal Register data. Vercel Cron calls this with GET and the CRON_SECRET bearer token.

import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { ingestFederalRegister } from '@/lib/ingest/federal-register'
import { POLICIES_TAG } from '@/lib/policy/load'
import { checkRefreshAuth } from '@/lib/refresh-auth'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function refresh(request: NextRequest) {
  const auth = checkRefreshAuth(request.headers.get('authorization'), process.env.CRON_SECRET)
  if (auth === 'not-configured') {
    console.error('Refresh blocked: CRON_SECRET is not set')
    return NextResponse.json({ error: 'Refresh is not configured' }, { status: 503 })
  }
  if (auth === 'unauthorized') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { recordCount } = await ingestFederalRegister()
    revalidateTag(POLICIES_TAG, 'max')
    return NextResponse.json({ success: true, recordsProcessed: recordCount, timestamp: new Date().toISOString() })
  } catch (error) {
    console.error('Refresh failed:', error)
    return NextResponse.json({ error: 'Refresh failed' }, { status: 500 })
  }
}

export { refresh as GET, refresh as POST }
