import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/db'
import { POLICIES_TAG } from '@/lib/policy/load'

export interface DatasetLog {
  dataset: string
  lastChecked: string
  lastUpdated: string
  version: string | null
  status: string
  records: number | null
}

export const loadDatasetLogs = unstable_cache(async (): Promise<DatasetLog[]> => {
  const [logs, runs] = await Promise.all([
    prisma.dataRefreshLog.findMany(),
    prisma.ingestRun.findMany({
      where: { status: 'success' },
      orderBy: { startedAt: 'desc' },
      distinct: ['dataset'],
      select: { dataset: true, recordCount: true },
    }),
  ])
  return logs.map(log => ({
    dataset: log.dataset,
    lastChecked: log.lastChecked.toISOString(),
    lastUpdated: log.lastUpdated.toISOString(),
    version: log.version,
    status: log.status,
    records: runs.find(run => run.dataset === log.dataset)?.recordCount ?? null,
  }))
}, ['data-status'], { tags: [POLICIES_TAG], revalidate: 3600 })
