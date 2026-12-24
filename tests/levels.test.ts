import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateNewLevels, levelFor } from '../src/lib/wages/levels'

// Data Scientists in New York: official 2026-27 levels and May 2024 BLS wages
const today = [87256, 115835, 144414, 172994]
const market = { p10: 73920, p25: 91990, p50: 130710, p75: 169420, p90: 213130 }

test('a salary reaches a level when it meets that wage', () => {
  assert.equal(levelFor(87255, today), 0)
  assert.equal(levelFor(87256, today), 1)
  assert.equal(levelFor(125000, today), 2)
  assert.equal(levelFor(999999, today), 4)
})

test('new levels sit at the 34th, 52nd, 70th and 88th percentiles', () => {
  assert.deepEqual(estimateNewLevels(today, market)!.map(e => e!.wage), [105929, 133807, 161678, 207302])
  assert.ok(estimateNewLevels(today, market).every(e => !e!.atLeast))
})

test('wages above the BLS reporting limit are shown as minimums', () => {
  const [, , , four] = estimateNewLevels(today, { ...market, p90: 239200 })
  assert.equal(four!.atLeast, true)
})

test('a missing percentile leaves only the levels that need it empty', () => {
  const levels = estimateNewLevels(today, { ...market, p90: null })
  assert.equal(levels[3], null)
  assert.ok(levels[2])
})

test('an estimate never falls below the wage in force today', () => {
  assert.deepEqual(estimateNewLevels([110000, 115835, 144414, 172994], market)[0], { wage: 110000, atLeast: true })
})
