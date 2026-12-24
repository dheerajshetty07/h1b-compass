import test from 'node:test'
import assert from 'node:assert/strict'
import { policyHealth, wageYearHealth } from '../src/lib/data-status/health'

const log = (over = {}) => ({ status: 'success', lastChecked: '2026-12-24T12:00:00Z', version: '2026', ...over })

test('policies are late after a missed daily check', () => {
  assert.equal(policyHealth(log(), new Date('2026-12-25T12:30:00Z')).ok, true)
  assert.equal(policyHealth(log(), new Date('2026-12-26T01:00:00Z')).ok, false)
})

test('a failed check or missing data is never shown as up to date', () => {
  const now = new Date('2026-12-24T13:00:00Z')
  assert.equal(policyHealth(log({ status: 'failed' }), now).ok, false)
  assert.equal(policyHealth(undefined, now).ok, false)
  assert.equal(wageYearHealth(undefined, now).ok, false)
})

test('a wage year ends on June 30 of the next year', () => {
  assert.equal(wageYearHealth(log(), new Date('2027-06-30T23:00:00Z')).ok, true)
  assert.equal(wageYearHealth(log(), new Date('2027-07-01T00:00:00Z')).ok, false)
})
