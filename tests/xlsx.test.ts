import test from 'node:test'
import assert from 'node:assert/strict'
import AdmZip from 'adm-zip'
import { readXlsxRows } from '../src/lib/ingest/xlsx'

const workbook = new AdmZip()
workbook.addFile('xl/sharedStrings.xml', Buffer.from('<sst><si><t>TITLE</t></si><si><t>WAGE</t></si><si><r><t>R&amp;D </t></r><r><t>Manager</t></r></si></sst>'))
workbook.addFile('xl/worksheets/sheet1.xml', Buffer.from(
  '<sheetData>' +
  '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>EXTRA</t></is></c><c r="C1" t="s"><v>1</v></c></row>' +
  '<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>9</v></c><c r="C2"><v>105000.5</v></c></row>' +
  '<row r="3"><c r="A3" t="inlineStr"><is><t> Nurse </t></is></c><c r="C3" s="1"/></row>' +
  '</sheetData>'))

test('reads the named columns, with empty cells as empty text', async () => {
  const rows = []
  for await (const row of readXlsxRows(workbook.toBuffer(), ['TITLE', 'WAGE'])) rows.push(row)
  assert.deepEqual(rows, [{ TITLE: 'R&D Manager', WAGE: '105000.5' }, { TITLE: 'Nurse', WAGE: '' }])
})

test('a missing column stops the import', async () => {
  await assert.rejects(readXlsxRows(workbook.toBuffer(), ['TITLE', 'AREA']).next(), /missing expected columns: AREA/)
})
