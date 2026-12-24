'use client'

import { useState, type ReactNode } from 'react'
import { PolicyCard, type Policy } from '@/components/policy/PolicyCard'
import { formatDate } from '@/lib/format'
import { filterPolicies } from '@/lib/policy/filter'
import { POLICY_TAGS, TAG_LABELS } from '@/lib/policy/classify'

const TYPES = [
  { value: 'all', label: 'All' },
  { value: 'RULE', label: 'Final rules' },
  { value: 'PRORULE', label: 'Proposed rules' },
  { value: 'PRESDOCU', label: 'Presidential' },
  { value: 'NOTICE', label: 'Notices' },
]
const PAGE_SIZE = 50

interface PolicyRadarProps {
  policies: Policy[]
  lastUpdated: string | null
  timeline: ReactNode
}

// Every document arrives with the page, so filtering needs no further requests
export function PolicyRadar({ policies, lastUpdated, timeline }: PolicyRadarProps) {
  const [type, setType] = useState('all')
  const [tag, setTag] = useState('')
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const matches = filterPolicies(policies, { type, tag: tag || null, search })
  const visible = matches.slice(0, visibleCount)

  return (
    <div className="space-y-10">
      <div>
        <h1>Policy Radar</h1>
        <p className="mt-3 max-w-[60ch] text-lg">
          H-1B, F-1 and OPT rules from the Federal Register, checked every day.
          {lastUpdated && ` Last updated ${formatDate(lastUpdated)}.`}
        </p>
      </div>

      {timeline}

      <section aria-label="All documents">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_14rem]">
          <div>
            <label htmlFor="policy-search" className="mb-1.5 block font-semibold">Search</label>
            <input id="policy-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Prevailing wage" className="field" />
          </div>
          <div>
            <label htmlFor="policy-topic" className="mb-1.5 block font-semibold">Topic</label>
            <select id="policy-topic" value={tag} onChange={e => setTag(e.target.value)} className="field">
              <option value="">All topics</option>
              {POLICY_TAGS.map(t => <option key={t} value={t}>{TAG_LABELS[t]}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Document type">
          {TYPES.map(({ value, label }) => (
            <button key={value} onClick={() => setType(value)} aria-pressed={type === value} className="btn">{label}</button>
          ))}
        </div>

        <p className="mb-4 mt-6 text-mute" role="status">
          {matches.length > visible.length
            ? `Showing the newest ${visible.length} of ${matches.length} documents`
            : `Showing ${matches.length} ${matches.length === 1 ? 'document' : 'documents'}`}
        </p>

        {visible.map(policy => <PolicyCard key={policy.id} {...policy} />)}

        {matches.length > visible.length && (
          <button onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)} className="btn">Show more</button>
        )}
        {matches.length === 0 && (
          <div className="border-t border-line py-6">
            <p className="mb-3">Nothing matches these filters.</p>
            <button onClick={() => { setType('all'); setTag(''); setSearch('') }} className="btn">Clear filters</button>
          </div>
        )}
      </section>
    </div>
  )
}
