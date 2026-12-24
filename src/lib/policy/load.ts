import { unstable_cache } from 'next/cache'
import type { Policy } from '@/components/policy/PolicyCard'
import { prisma } from '@/lib/db'

// Pages that use these loaders are tagged with this. Renew them with revalidateTag(POLICIES_TAG, 'max'),
// which keeps serving the old page until the new one is ready.
export const POLICIES_TAG = 'policies'
const CACHE = { tags: [POLICIES_TAG], revalidate: 3600 }

// Errors are not caught on purpose: when renewing a page fails, Next.js keeps serving
// the last good version.
export const loadPolicies = unstable_cache(async (limit?: number): Promise<Policy[]> => {
  const rows = await prisma.policyDocument.findMany({
    orderBy: [{ publicationDate: 'desc' }, { id: 'asc' }],
    take: limit,
    select: {
      id: true, title: true, type: true, status: true, publicationDate: true, effectiveDate: true,
      abstract: true, officialUrl: true, pdfUrl: true, tags: true, impactSummary: true, fetchedAt: true,
    },
  })
  return rows.map(row => ({
    ...row,
    publicationDate: row.publicationDate.toISOString().slice(0, 10),
    effectiveDate: row.effectiveDate?.toISOString().slice(0, 10) ?? null,
    tags: row.tags ? row.tags.split(',') : [],
    impactSummary: row.impactSummary ? JSON.parse(row.impactSummary) : null,
    fetchedAt: row.fetchedAt.toISOString(),
  }))
}, ['policies'], CACHE)

export const loadPoliciesUpdatedAt = unstable_cache(async (): Promise<string | null> => {
  const log = await prisma.dataRefreshLog.findUnique({
    where: { dataset: 'federal_register' },
    select: { lastUpdated: true },
  })
  return log?.lastUpdated.toISOString() ?? null
}, ['policies-updated-at'], CACHE)
