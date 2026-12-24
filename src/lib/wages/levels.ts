// Prevailing wage levels: where a salary falls, and what the levels may become under the new rule.
import { OEWS_TOP_CODE } from '../ingest/normalize'

export const LEVEL_NAMES = ['I', 'II', 'III', 'IV'] as const

// "Improving Wage Protections..." final rule, 91 FR, document 2026-25225
export const WAGE_RULE = {
  effectiveDate: '2027-02-09',
  url: 'https://www.federalregister.gov/d/2026-25225',
  percentiles: [34, 52, 70, 88],
}

export interface MarketWages {
  p10: number | null
  p25: number | null
  p50: number | null
  p75: number | null
  p90: number | null
}

export interface LevelEstimate {
  wage: number
  atLeast: boolean // the true figure is this or higher
}

// 0 means below Level I
export function levelFor(salary: number, wages: number[]): number {
  return wages.filter(wage => salary >= wage).length
}

// Reads a percentile off the five that BLS publishes, on a straight line between the nearest two.
// The Department of Labor did the same in its analysis of the rule.
function percentile(market: MarketWages, target: number): LevelEstimate | null {
  const points = [[10, market.p10], [25, market.p25], [50, market.p50], [75, market.p75], [90, market.p90]] as const
  const i = points.findIndex(([p]) => p >= target)
  const [[p0, w0], [p1, w1]] = [points[i - 1], points[i]]
  if (w0 === null || w1 === null) return null
  return { wage: Math.round(w0 + ((w1 - w0) * (target - p0)) / (p1 - p0)), atLeast: w1 >= OEWS_TOP_CODE }
}

// The rule only raises the percentiles, so an estimate under today's wage means the BLS figures are
// out of date. Show today's wage as a minimum instead.
export function estimateNewLevels(today: number[], market: MarketWages): (LevelEstimate | null)[] {
  return WAGE_RULE.percentiles.map((target, i) => {
    const estimate = percentile(market, target)
    return estimate && estimate.wage < today[i] ? { wage: today[i], atLeast: true } : estimate
  })
}
