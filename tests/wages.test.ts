import test from 'node:test'
import assert from 'node:assert/strict'
import { assertPlausibleWages, normalizeOflcRow, oewsAreaType, parseGeography, parseOewsAnnual } from '../src/lib/ingest/normalize'
import { findLocation } from '../src/lib/locations'

const row = (Level1: string, Level2: string, Level3: string, Level4: string, Label = '') =>
  ({ Area: '41860', SocCode: '25-1021', Level1, Level2, Level3, Level4, Label })

test('hourly rows are annualised at 2,080 hours', () => {
  const w = normalizeOflcRow(row('50', '60', '70', '80'))
  assert.equal(w.level1Hourly, 50)
  assert.equal(w.level1Annual, 104000)
})

test('rows labelled "Annual Wage" are not multiplied again', () => {
  const w = normalizeOflcRow(row('81920', '123577', '165233', '206890', 'Annual Wage'))
  assert.equal(w.level1Annual, 81920)
  assert.equal(w.level4Annual, 206890)
  assert.equal(w.level1Hourly, null)
})

test('rows without levels stay empty', () => {
  assert.equal(normalizeOflcRow(row('', '', '', '', 'High Wage')).level1Annual, null)
})

test('implausible or out-of-order wages stop the import', () => {
  const good = normalizeOflcRow(row('50', '60', '70', '80'))
  assert.doesNotThrow(() => assertPlausibleWages([good]))
  assert.throws(() => assertPlausibleWages([]), /no wage rows/i)
  assert.throws(() => assertPlausibleWages([good, { ...good, level1Annual: 170393600 }]), /implausible/i)
  assert.throws(() => assertPlausibleWages([{ ...good, level2Annual: 90000 }]), /implausible/i)
})

test('geography gives the area type and principal state', () => {
  assert.deepEqual(parseGeography('New York-Newark-Jersey City, NY-NJ', 'NJ'), { areaType: 'msa', state: 'NY' })
  assert.deepEqual(parseGeography('Northwest Alabama nonmetropolitan area', 'AL'), { areaType: 'nonmetro', state: 'AL' })
})

test('OEWS codes follow the BLS definitions', () => {
  assert.equal(oewsAreaType('4'), 'msa')
  assert.equal(oewsAreaType('6'), 'nonmetro')
  assert.equal(parseOewsAnnual('#'), 239200) // top-coded: at or above
  assert.equal(parseOewsAnnual('*'), null) // suppressed
  assert.equal(parseOewsAnnual(164690), 164690)
})

test('locations never fall back to an area that has no data', () => {
  assert.equal(findLocation('Cleveland, OH')?.oewsAreaCode, '17410')
  assert.equal(findLocation('Nowhere, TX'), null)
  assert.equal(findLocation(''), null)
})
