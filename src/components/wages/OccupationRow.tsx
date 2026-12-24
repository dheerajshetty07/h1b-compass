import type { SocMatch } from '@/lib/soc/match'
import type { OccupationWages } from '@/lib/wages/compare'
import { LEVEL_NAMES } from '@/lib/wages/levels'
import { OEWS_TOP_CODE } from '@/lib/ingest/normalize'
import { formatMoney } from '@/lib/format'
import { SalaryChart, type Scale } from '@/components/wages/SalaryChart'

interface OccupationRowProps {
  match: SocMatch
  wages: OccupationWages | undefined
  ruleAhead: boolean
  salary: number
  scale: Scale
}

const marketWage = (wage: number | null) =>
  wage === null ? 'Not published' : `${formatMoney(wage)}${wage >= OEWS_TOP_CODE ? ' or more' : ''}`

export function OccupationRow({ match, wages, ruleAhead, salary, scale }: OccupationRowProps) {
  return (
    <article className="grid gap-x-12 gap-y-5 border-t border-line py-7 lg:grid-cols-2">
      <div>
        <h2>{match.title}</h2>
        <p className="mb-3 mt-1 text-mute">
          {match.share !== null && `${match.share}% of filings, `}code {match.socCode}
          {match.listedByOnet && match.share !== null && ', also listed under this title in O*NET'}
        </p>
        <p className="max-w-[66ch]">{match.description}</p>
      </div>

      {wages?.today ? (
        <div>
          <SalaryChart today={wages.today} estimated={wages.estimated} ruleAhead={ruleAhead} salary={salary} scale={scale} />
          <details className="mt-3">
            <summary className="link inline-block py-2 font-semibold">Exact wages and market pay</summary>
            <WageTables wages={wages} />
          </details>
        </div>
      ) : (
        <p className="text-mute">The Department of Labor lists no wage levels for this job in this area.</p>
      )}
    </article>
  )
}

function WageTables({ wages }: { wages: OccupationWages }) {
  const { today, estimated, market } = wages
  const cell = 'border-t border-line py-2 pr-4 text-left font-normal'
  return (
    <div className="mt-2 space-y-6 overflow-x-auto tabular-nums">
      <table className="w-full">
        <caption className="sr-only">Prevailing wage levels per year</caption>
        <thead className="text-sm text-mute">
          <tr>
            <th scope="col" className="py-2 pr-4 text-left font-normal">Level</th>
            <th scope="col" className="py-2 pr-4 text-left font-normal">Today</th>
            {estimated && <th scope="col" className="py-2 text-left font-normal">From Feb 9 (estimate)</th>}
          </tr>
        </thead>
        <tbody>
          {today!.map((wage, i) => {
            const estimate = estimated?.[i]
            return (
              <tr key={i}>
                <th scope="row" className={`${cell} font-bold`}>Level {LEVEL_NAMES[i]}</th>
                <td className={cell}>{formatMoney(wage)}</td>
                {estimated && (
                  <td className={cell}>
                    {estimate ? `${formatMoney(estimate.wage)}${estimate.atLeast ? ' or more' : ''}` : 'Not available'}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>

      {market && (
        <table className="w-full">
          <caption className="pb-1 text-left font-bold">What employers pay in this area (BLS)</caption>
          <tbody>
            {([['Lowest 10% earn up to', market.p10], ['Middle of the range', market.p50], ['Top 10% earn at least', market.p90]] as const).map(([label, wage]) => (
              <tr key={label}>
                <th scope="row" className={cell}>{label}</th>
                <td className={cell}>{marketWage(wage)}</td>
              </tr>
            ))}
            {market.employment !== null && (
              <tr>
                <th scope="row" className={cell}>People in this job</th>
                <td className={cell}>{market.employment.toLocaleString('en-US')}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}
