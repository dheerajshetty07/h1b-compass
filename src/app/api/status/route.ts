// Data freshness for every dataset

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [logs, policyDocumentCount] = await Promise.all([
      prisma.dataRefreshLog.findMany({
        orderBy: { dataset: 'asc' },
        select: { dataset: true, lastChecked: true, lastUpdated: true, version: true, status: true },
      }),
      prisma.policyDocument.count(),
    ])
    return NextResponse.json({ datasets: logs, policyDocumentCount, timestamp: new Date().toISOString() })
  } catch (error) {
    console.error('Status API error:', error)
    return NextResponse.json({ error: 'Failed to read data status' }, { status: 500 })
  }
}
