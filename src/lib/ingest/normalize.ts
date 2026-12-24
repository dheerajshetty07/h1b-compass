// Pure parsing and validation for the DOL and BLS wage files.

const HOURS_PER_YEAR = 2080
const MIN_ANNUAL = 10_000
const MAX_ANNUAL = 1_500_000
// BLS prints "#" for wages at or above this figure instead of an estimate.
export const OEWS_TOP_CODE = 239_200

const LEVELS = [1, 2, 3, 4] as const
type Level = (typeof LEVELS)[number]
type LevelWages =
    & Record<`level${Level}Hourly`, number | null>
    & Record<`level${Level}Annual`, number | null>

export interface OflcWageRow extends LevelWages {
    socCode: string
    areaCode: string
}

export function normalizeOflcRow(row: Record<string, string>): OflcWageRow {
    // Most rows are hourly. Teachers and similar occupations are labelled "Annual Wage".
    const isAnnual = row.Label === 'Annual Wage'
    const levels = {} as LevelWages
    for (const level of LEVELS) {
        const value = parseFloat(row[`Level${level}`])
        const missing = Number.isNaN(value)
        levels[`level${level}Hourly`] = missing || isAnnual ? null : value
        levels[`level${level}Annual`] = missing ? null : Math.round(isAnnual ? value : value * HOURS_PER_YEAR)
    }
    return {
        socCode: (row.SocCode ?? '').trim().replace(/-/g, ''),
        areaCode: (row.Area ?? '').trim(),
        ...levels,
    }
}

// Throws before anything is written, so a bad file can never replace good data.
export function assertPlausibleWages(rows: OflcWageRow[]): void {
    if (rows.length === 0) throw new Error('The file contained no wage rows')
    const bad = rows.filter(row => {
        const annual = LEVELS.map(l => row[`level${l}Annual`]).filter((v): v is number => v !== null)
        return annual.some((v, i) => v < MIN_ANNUAL || v > MAX_ANNUAL || (i > 0 && v < annual[i - 1]))
    })
    if (bad.length > 0) {
        throw new Error(`${bad.length} implausible wage rows, for example ${JSON.stringify(bad[0])}`)
    }
}

export function parseGeography(areaName: string, fallbackState: string) {
    // Metro names end in their states, principal state first: "New York-Newark-Jersey City, NY-NJ".
    const state = areaName.match(/, ([A-Z]{2})(?:-[A-Z]{2})*$/)?.[1] ?? fallbackState
    return { areaType: /nonmetropolitan/i.test(areaName) ? 'nonmetro' : 'msa', state }
}

const OEWS_AREA_TYPES: Record<string, string> = {
    '1': 'national', '2': 'state', '3': 'territory', '4': 'msa', '6': 'nonmetro',
}

export function oewsAreaType(code: string): string {
    return OEWS_AREA_TYPES[code] ?? 'unknown'
}

export function parseOewsAnnual(value: unknown): number | null {
    const text = String(value ?? '').trim()
    if (text === '#') return OEWS_TOP_CODE
    const n = parseFloat(text)
    return Number.isNaN(n) ? null : n
}
