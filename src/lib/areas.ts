// The 530 areas the Department of Labor sets wages for. Data: src/data/areas.json, largest first.

export interface Area {
  code: string
  name: string       // "San Jose-Sunnyvale-Santa Clara, CA"
  counties: string[] // "Santa Clara County, CA"
}

export interface AreaMatch {
  area: Area
  county: string | null // set when the county matched and the area's name did not
}

const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// Ranks a name against the query: 3 starts with it, 2 has a word starting with it, 0 no match
function score(name: string, words: string) {
  const text = clean(name)
  if (text.startsWith(words)) return 3
  return ` ${text}`.includes(` ${words}`) ? 2 : 0
}

// Accepts a city, a county, or either with a state: "Austin", "Santa Clara County", "Portland, OR"
export function searchAreas(areas: Area[], query: string, limit = 8): AreaMatch[] {
  const [, place, state] = query.match(/^(.*?)(?:,\s*([a-z]{2}))?\s*$/i)!
  const words = clean(place)
  if (words.length < 2) return []
  const inState = (county: string) => !state || county.endsWith(`, ${state.toUpperCase()}`)

  const found: (AreaMatch & { rank: number })[] = []
  for (const area of areas) {
    if (!area.counties.some(inState)) continue
    const rank = score(area.name, words)
    if (rank > 0) {
      found.push({ area, county: null, rank })
      continue
    }
    const county = area.counties.find(c => inState(c) && score(c, words) === 3)
    if (county) found.push({ area, county, rank: 1 })
  }
  // The sort is stable, so equal ranks keep the largest area first
  return found.sort((a, b) => b.rank - a.rank).slice(0, limit).map(({ area, county }) => ({ area, county }))
}
