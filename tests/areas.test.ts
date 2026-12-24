import test from 'node:test'
import assert from 'node:assert/strict'
import areas from '../src/data/areas.json'
import { searchAreas } from '../src/lib/wages/areas'

const top = (query: string) => searchAreas(areas, query)[0]

test('every wage area is listed once', () => {
  assert.equal(areas.length, 530)
  assert.equal(new Set(areas.map(a => a.code)).size, 530)
})

test('cities, second cities and counties find their area', () => {
  for (const [query, code] of [
    ['New York', '35620'], ['San Francisco, CA', '41860'], ['seattle', '42660'], ['Bellevue, WA', '42660'],
    ['Fort Worth', '19100'], ['Portland, OR', '38900'], ['Santa Clara County', '41940'], ['St. Louis', '41180'],
    ['Washington', '47900'], ['Kansas City', '28140'], ['Cleveland, OH', '17410'],
  ]) assert.equal(top(query)?.area.code, code, query)
})

test('a county match says which county it was', () => {
  assert.equal(top('Santa Clara County, CA').county, 'Santa Clara County, CA')
  assert.equal(top('Seattle').county, null)
})

test('a state narrows the results and nonsense finds nothing', () => {
  assert.ok(searchAreas(areas, 'Columbus, GA').every(m => m.area.counties.some(c => c.endsWith(', GA'))))
  assert.equal(searchAreas(areas, 'zzzz').length, 0)
  assert.equal(searchAreas(areas, 'a').length, 0)
})
