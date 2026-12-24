import type { Metadata } from 'next'
import { loadDatasetLogs } from '@/lib/data-status/load'
import { policyHealth, wageYearHealth, type Health } from '@/lib/data-status/health'
import { formatDate } from '@/lib/format'
import { titleIndexMeta } from '@/lib/soc'

export const metadata: Metadata = {
  title: 'Data status - H1B Compass',
  description: 'Where the data comes from, which period it covers and when it was last updated.',
}

export const revalidate = 3600

interface Dataset {
  name: string
  use: string
  health: Health
  facts: [label: string, value: string | undefined][]
  source: { label: string; url: string }
}

const count = (n: number | null | undefined) => n?.toLocaleString('en-US')

export default async function DataStatusPage() {
  const logs = await loadDatasetLogs()
  const now = new Date()
  const policies = logs.find(log => log.dataset === 'federal_register')
  const official = logs.find(log => log.dataset === 'oflc_wages')
  const market = logs.find(log => log.dataset === 'oews_wages')

  const datasets: Dataset[] = [
    {
      name: 'Policy documents',
      use: 'Rules and notices in Policy Radar and on the Dashboard. Checked every day.',
      health: policyHealth(policies, now),
      facts: [
        ['Last checked', policies && formatDate(policies.lastChecked)],
        ['Documents', count(policies?.records)],
      ],
      source: { label: 'Federal Register', url: 'https://www.federalregister.gov/' },
    },
    {
      name: 'Official wage levels',
      use: 'The four prevailing wage levels used for H-1B filings. Replaced each July.',
      health: wageYearHealth(official, now),
      facts: [
        ['Covers', official?.version ? `July ${official.version} to June ${Number(official.version) + 1}` : undefined],
        ['Loaded', official && formatDate(official.lastUpdated)],
        ['Job and area pairs', count(official?.records)],
      ],
      source: { label: 'Department of Labor', url: 'https://flag.dol.gov/wage-data/wage-data-downloads' },
    },
    {
      name: 'Market wages',
      use: 'What employers pay, and the basis of the February 2027 estimates.',
      health: market ? { ok: true, label: 'Loaded' } : { ok: false, label: 'Not loaded yet' },
      facts: [
        ['Covers', market?.version ? `May ${market.version}` : undefined],
        ['Loaded', market && formatDate(market.lastUpdated)],
        ['Job and area pairs', count(market?.records)],
      ],
      source: { label: 'Bureau of Labor Statistics', url: 'https://www.bls.gov/oes/tables.htm' },
    },
    {
      name: 'Job titles',
      use: 'Matches a job title to the occupations employers filed it under.',
      health: { ok: true, label: 'Loaded' },
      facts: [
        ['Covers', `${titleIndexMeta.filingPeriod}, O*NET ${titleIndexMeta.onetVersion}`],
        ['H-1B filings', count(titleIndexMeta.filings)],
      ],
      source: { label: 'Department of Labor filings', url: 'https://www.dol.gov/agencies/eta/foreign-labor/performance' },
    },
  ]

  return (
    <div className="space-y-10">
      <div>
        <h1>Data status</h1>
        <p className="mt-3 max-w-[60ch] text-lg">
          Where each number comes from, which period it covers and when it was last updated.
        </p>
      </div>

      <div>
        {datasets.map(({ name, use, health, facts, source }) => (
          <section key={name} aria-label={name} className="grid gap-x-12 gap-y-4 border-t border-line py-6 md:grid-cols-2">
            <div>
              <h2>{name}</h2>
              <p className={`mt-1 font-semibold ${health.ok ? 'text-link' : 'text-mark'}`}>{health.label}</p>
              <p className="mt-2 max-w-[50ch]">{use}</p>
            </div>
            <dl className="grid grid-cols-[9.5rem_1fr] content-start gap-y-1.5">
              {facts.map(([label, value]) => value && (
                <div key={label} className="contents">
                  <dt className="text-mute">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <dt className="text-mute">Source</dt>
              <dd><a className="link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></dd>
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}
