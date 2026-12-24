// src/app/page.tsx
// Home Dashboard - Policy feed, example roles, stage checklist
'use client'

import { useState, useEffect } from 'react'
import { PolicyCard, type Policy } from '@/components/PolicyCard'
import { ChevronDown, ExternalLink, CheckCircle, Clock, Layers, Radio, MapPin } from 'lucide-react'
import Link from 'next/link'

const EXAMPLE_ROLES = [
  { title: 'Software Engineer', location: 'San Francisco, CA' },
  { title: 'Data Analyst', location: 'New York, NY' },
  { title: 'Machine Learning Engineer', location: 'Seattle, WA' }
]

// Stage checklist data
const STAGE_CHECKLISTS = {
  'F-1': [
    { label: 'Maintain valid F-1 status', done: true },
    { label: 'Apply for OPT before graduation', done: false },
    { label: 'Understand 90-day unemployment limit', done: false },
    { label: 'Research H-1B cap timeline', done: false }
  ],
  'OPT': [
    { label: 'File I-765 for EAD', done: true },
    { label: 'Report employment to school', done: true },
    { label: 'Plan for STEM OPT if eligible', done: false },
    { label: 'Monitor H-1B registration period (March)', done: false }
  ],
  'STEM OPT': [
    { label: '24-month STEM extension approved', done: true },
    { label: 'I-983 training plan filed', done: true },
    { label: 'Register for H-1B selection (FY 2028)', done: false },
    { label: 'Negotiate wage level strategy', done: false }
  ],
  'H-1B': [
    { label: 'Selected in lottery', done: false },
    { label: 'LCA certified', done: false },
    { label: 'I-129 petition filed', done: false },
    { label: 'Visa stamping (if applicable)', done: false }
  ]
}

export default function HomePage() {
  const [selectedStage, setSelectedStage] = useState<keyof typeof STAGE_CHECKLISTS>('STEM OPT')
  const [expandedStage, setExpandedStage] = useState(true)
  const [policies, setPolicies] = useState<Policy[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPolicies() {
      try {
        const res = await fetch('/api/policies?limit=5')
        if (res.ok) {
          const data = await res.json()
          setPolicies(data.items)
        }
      } catch (error) {
        console.error('Failed to fetch policies', error)
      } finally {
        setLoading(false)
      }
    }
    fetchPolicies()
  }, [])

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-6 sm:py-8 px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 tracking-tight text-foreground">
          Your H-1B <span className="text-primary">Command Center</span>
        </h1>
        <p className="text-base sm:text-lg max-w-2xl mx-auto text-muted-foreground">
          Track policy changes, analyze prevailing wages, and plan your immigration strategy—all from verified government sources.
        </p>
      </div>

      {/* Stage Selector */}
      <div className="flex flex-wrap justify-center gap-2 px-4">
        {Object.keys(STAGE_CHECKLISTS).map(stage => (
          <button
            key={stage}
            onClick={() => setSelectedStage(stage as keyof typeof STAGE_CHECKLISTS)}
            className={selectedStage === stage ? 'pill-btn-active' : 'pill-btn'}
          >
            {stage}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6 px-4">
        {/* Policy Feed */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="section-header">
              <Radio className="w-5 h-5" strokeWidth={1.5} />
              What Changed?
            </h2>
            <Link href="/policy-radar" className="text-sm font-medium text-primary">
              View all →
            </Link>
          </div>

          <div className="space-y-4 stagger-children">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="card h-48 animate-pulse bg-muted" />
                ))}
              </div>
            ) : policies.length > 0 ? (
              policies.map(policy => (
                <PolicyCard
                  key={policy.id}
                  title={policy.title}
                  type={policy.type}
                  status={policy.status}
                  publicationDate={policy.publicationDate}
                  effectiveDate={policy.effectiveDate}
                  officialUrl={policy.officialUrl}
                  pdfUrl={policy.pdfUrl}
                  tags={policy.tags}
                  impactSummary={policy.impactSummary}
                  fetchedAt={policy.fetchedAt}
                />
              ))
            ) : (
              <div className="card p-8 text-center text-muted-foreground">
                No policy updates found.
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Example roles */}
          <div className="card">
            <h3 className="section-header text-base mb-4">
              <Layers className="w-5 h-5" strokeWidth={1.5} />
              Example Roles
            </h3>

            <div className="space-y-3">
              {EXAMPLE_ROLES.map(role => (
                <Link
                  key={role.title}
                  href={`/wage-strategy?${new URLSearchParams(role)}`}
                  className="block p-3 rounded-xl transition-colors bg-secondary border border-border hover:border-primary"
                >
                  <div className="font-medium text-sm text-foreground mb-1">{role.title}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" strokeWidth={2} />
                    {role.location}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Stage Checklist */}
          <div className="card">
            <button
              onClick={() => setExpandedStage(!expandedStage)}
              className="flex items-center justify-between w-full text-left"
            >
              <h3 className="section-header text-base">
                <CheckCircle className="w-5 h-5" strokeWidth={1.5} />
                {selectedStage} Checklist
              </h3>
              <ChevronDown
                className={`w-5 h-5 transition-transform text-muted-foreground ${expandedStage ? 'rotate-180' : ''}`}
                strokeWidth={1.5}
              />
            </button>

            {expandedStage && (
              <div className="mt-4 space-y-2">
                {STAGE_CHECKLISTS[selectedStage].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-2.5 rounded-lg"
                    style={{
                      background: item.done ? 'var(--success-bg)' : 'var(--secondary)'
                    }}
                  >
                    {item.done ? (
                      <CheckCircle className="w-4 h-4 flex-shrink-0 text-success" strokeWidth={2} />
                    ) : (
                      <Clock className="w-4 h-4 flex-shrink-0 text-foreground-subtle" strokeWidth={2} />
                    )}
                    <span
                      className={`text-sm ${item.done ? 'text-foreground' : 'text-muted-foreground'}`}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="card">
            <h3 className="section-header text-base mb-4">
              <ExternalLink className="w-5 h-5" strokeWidth={1.5} />
              Official Sources
            </h3>
            <div className="space-y-2">
              <a
                href="https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg transition-colors bg-secondary border border-border"
              >
                <span className="text-sm text-foreground">USCIS H-1B Page</span>
                <ExternalLink className="w-3.5 h-3.5 text-foreground-subtle" strokeWidth={2} />
              </a>
              <a
                href="https://flag.dol.gov/wage-data/wage-data-downloads"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg transition-colors bg-secondary border border-border"
              >
                <span className="text-sm text-foreground">DOL FLAG Wages</span>
                <ExternalLink className="w-3.5 h-3.5 text-foreground-subtle" strokeWidth={2} />
              </a>
              <a
                href="https://www.federalregister.gov"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-lg transition-colors bg-secondary border border-border"
              >
                <span className="text-sm text-foreground">Federal Register</span>
                <ExternalLink className="w-3.5 h-3.5 text-foreground-subtle" strokeWidth={2} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
