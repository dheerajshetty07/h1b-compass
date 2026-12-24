import test from 'node:test'
import assert from 'node:assert/strict'
import { checkRefreshAuth } from '../src/lib/refresh-auth'

test('refresh is closed when no secret is configured', () => {
  assert.equal(checkRefreshAuth('Bearer anything', undefined), 'not-configured')
  assert.equal(checkRefreshAuth('Bearer ', ''), 'not-configured')
})
test('refresh needs the exact bearer secret', () => {
  assert.equal(checkRefreshAuth(null, 'example'), 'unauthorized')
  assert.equal(checkRefreshAuth('Bearer wrong', 'example'), 'unauthorized')
  assert.equal(checkRefreshAuth('Bearer example', 'example'), 'ok')
})
