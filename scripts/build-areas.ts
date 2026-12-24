// Builds src/data/areas.json, the list behind the location search.
//
//   npm run build:areas
//
// Reads data/oflc/*.zip   https://flag.dol.gov/wage-data/wage-data-downloads (area names and counties)
//       data/oews/*.zip   https://www.bls.gov/oes/tables.htm (employment, only used to list bigger areas first)
import AdmZip from 'adm-zip'
import { parse } from 'csv-parse/sync'
import fs from 'fs'
import path from 'path'
import { parseOewsZip } from '../src/lib/ingest/oews-wages'
import type { Area } from '../src/lib/wages/areas'

const newest = (dir: string) => {
  const file = fs.readdirSync(dir).filter(f => f.endsWith('.zip')).sort().at(-1)
  if (!file) throw new Error(`No .zip file in ${dir}`)
  return path.join(dir, file)
}

async function main() {
  const geography = new AdmZip(newest('data/oflc')).getEntries().find(e => /geography.*\.csv$/i.test(e.entryName))
  if (!geography) throw new Error('Geography.csv is missing from the OFLC file')
  const rows: Record<string, string>[] = parse(geography.getData().toString('utf8'), { columns: true, trim: true })

  const areas = new Map<string, Area>()
  for (const row of rows) {
    const area = areas.get(row.Area) ?? { code: row.Area, name: row.AreaName, counties: [] }
    area.counties.push(`${row.CountyTownName}, ${row.StateAb}`)
    areas.set(row.Area, area)
  }

  const jobs = new Map<string, number>()
  for (const wage of (await parseOewsZip(newest('data/oews'))).wages) {
    jobs.set(wage.areaCode, (jobs.get(wage.areaCode) ?? 0) + (wage.employment ?? 0))
  }
  const list = [...areas.values()].sort((a, b) => (jobs.get(b.code) ?? 0) - (jobs.get(a.code) ?? 0))
  fs.writeFileSync('src/data/areas.json', JSON.stringify(list))
  console.log(`Wrote ${list.length} areas and ${rows.length} counties. Largest: ${list[0].name}`)
}

main()
