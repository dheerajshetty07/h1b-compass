import type { Policy } from '@/components/policy/PolicyCard'

export interface PolicyFilters {
  type: string // 'all' or a Federal Register type code
  tag: string | null
  search: string
}

export function filterPolicies(policies: Policy[], { type, tag, search }: PolicyFilters): Policy[] {
  const text = search.trim().toLowerCase()
  return policies.filter(policy =>
    (type === 'all' || policy.type === type) &&
    (!tag || policy.tags.includes(tag)) &&
    (!text || policy.title.toLowerCase().includes(text) || (policy.abstract?.toLowerCase().includes(text) ?? false))
  )
}
