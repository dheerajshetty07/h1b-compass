// Matches a job title to SOC occupations using two public sources:
//   1. H-1B filings: the occupation codes employers used for that title
//   2. O*NET: the job titles listed under each occupation
// Results carry the evidence behind them instead of a made-up confidence score.

import { titleKey, titleTokens } from './normalize'

// Layout of src/data/title-index.json, written by scripts/build-title-index.ts
export interface TitleIndexFile {
  meta: { onetVersion: string; filingPeriod: string; filings: number; minFilings: number }
  occupations: Record<string, [title: string, description: string]>
  filings: string // one line per title: key, tab, total, tab, "code:count code:count"
  onet: string    // one line per title: key, tab, "code code"
}

export type MatchBasis = 'filings' | 'onet' | 'similar'

export interface SocMatch {
  socCode: string // "15-1252"
  title: string
  description: string
  filings: number | null // H-1B filings with this title and this code
  share: number | null   // percent of all filings with this title
  listedByOnet: boolean
}

export interface MatchResult {
  basis: MatchBasis | null
  matches: SocMatch[]
  totalFilings: number
  similarTitles: string[]
}

interface Entry {
  key: string
  tokens: string[]
  total: number
  codes: [string, number][]
  onet: string[]
}

export interface TitleIndex {
  meta: TitleIndexFile['meta']
  occupations: TitleIndexFile['occupations']
  entries: Map<string, Entry>
  byToken: Map<string, Entry[]>
}

const MAX_MATCHES = 4
const MIN_SHARE = 5
const MIN_SIMILARITY = 0.35
const MAX_NEIGHBORS = 25

export function loadIndex(file: TitleIndexFile): TitleIndex {
  const entries = new Map<string, Entry>()
  const entry = (key: string) => {
    let found = entries.get(key)
    if (!found) entries.set(key, (found = { key, tokens: [...new Set(key.split(' '))], total: 0, codes: [], onet: [] }))
    return found
  }
  for (const line of file.filings.split('\n')) {
    const [key, total, codes] = line.split('\t')
    if (!codes) continue
    const e = entry(key)
    e.total = Number(total)
    e.codes = codes.split(' ').map(pair => {
      const [code, count] = pair.split(':')
      return [code, Number(count)]
    })
  }
  for (const line of file.onet.split('\n')) {
    const [key, codes] = line.split('\t')
    if (codes) entry(key).onet = codes.split(' ')
  }

  const byToken = new Map<string, Entry[]>()
  for (const e of entries.values()) {
    for (const token of e.tokens) {
      const list = byToken.get(token)
      if (list) list.push(e)
      else byToken.set(token, [e])
    }
  }
  return { meta: file.meta, occupations: file.occupations, entries, byToken }
}

export function matchTitle(index: TitleIndex, title: string): MatchResult {
  const exact = index.entries.get(titleKey(title))

  if (exact && exact.total > 0) {
    const matches = exact.codes
      .map(([code, count]) => describe(index, code, exact, count, Math.round((count / exact.total) * 100)))
      .filter((match, i) => i === 0 || match.share! >= MIN_SHARE)
      .slice(0, MAX_MATCHES)
    return { basis: 'filings', matches, totalFilings: exact.total, similarTitles: [] }
  }

  const { votes, neighbors } = similarVotes(index, title)

  if (exact) {
    // O*NET lists the title but no ranking, so order its codes by similar titles
    const codes = [...exact.onet].sort((a, b) => (votes.get(b) ?? 0) - (votes.get(a) ?? 0))
    return {
      basis: 'onet',
      matches: codes.slice(0, MAX_MATCHES).map(code => describe(index, code, exact, null, null)),
      totalFilings: 0,
      similarTitles: [],
    }
  }

  const ranked = [...votes].sort((a, b) => b[1] - a[1])
  const codes = ranked.filter(([, vote]) => vote >= ranked[0][1] * 0.15).slice(0, MAX_MATCHES)
  return {
    basis: codes.length > 0 ? 'similar' : null,
    matches: codes.map(([code]) => describe(index, code, undefined, null, null)),
    totalFilings: 0,
    similarTitles: neighbors.slice(0, 3).map(n => n.key),
  }
}

function describe(index: TitleIndex, code: string, entry: Entry | undefined, filings: number | null, share: number | null): SocMatch {
  const [title, description] = index.occupations[code]
  return { socCode: code, title, description, filings, share, listedByOnet: entry?.onet.includes(code) ?? false }
}

// Titles that share enough distinctive words vote for their own occupation codes
function similarVotes(index: TitleIndex, title: string) {
  const tokens = [...new Set(titleTokens(title))]
  // A word the index has never seen counts as fully distinctive, so nonsense scores low
  const weight = (token: string) => Math.log(index.entries.size / (index.byToken.get(token)?.length ?? 0.5))
  const queryWeight = tokens.reduce((sum, token) => sum + weight(token), 0)

  const shared = new Map<Entry, number>()
  for (const token of tokens) {
    for (const e of index.byToken.get(token) ?? []) shared.set(e, (shared.get(e) ?? 0) + weight(token))
  }

  const neighbors = [...shared]
    .map(([e, common]) => {
      const entryWeight = e.tokens.reduce((sum, token) => sum + weight(token), 0)
      const similarity = common / (queryWeight + entryWeight - common)
      // "Snowflake Data Engineer" contains the known title "Data Engineer"
      const contained = e.tokens.length > 1 && e.tokens.at(-1) === tokens.at(-1) && common > entryWeight - 1e-9
      return { entry: e, similarity, close: similarity >= MIN_SIMILARITY || contained }
    })
    .filter(n => n.close)
    .map(n => ({ ...n, strength: n.similarity ** 3 * Math.sqrt(n.entry.total + 1) }))
    .sort((a, b) => b.strength - a.strength)
    .slice(0, MAX_NEIGHBORS)

  const votes = new Map<string, number>()
  for (const { entry, strength } of neighbors) {
    const codes: [string, number][] = entry.total > 0
      ? entry.codes.map(([code, count]) => [code, count / entry.total])
      : entry.onet.map(code => [code, 1 / entry.onet.length])
    for (const [code, share] of codes) votes.set(code, (votes.get(code) ?? 0) + strength * share)
  }
  return { votes, neighbors: neighbors.map(n => n.entry) }
}
