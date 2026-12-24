// Builds src/data/title-index.json, the lookup behind job title matching.
//
//   npm run build:titles
//
// Reads data/onet/db_*_text.zip   https://www.onetcenter.org/database.html (CC BY 4.0)
//       data/lca/*.xlsx           https://www.dol.gov/agencies/eta/foreign-labor/performance
//
// Only job titles, occupation codes and counts are kept. No employer or personal data.
import AdmZip from 'adm-zip'
import fs from 'fs'
import path from 'path'
import { readXlsxRows } from '../src/lib/ingest/xlsx'
import { titleKey } from '../src/lib/soc/normalize'
import type { TitleIndexFile } from '../src/lib/soc/match'

const MIN_FILINGS = 5
const COLUMNS = ['CASE_STATUS', 'VISA_CLASS', 'JOB_TITLE', 'SOC_CODE'] as const

function readOnet(file: string) {
  const zip = new AdmZip(file)
  const table = (name: string) => {
    const entry = zip.getEntries().find(e => path.posix.basename(e.entryName) === name)
    if (!entry) throw new Error(`${name} is missing from ${path.basename(file)}`)
    return entry.getData().toString('utf8').split(/\r?\n/).slice(1).filter(Boolean).map(line => line.split('\t'))
  }

  const occupations: TitleIndexFile['occupations'] = {}
  const titles = new Map<string, Set<string>>()
  const add = (title: string, code: string) => {
    const key = titleKey(title)
    if (!key) return
    if (!titles.has(key)) titles.set(key, new Set())
    titles.get(key)!.add(code.slice(0, 7))
  }
  for (const [code, title, description] of table('Occupation Data.txt')) {
    // "15-1252.00" is the occupation itself; other suffixes are specialties of it
    if (code.endsWith('.00') || !occupations[code.slice(0, 7)]) occupations[code.slice(0, 7)] = [title, description]
    add(title, code)
  }
  for (const [code, title, shortTitle] of table('Job Titles.txt')) {
    add(title, code)
    if (shortTitle && shortTitle !== 'n/a') add(shortTitle, code)
  }
  return { occupations, titles }
}

export async function buildTitleIndex(onetZip: string, lcaFiles: string[]): Promise<TitleIndexFile> {
  const { occupations, titles } = readOnet(onetZip)

  const counts = new Map<string, Map<string, number>>()
  let filings = 0
  let unknownCode = 0
  await Promise.all(lcaFiles.map(async file => {
    for await (const filing of readXlsxRows(file, COLUMNS)) {
      if (filing.VISA_CLASS !== 'H-1B' || !filing.CASE_STATUS.startsWith('Certified')) continue
      const code = filing.SOC_CODE.slice(0, 7)
      if (!occupations[code]) { unknownCode++; continue } // retired codes
      const key = titleKey(filing.JOB_TITLE)
      if (!key) continue
      if (!counts.has(key)) counts.set(key, new Map())
      const codes = counts.get(key)!
      codes.set(code, (codes.get(code) ?? 0) + 1)
      filings++
    }
  }))
  if (filings === 0) throw new Error('No certified H-1B filings found')
  console.log(`${filings} filings, ${unknownCode} skipped for retired codes, ${counts.size} distinct titles`)

  const filingLines: string[] = []
  for (const [key, codes] of [...counts].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const total = [...codes.values()].reduce((a, b) => a + b, 0)
    if (total < MIN_FILINGS) continue
    const top = [...codes].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 6)
    filingLines.push(`${key}\t${total}\t${top.map(([code, count]) => `${code}:${count}`).join(' ')}`)
  }
  const onetLines = [...titles].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, codes]) => `${key}\t${[...codes].sort().join(' ')}`)
  console.log(`Kept ${filingLines.length} filed titles and ${onetLines.length} O*NET titles`)

  const periods = lcaFiles.map(f => path.basename(f).match(/FY\d{4}/)?.[0] ?? 'unknown')
  return {
    meta: {
      onetVersion: path.basename(onetZip).match(/(\d+)_(\d+)/)?.slice(1).join('.') ?? 'unknown',
      filingPeriod: [...new Set(periods)].sort().join(', '),
      filings,
      minFilings: MIN_FILINGS,
    },
    occupations,
    filings: filingLines.join('\n'),
    onet: onetLines.join('\n'),
  }
}

async function main() {
  const list = (dir: string, pattern: RegExp) => {
    const full = path.join(process.cwd(), 'data', dir)
    return fs.existsSync(full) ? fs.readdirSync(full).filter(f => pattern.test(f)).sort().map(f => path.join(full, f)) : []
  }
  const onetZip = list('onet', /^db_.*_text\.zip$/).at(-1)
  const lcaFiles = list('lca', /^LCA_.*\.xlsx$/)
  if (!onetZip || lcaFiles.length === 0) throw new Error('Put the O*NET text ZIP in data/onet and LCA files in data/lca first')

  const output = path.join(process.cwd(), 'src', 'data', 'title-index.json')
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, JSON.stringify(await buildTitleIndex(onetZip, lcaFiles), null, 1) + '\n')
  console.log(`Wrote ${output} (${(fs.statSync(output).size / 1e6).toFixed(1)} MB)`)
}

if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1 })
