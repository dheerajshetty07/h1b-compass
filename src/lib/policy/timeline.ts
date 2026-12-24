// Dates that matter, read from the Federal Register documents we already track
import type { Policy } from '@/components/policy/PolicyCard'

export interface KeyDate {
  date: string // "2027-02-09"
  kind: 'effective' | 'comments'
  title: string
  url: string
}

const RECENT_DAYS = 120

export function keyDates(policies: Policy[], now: Date): { upcoming: KeyDate[]; recent: KeyDate[] } {
  const today = now.toISOString().slice(0, 10)
  const since = new Date(now.getTime() - RECENT_DAYS * 86_400_000).toISOString().slice(0, 10)

  const dates: KeyDate[] = []
  for (const { title, officialUrl: url, type, effectiveDate, impactSummary } of policies) {
    if (type === 'RULE' && effectiveDate) dates.push({ date: effectiveDate, kind: 'effective', title, url })
    const deadline = impactSummary?.bullets.join(' ').match(/Comment deadline: (\d{4}-\d{2}-\d{2})/)?.[1]
    if (deadline) dates.push({ date: deadline, kind: 'comments', title, url })
  }
  dates.sort((a, b) => a.date.localeCompare(b.date))
  return {
    upcoming: dates.filter(d => d.date >= today),
    recent: dates.filter(d => d.date < today && d.date >= since).reverse(),
  }
}
