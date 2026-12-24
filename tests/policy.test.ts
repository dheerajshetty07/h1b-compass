import test from 'node:test'
import assert from 'node:assert/strict'
import { generateTags, impactBullets, isRelevant, normalizeType, statusForType } from '../src/lib/policy/classify'
import { buildPolicyQuery } from '../src/lib/policy/query'

const doc = (title: string, abstract: string | null = null) => ({ title, abstract })

test('maps the labels the Federal Register API really returns', () => {
  assert.equal(normalizeType('Rule'), 'RULE')
  assert.equal(normalizeType('Proposed Rule'), 'PRORULE')
  assert.equal(normalizeType('Notice'), 'NOTICE')
  assert.equal(normalizeType('Presidential Document'), 'PRESDOCU')
  assert.equal(statusForType('RULE'), 'final')
  assert.equal(statusForType('PRORULE'), 'proposed')
})

test('keeps documents that affect H-1B, F-1 and OPT holders', () => {
  for (const title of [
    'Improving Wage Protections for the Temporary and Permanent Employment of Certain Foreign Nationals in the United States',
    'Weighted Selection Process for Registrants and Petitioners Seeking To File Cap-Subject H-1B Petitions',
    'Restriction on Entry of Certain Nonimmigrant Workers',
    'Optional Practical Training Fees',
    'Eliminating the Discretionary 60-Day Grace Period',
    'Establishing a Fixed Time Period of Admission and an Extension of Stay Procedure for Nonimmigrant Academic Students',
    'Removal of Automatic Extensions for Certain Employment Authorization Documents',
    'Removing Deference to Prior USCIS Determinations of Eligibility',
    'Adjustment to Premium Processing Fees',
    'Modernizing the Labor Market Test and Improving Protections for U.S. Workers in the PERM Immigrant Visa Program',
  ]) assert.equal(isRelevant(doc(title)), true, title)
})

test('drops documents that only mention H-1B in passing', () => {
  assert.equal(isRelevant(doc('Labor Day, 2026')), false)
  assert.equal(isRelevant(doc('Air Plan Approval; Georgia; Second Period Regional Haze Plan')), false)
  assert.equal(isRelevant(doc('Restoring Integrity to the Issuance of Non-Domiciled Commercial Drivers Licenses (CDL)', 'Limits eligibility to H-2A, H-2B and E-2 nonimmigrant status, not H-1B.')), false)
  assert.equal(isRelevant(doc('Adverse Effect Wage Rate Methodology for the Temporary Employment of H-2A Nonimmigrants', 'Revises the prevailing wage.')), false)
  assert.equal(isRelevant(doc('Unified Agenda of Federal Regulatory and Deregulatory Actions', 'Lists H-1B rules.')), false)
  assert.equal(isRelevant(doc('Relocation of the Atlanta National Processing Center', 'Handles permanent labor certification.')), false)
  assert.equal(isRelevant(doc('Agency Information Collection Activities; H-1B Registration Tool')), false)
})

test('tags whole terms, not fragments of words', () => {
  assert.deepEqual(generateTags(doc('DHS adopts an optional option')), [])
  assert.ok(generateTags(doc('Optional Practical Training Fees')).includes('opt'))
  assert.ok(generateTags(doc('Improving Wage Protections for the Temporary and Permanent Employment of Certain Foreign Nationals')).includes('wage'))
  assert.ok(!generateTags(doc('Alien Registration Form and Evidence of Registration')).includes('selection'))
})

test('summaries give the effective date and comment deadline', () => {
  const base = { ...doc('Optional Practical Training Fees'), effective_on: null, comments_close_on: null }
  assert.match(impactBullets({ ...base, type: 'Rule', effective_on: '2027-02-09' })[0], /^Final rule.*2027-02-09/)
  const proposed = impactBullets({ ...base, type: 'Proposed Rule', comments_close_on: '2027-01-19' }).join(' ')
  assert.match(proposed, /not in effect/)
  assert.match(proposed, /2027-01-19/)
})

test('search ignores case and combines with the tag filter', () => {
  const { where } = buildPolicyQuery(new URLSearchParams('search=h-1b&tags=opt&type=RULE'))
  assert.equal(where.type, 'RULE')
  const clauses = where.AND as Array<{ OR: unknown[] }>
  assert.equal(clauses.length, 2)
  assert.deepEqual(clauses[0].OR[0], { title: { contains: 'h-1b', mode: 'insensitive' } })
  // "opt" must not match "stem_opt"
  assert.ok(!JSON.stringify(clauses[1]).includes('{"contains":"opt"'))
})

test('bad paging values fall back instead of crashing', () => {
  for (const q of ['limit=abc', 'page=0', 'page=-3&limit=-1', '']) {
    const { page, limit } = buildPolicyQuery(new URLSearchParams(q))
    assert.ok(page >= 1 && limit >= 1 && limit <= 50, q)
  }
  assert.equal(buildPolicyQuery(new URLSearchParams('dateFrom=nonsense')).where.publicationDate, undefined)
})
