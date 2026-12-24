'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link as LinkIcon } from 'lucide-react'
import type { MatchResult } from '@/lib/soc/match'
import type { WageComparison } from '@/lib/wages/compare'
import { WAGE_RULE } from '@/lib/wages/levels'
import { wageStrategyUrl } from '@/lib/wages/url'
import { formatMoney } from '@/lib/format'
import { OccupationRow } from '@/components/wages/OccupationRow'
import { SalaryInput, scaleFor } from '@/components/wages/SalaryChart'
import { WageSearch } from '@/components/wages/WageSearch'

type Matches = MatchResult & { jobTitle: string; source: { filingPeriod: string } }
type Result = { key: string; matches: Matches; wages: WageComparison | null } | { key: string; failed: true }

const FEW_FILINGS = 20

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

async function load(title: string, area: string) {
  const matches = await getJson<Matches>(`/api/soc-match?q=${encodeURIComponent(title)}`)
  const codes = matches.matches.map(m => m.socCode)
  const wages = codes.length > 0 ? await getJson<WageComparison>(`/api/wages/compare?soc=${codes}&area=${area}`) : null
  return { matches, wages }
}

// How far to trust these occupations
function evidence({ basis, matches, totalFilings, similarTitles, jobTitle, source }: Matches) {
  if (basis === 'onet') return `Few or no H-1B filings use “${jobTitle}”. These occupations list it in O*NET, the Labor Department’s occupation database.`
  if (basis === 'similar') return `No exact match for “${jobTitle}”. These come from similar titles: ${similarTitles.join(', ')}.`
  const filed = `Based on ${totalFilings.toLocaleString('en-US')} certified H-1B filings with this title (${source.filingPeriod}).`
  if (totalFilings < FEW_FILINGS) return `${filed} That is a small sample, so treat it as a hint.`
  if (matches[0].share! < 50) return `${filed} Employers are split on this title, so read the descriptions and find the one closest to your duties.`
  return filed
}

export function WageStrategy() {
  const params = useSearchParams()
  const title = params.get('title') ?? ''
  const area = params.get('area') ?? ''
  const key = title && area ? `${title}|${area}` : ''
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!key) return
    let current = true
    load(title, area)
      .then(data => { if (current) setResult({ key, ...data }) })
      .catch(() => { if (current) setResult({ key, failed: true }) })
    return () => { current = false }
  }, [key, title, area])

  const ready = result?.key === key ? result : null

  return (
    <div className="space-y-8">
      {!key && (
        <div>
          <h1>See where your salary lands</h1>
          <p className="mt-3 max-w-[60ch] text-lg">
            Find the occupations behind a job title, then compare your salary with today’s wage levels and the ones expected from February 9.
          </p>
        </div>
      )}
      {/* The keys start each part fresh when a link or the back button changes the search */}
      <WageSearch key={`form ${key}`} title={title} area={area} />

      {key && !ready && <p role="status" className="border-t border-line pt-7 text-mute">Loading wages for {title}…</p>}
      {ready && 'failed' in ready && (
        <p role="alert" className="border-t border-line pt-7">Wages could not be loaded. Check your connection, then compare again.</p>
      )}
      {ready && 'matches' in ready && (
        ready.wages
          ? <Results key={`results ${key}`} title={title} area={area} matches={ready.matches} wages={ready.wages} startingSalary={Number(params.get('salary')) || null} />
          : (
            <div role="status" className="border-t border-line pt-8">
              <h1>No occupation found</h1>
              <p className="mt-3">Nothing matches “{title}”. Check the spelling, or try a more common title such as “Data Analyst”.</p>
            </div>
          )
      )}
    </div>
  )
}

interface ResultsProps {
  title: string
  area: string
  matches: Matches
  wages: WageComparison
  startingSalary: number | null
}

