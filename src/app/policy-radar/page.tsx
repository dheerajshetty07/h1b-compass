import type { Metadata } from 'next'
import { PolicyRadar } from '@/components/PolicyRadar'
import { loadPolicies, loadPoliciesUpdatedAt } from '@/lib/policy/load'

export const metadata: Metadata = {
  title: 'Policy Radar - H1B Compass',
  description: 'Official H-1B, F-1 and OPT policy changes from the Federal Register, updated daily.',
}

// Served from a saved copy. The daily refresh renews it; this hourly check is a backup.
export const revalidate = 3600

export default async function PolicyRadarPage() {
  const [policies, lastUpdated] = await Promise.all([loadPolicies(), loadPoliciesUpdatedAt()])
  return <PolicyRadar policies={policies} lastUpdated={lastUpdated} />
}
