import { prisma } from '@/lib/db'
import { estimateNewLevels, WAGE_RULE, type LevelEstimate, type MarketWages } from './levels'

export interface OccupationWages {
  socCode: string // "15-1252"
  today: number[] | null // Levels I to IV, per year
  estimated: (LevelEstimate | null)[] | null // from the rule's effective date
  market: (MarketWages & { employment: number | null }) | null
}

export interface WageComparison {
  areaCode: string
  areaName: string | null
  wageYear: number | null
  marketYear: number | null
  ruleAhead: boolean // false once the new rule is in effect and the official wages include it
  occupations: OccupationWages[]
}

export async function compareWages(socCodes: string[], areaCode: string, now = new Date()): Promise<WageComparison> {
  const where = { socCode: { in: socCodes.map(code => code.replace('-', '')) }, areaCode }
  const [official, market] = await Promise.all([
    prisma.wagesOflc.findMany({ where, orderBy: { wageYear: 'desc' } }),
    prisma.wagesOews.findMany({ where, orderBy: { year: 'desc' } }),
  ])
  const ruleAhead = now < new Date(WAGE_RULE.effectiveDate)

  return {
    areaCode,
    areaName: official[0]?.areaName ?? market[0]?.areaTitle ?? null,
    wageYear: official[0]?.wageYear ?? null,
    marketYear: market[0]?.year ?? null,
    ruleAhead,
    occupations: socCodes.map(socCode => {
      const o = official.find(row => row.socCode === socCode.replace('-', ''))
      const m = market.find(row => row.socCode === socCode.replace('-', ''))
      const levels = o ? [o.level1Annual, o.level2Annual, o.level3Annual, o.level4Annual] : []
      const today = levels.length === 4 && levels.every(l => l !== null) ? (levels as number[]) : null
      return {
        socCode,
        today,
        estimated: today && m && ruleAhead ? estimateNewLevels(today, m) : null,
        market: m ? { p10: m.p10, p25: m.p25, p50: m.p50, p75: m.p75, p90: m.p90, employment: m.employment } : null,
      }
    }),
  }
}
