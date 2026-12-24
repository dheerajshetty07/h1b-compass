import { Dashboard } from '@/components/Dashboard'
import { PolicyCard } from '@/components/PolicyCard'
import { loadPolicies } from '@/lib/policy/load'

// Served from a saved copy. The daily refresh renews it; this hourly check is a backup.
export const revalidate = 3600

export default async function HomePage() {
  const policies = await loadPolicies(5)

  return (
    <Dashboard
      policyFeed={policies.length > 0 ? (
        policies.map(policy => <PolicyCard key={policy.id} {...policy} />)
      ) : (
        <div className="card p-8 text-center text-muted-foreground">No policy updates found.</div>
      )}
    />
  )
}
