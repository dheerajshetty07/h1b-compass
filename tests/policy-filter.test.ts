import assert from 'node:assert/strict'
import test from 'node:test'
import { formatDate } from '../src/lib/format-date'
import { filterPolicies } from '../src/lib/policy/filter'

const policy = (id: string, type: string, tags: string[], title: string, abstract: string | null = null) => ({
  id, type, tags, title, abstract, status: 'final', publicationDate: '2026-12-11', effectiveDate: null,
  officialUrl: 'https://example.com', pdfUrl: null, impactSummary: null, fetchedAt: '2026-12-24T12:00:00.000Z',
})
const policies = [
  policy('wage', 'RULE', ['h1b', 'wage'], 'Improving Wage Protections', 'Prevailing wages for H-1B workers.'),
  policy('stem', 'RULE', ['f1', 'stem_opt'], 'STEM Training'),
  policy('fees', 'PRORULE', ['h1b', 'opt', 'fees'], 'Fee for Certain H-1B Petitions'),
]
const ids = (filters: Partial<Parameters<typeof filterPolicies>[1]>) =>
  filterPolicies(policies, { type: 'all', tag: null, search: '', ...filters }).map(p => p.id)

test('returns everything in order without filters', () => assert.deepEqual(ids({}), ['wage', 'stem', 'fees']))
test('search ignores case and spaces, and covers abstracts', () => {
  assert.deepEqual(ids({ search: ' h-1b ' }), ['wage', 'fees'])
  assert.deepEqual(ids({ search: 'PREVAILING' }), ['wage'])
})
test('matches whole tags: opt is not stem_opt', () => assert.deepEqual(ids({ tag: 'opt' }), ['fees']))
test('combines filters', () => {
  assert.deepEqual(ids({ type: 'PRORULE', tag: 'h1b', search: 'fee' }), ['fees'])
  assert.deepEqual(ids({ type: 'NOTICE' }), [])
})
test('formats dates the same in every time zone', () => assert.equal(formatDate('2026-12-24T23:30:00.000Z'), 'Dec 24, 2026'))
