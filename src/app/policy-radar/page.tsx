import type { Metadata } from 'next'
import { KeyDates } from '@/components/policy/KeyDates'
import { PolicyRadar } from '@/components/policy/PolicyRadar'
import { loadPolicies, loadPoliciesUpdatedAt } from '@/lib/policy/load'
import { keyDates } from '@/lib/policy/timeline'

export const metadata: Metadata = {
  title: 'Policy Radar - H1B Compass',
  description: 'Official H-1B, F-1 and OPT policy changes from the Federal Register, updated daily.',
}

// Served from a saved copy. The daily refresh renews it; this hourly check is a backup.
export const revalidate = 3600

export default async function PolicyRadarPage() {
  const [policies, lastUpdated] = await Promise.all([loadPolicies(), loadPoliciesUpdatedAt()])
  const { upcoming, recent } = keyDates(policies, new Date())
  return (
    <PolicyRadar
      policies={policies}
      lastUpdated={lastUpdated}
      timeline={<KeyDates upcoming={upcoming} recent={recent.slice(0, 4)} />}
    />
  )
}