function Results({ title, area, matches, wages, startingSalary }: ResultsProps) {
  const [chosen, setChosen] = useState(startingSalary)
  const [copied, setCopied] = useState(false)

  const withWages = wages.occupations.filter(o => o.today)
  const hasWages = withWages.length > 0
  const all = withWages.flatMap(o => [...o.today!, ...(o.estimated ?? []).flatMap(e => (e ? [e.wage] : []))])
  const scale = scaleFor(hasWages ? all : [60_000, 200_000])
  // Until the visitor sets a salary, start in the middle of Level II for the top occupation
  const example = hasWages ? Math.round((withWages[0].today![1] + withWages[0].today![2]) / 2000) * 1000 : 100_000
  const salary = chosen ?? example

  // Keep the link in step with the slider, but wait until it stops moving
  useEffect(() => {
    if (chosen === null) return
    const timer = setTimeout(() => window.history.replaceState(null, '', wageStrategyUrl(title, area, chosen)), 400)
    return () => clearTimeout(timer)
  }, [chosen, title, area])

  async function copyLink() {
    await navigator.clipboard.writeText(new URL(wageStrategyUrl(title, area, salary), window.location.href).href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <>
      <section className="grid items-end gap-x-12 gap-y-6 border-t border-line pt-8 lg:grid-cols-2">
        <div>
          <h1>{hasWages ? `See where ${formatMoney(salary)} lands` : 'No wage levels found here'}</h1>
          <p className="mt-3 text-lg">{title} in {wages.areaName ?? 'this area'}</p>
          <p className="mt-2 max-w-[66ch] text-mute">{evidence(matches)}</p>
        </div>
        {hasWages && <div>
          <SalaryInput
            salary={salary}
            scale={scale}
            onChange={setChosen}
            hint={chosen === null ? 'An example to start with. Set it to your own offer.' : undefined}
          />
          <button onClick={copyLink} className="btn mt-3">
            <LinkIcon className="size-4" aria-hidden />
            <span aria-live="polite">{copied ? 'Link copied' : 'Copy link to this comparison'}</span>
          </button>
        </div>}
      </section>

      <section aria-label="Matching occupations">
        {matches.matches.map(match => (
          <OccupationRow
            key={match.socCode}
            match={match}
            wages={wages.occupations.find(o => o.socCode === match.socCode)}
            ruleAhead={wages.ruleAhead}
            salary={salary}
            scale={scale}
          />
        ))}
      </section>

      <section className="grid gap-x-12 gap-y-6 bg-soft p-6 md:grid-cols-3" aria-label="How to read this">
        <div>
          <h3>Which occupation is right?</h3>
          <p className="mt-1">Your employer or attorney chooses it from your actual duties. The percentages only show what other employers filed.</p>
        </div>
        <div>
          <h3>What a level changes</h3>
          <p className="mt-1">In the H-1B lottery, Level I gets one entry and Level IV gets four. More entries help, but they are not odds. Cap-exempt employers skip the lottery.</p>
        </div>
        {wages.ruleAhead && <div>
          <h3>How the estimate works</h3>
          <p className="mt-1">
            It applies the <a className="link" href={WAGE_RULE.url} target="_blank" rel="noopener noreferrer">new rule’s percentiles</a>{' '}
            to {wages.marketYear ? `May ${wages.marketYear}` : ''} BLS wages. The Department of Labor sets the official numbers, which may be higher.
          </p>
        </div>}
      </section>

      <p className="text-sm text-mute">
        Official {wages.wageYear ? `${wages.wageYear}–${String(wages.wageYear + 1).slice(2)} ` : ''}wage levels from{' '}
        <a className="link" href="https://flag.dol.gov/wage-data/wage-data-downloads" target="_blank" rel="noopener noreferrer">DOL FLAG</a>, market pay from{' '}
        <a className="link" href="https://www.bls.gov/oes/tables.htm" target="_blank" rel="noopener noreferrer">BLS OEWS</a>, occupations from DOL filings and O*NET 31.1 (CC BY 4.0).
      </p>
    </>
  )
}
