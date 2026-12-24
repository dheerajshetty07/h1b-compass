import assert from 'node:assert/strict'
import test from 'node:test'
import { matchJobTitle } from '../src/lib/soc'
import { titleKey } from '../src/lib/soc/normalize'
import { NOT_TITLES, SOC_CASES } from './soc-cases'

test('ranks an accepted occupation first for at least 95% of common titles', () => {
  const misses = SOC_CASES.filter(([title, accepted]) => !accepted.includes(matchJobTitle(title).matches[0]?.socCode))
  const accuracy = 1 - misses.length / SOC_CASES.length
  assert.ok(accuracy >= 0.95, `${(accuracy * 100).toFixed(1)}%, missed: ${misses.map(([title]) => title).join(', ')}`)
})

test('Data Analyst is a data occupation, not Survey Researchers', () => {
  const result = matchJobTitle('Data Analyst')
  assert.equal(result.basis, 'filings')
  assert.equal(result.matches[0].title, 'Data Scientists')
  assert.ok(result.matches.every(match => match.title !== 'Survey Researchers'))
})

test('returns nothing for input that is not a job title', () => {
  for (const input of NOT_TITLES) assert.deepEqual(matchJobTitle(input).matches, [], input)
})

test('ignores seniority, abbreviations and punctuation', () => {
  assert.equal(titleKey('Sr. Software Engineer II'), titleKey('software engineer'))
  assert.equal(titleKey('Software Dev Engineer (Remote)'), titleKey('Software Development Engineer'))
  assert.equal(titleKey('Front-End Developer'), titleKey('Frontend Developers'))
  assert.notEqual(titleKey('C++ Developer'), titleKey('C# Developer'))
  assert.equal(titleKey('Principal'), 'principal')
})

test('shares are real percentages of real counts', () => {
  for (const [title] of SOC_CASES) {
    const { basis, matches, totalFilings } = matchJobTitle(title)
    if (basis !== 'filings') continue
    for (const match of matches) assert.equal(match.share, Math.round((match.filings! / totalFilings) * 100), title)
  }
})

test('never presents a guess from similar titles as filing evidence', () => {
  const result = matchJobTitle('Forward Deployed Beverage Chemist')
  assert.notEqual(result.basis, 'filings')
  assert.ok(result.matches.every(match => match.share === null && match.filings === null))
})

test('handles titles that collide with JavaScript built-ins', () => {
  for (const title of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) assert.doesNotThrow(() => matchJobTitle(title))
})
