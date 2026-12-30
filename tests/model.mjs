import test from 'node:test'
import assert from 'node:assert/strict'
import {advance} from '../src/model.ts'
const start = {cash:10000, customers:20, month:0, audience:'Students'}
test('collect subscriptions after churn and acquisition', () => {
  const result = advance(start,200,1000)
  assert.equal(result.gained,8)
  assert.equal(result.lost,1)
  assert.equal(result.revenue,5400)
  assert.equal(result.company.cash,12400)
  assert.equal(start.cash,10000)
})
test('reserve overhead before buying ads', () => {
  assert.throws(()=>advance(start,200,8001))
  assert.doesNotThrow(()=>advance(start,200,8000))
})
test('expensive plans convert fewer leads', () => {
  assert.ok(advance(start,100,0).gained > advance(start,500,0).gained)
})
test('reject invalid decisions', () => {
  for(const args of [[0,0],[100,-1],[NaN,0]]) assert.throws(()=>advance(start,...args))
})
