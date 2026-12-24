import test from 'node:test'
import assert from 'node:assert/strict'
import type { Policy } from '../src/components/policy/PolicyCard'
import { keyDates } from '../src/lib/policy/timeline'

const doc = (type: string, effectiveDate: string | null, bullets: string[] = []) =>
  ({ type, effectiveDate, title: `${type} ${effectiveDate}`, officialUrl: '#', impactSummary: { bullets } }) as unknown as Policy
const now = new Date('2026-12-24T12:00:00Z')

test('dates split into upcoming, soonest first, and recent, latest first', () => {
  const { upcoming, recent } = keyDates([
    doc('PRORULE', null, ['Proposed rule.', 'Comment deadline: 2027-02-16.']),
    doc('RULE', '2027-02-09'), doc('RULE', '2026-10-14'), doc('RULE', '2026-12-01'), doc('RULE', '2020-01-01'),
  ], now)
  assert.deepEqual(upcoming.map(d => [d.date, d.kind]), [['2027-02-09', 'effective'], ['2027-02-16', 'comments']])
  assert.deepEqual(recent.map(d => d.date), ['2026-12-01', '2026-10-14'])
})

test('a date that is today still counts as upcoming, and notices are left out', () => {
  assert.equal(keyDates([doc('RULE', '2026-12-24')], now).upcoming.length, 1)
  assert.equal(keyDates([doc('NOTICE', '2027-01-01')], now).upcoming.length, 0)
})
