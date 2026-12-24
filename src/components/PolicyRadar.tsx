'use client'

import { useState } from 'react'
import { PolicyCard, type Policy } from '@/components/PolicyCard'
import { formatDate } from '@/lib/format-date'
import { filterPolicies } from '@/lib/policy/filter'
import { POLICY_TAGS } from '@/lib/policy/classify'
import { Search, Filter, RefreshCw, Radar } from 'lucide-react'

type FilterType = 'all' | 'RULE' | 'PRORULE' | 'PRESDOCU' | 'NOTICE'

const PAGE_SIZE = 50

interface PolicyRadarProps {
    policies: Policy[]
    lastUpdated: string | null
}

// Every document arrives with the page, so filtering needs no further requests
export function PolicyRadar({ policies, lastUpdated }: PolicyRadarProps) {
    const [typeFilter, setTypeFilter] = useState<FilterType>('all')
    const [tagFilter, setTagFilter] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

    const matches = filterPolicies(policies, { type: typeFilter, tag: tagFilter, search: searchQuery })
    const visible = matches.slice(0, visibleCount)

    return (
        <div className="space-y-6 sm:space-y-8 px-4">
            {/* Header */}
            <div>
                <h1 className="section-header text-2xl sm:text-3xl mb-2 text-foreground">
                    <Radar className="w-6 h-6 sm:w-8 sm:h-8 text-primary" strokeWidth={1.5} />
                    Policy Radar
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground">
                    Track official policy changes from the Federal Register.
                </p>
            </div>

            {/* Filters */}
            <div className="card">
                <div className="flex flex-col gap-4">
                    <div className="flex-1 relative">
                        <Search
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-subtle pointer-events-none"
                            strokeWidth={2}
                        />
                        <input
                            type="text"
                            placeholder="Search policies..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="input-field"
                            style={{ paddingLeft: '2.5rem' }}
                        />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <Filter className="w-4 h-4 text-foreground-subtle flex-shrink-0" strokeWidth={2} />
                        <div className="flex gap-1 flex-wrap">
                            {[
                                { value: 'all', label: 'All' },
                                { value: 'RULE', label: 'Final' },
                                { value: 'PRORULE', label: 'Proposed' },
                                { value: 'PRESDOCU', label: 'Presidential' },
                                { value: 'NOTICE', label: 'Notice' }
                            ].map(opt => (
                                <button
                                    key={opt.value}
                                    onClick={() => setTypeFilter(opt.value as FilterType)}
                                    className={typeFilter === opt.value ? 'pill-btn-active' : 'pill-btn'}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-xs pt-1 text-foreground-subtle">Topics:</span>
                    <button
                        onClick={() => setTagFilter(null)}
                        className={`text-xs px-2.5 py-1 rounded-md transition-colors border ${tagFilter === null
                            ? 'bg-accent border-primary text-primary'
                            : 'bg-secondary border-transparent hover:border-border text-muted-foreground'
                            }`}
                    >
                        All
                    </button>
                    {POLICY_TAGS.map(tag => (
                        <button
                            key={tag}
                            onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                            className={`text-xs px-2.5 py-1 rounded-md transition-colors border ${tagFilter === tag
                                ? 'bg-accent border-primary text-primary'
                                : 'bg-secondary border-transparent hover:border-border text-muted-foreground'
                                }`}
                        >
                            #{tag}
                        </button>
                    ))}
                </div>
            </div>

            {/* Results count */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <p className="text-sm text-muted-foreground" role="status">
                    {matches.length > visible.length
                        ? `Showing the newest ${visible.length} of ${matches.length} documents`
                        : `Showing ${matches.length} ${matches.length === 1 ? 'document' : 'documents'}`}
                </p>
                <div className="flex items-center gap-2 text-xs text-foreground-subtle">
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
                    Last updated: {lastUpdated ? formatDate(lastUpdated) : 'unknown'}
                </div>
            </div>

            {/* Policy List */}
            <div className="space-y-4">
                {visible.map(policy => <PolicyCard key={policy.id} {...policy} />)}

                {matches.length > visible.length && (
                    <button onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)} className="pill-btn mx-auto block">
                        Show more
                    </button>
                )}

                {matches.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        <p>No policies match your filters.</p>
                        <button
                            onClick={() => { setTypeFilter('all'); setTagFilter(null); setSearchQuery('') }}
                            className="mt-2 text-primary"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>

            {/* Source Attribution */}
            <div className="text-center text-xs pt-8 border-t border-border text-foreground-subtle">
                Data sourced from{' '}
                <a
                    href="https://www.federalregister.gov"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary"
                >
                    Federal Register API
                </a>
                {' '}• Policy summaries are auto-generated for convenience
            </div>
        </div>
    )
}
