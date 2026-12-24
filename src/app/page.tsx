import Link from 'next/link'
import { Checklist } from '@/components/home/Checklist'
import { ExampleComparison } from '@/components/home/ExampleComparison'
import { KeyDates } from '@/components/policy/KeyDates'
import { PolicyCard } from '@/components/policy/PolicyCard'
import { WageSearch } from '@/components/wages/WageSearch'
import { loadPolicies } from '@/lib/policy/load'
import { keyDates } from '@/lib/policy/timeline'
import { compareWages } from '@/lib/wages/compare'
import { wageStrategyUrl } from '@/lib/wages/url'

// Served from a saved copy. The daily refresh renews it; this hourly check is a backup.
export const revalidate = 3600

const EXAMPLE = { title: 'Data Analyst', socCode: '15-2051', place: 'New York', area: '35620' }

export default async function HomePage() {
  const [policies, comparison] = await Promise.all([
    loadPolicies(),
    compareWages([EXAMPLE.socCode], EXAMPLE.area),
  ])
  const { upcoming } = keyDates(policies, new Date())
  const { today } = comparison.occupations[0]

  return (
    <div className="space-y-12">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <h1>Know where your H-1B offer stands</h1>
          <p className="mt-4 max-w-[52ch] text-lg">
            New prevailing wage levels take effect on February 9, 2027, and your wage level sets how many entries you get in the <span className="whitespace-nowrap">H-1B</span> lottery. Compare a salary with today’s levels and the estimated new ones, using official data.
          </p>
        </div>
        {today && (
          <ExampleComparison
            wages={{ ...comparison.occupations[0], today }}
            ruleAhead={comparison.ruleAhead}
            title={EXAMPLE.title}
            place={EXAMPLE.place}
            href={wageStrategyUrl(EXAMPLE.title, EXAMPLE.area)}
          />
        )}
      </div>

      <section aria-labelledby="search" className="border-t border-line pt-8">
        <h2 id="search" className="mb-4">Try your own job</h2>
        <WageSearch />
      </section>

      <KeyDates upcoming={upcoming.slice(0, 3)} />

      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.7fr_1fr]">
        <section aria-labelledby="changed" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="changed">What changed</h2>
            <Link href="/policy-radar" className="link font-semibold">See all {policies.length} documents</Link>
          </div>
          {policies.slice(0, 5).map(policy => <PolicyCard key={policy.id} {...policy} />)}
        </section>
        <Checklist />
      </div>
    </div>
  )
}
