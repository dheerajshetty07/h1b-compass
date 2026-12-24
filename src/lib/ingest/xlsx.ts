// Reads the first sheet of a government XLSX file row by row.
// The largest sheets unzip to about 700 MB, too much to hold in memory at once.
import AdmZip from 'adm-zip'
import zlib from 'zlib'

function decodeXml(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
}

async function* readElements(zip: AdmZip, name: string, closingTag: string) {
  const entry = zip.getEntry(name)
  if (!entry) throw new Error(`${name} is missing from the workbook`)
  const stream = zlib.createInflateRaw()
  stream.setEncoding('utf8')
  stream.end(entry.getCompressedData())
  let buffer = ''
  for await (const chunk of stream) {
    buffer += chunk
    let start = 0
    let end: number
    while ((end = buffer.indexOf(closingTag, start)) >= 0) {
      yield buffer.slice(start, end)
      start = end + closingTag.length
    }
    buffer = buffer.slice(start)
  }
}

// Yields only the named columns, as trimmed text. A missing column stops the import.
export async function* readXlsxRows<Column extends string>(
  file: string | Buffer,
  wanted: readonly Column[],
): AsyncGenerator<Record<Column, string>> {
  const zip = new AdmZip(file)
  const strings: string[] = []
  for await (const item of readElements(zip, 'xl/sharedStrings.xml', '</si>')) {
    strings.push(decodeXml([...item.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map(m => m[1]).join('')))
  }

  let columns: Map<string, Column> | null = null
  for await (const row of readElements(zip, 'xl/worksheets/sheet1.xml', '</row>')) {
    const cells: [string, string][] = []
    for (const [, column, attributes, content] of row.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/g)) {
      if (!content || (columns && !columns.has(column))) continue
      const value = content.match(/<(?:v|t)[^>]*>([^<]*)</)?.[1] ?? ''
      cells.push([column, (/t="s"/.test(attributes) ? strings[Number(value)] : decodeXml(value)).trim()])
    }
    if (!columns) {
      columns = new Map(cells.filter((cell): cell is [string, Column] => (wanted as readonly string[]).includes(cell[1])))
      const missing = wanted.filter(name => ![...columns!.values()].includes(name))
      if (missing.length > 0) throw new Error(`The workbook is missing expected columns: ${missing.join(', ')}`)
      continue
    }
    const record = Object.fromEntries(wanted.map(name => [name, ''])) as Record<Column, string>
    for (const [column, value] of cells) record[columns.get(column)!] = value
    yield record
  }
}
