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

import {recordMonth} from '../src/model.ts'
test('keep the latest twelve results in reverse order', () => {
  let history = []
  let company = start
  for (let i = 0; i < 14; i++) {
    const result = advance(company, 200, 1000)
    history = recordMonth(history, result)
    company = result.company
  }
  assert.deepEqual(history.map(r => r.company.month), [14,13,12,11,10,9,8,7,6,5,4,3])
})

test('team adds leads, reduces churn and charges recurring payroll', () => {
  const c = {...start, customers: 200}
  const first = advance(c,200,0,['marketing','support'])
  assert.equal(first.gained,12)
  assert.equal(first.lost,5)
  assert.equal(first.net,first.revenue - 4500)
  assert.equal(advance(first.company,200,0).salaries,2500)
  const solo = advance(first.company,200,0,[])
  assert.equal(solo.salaries,0)
  assert.equal(solo.gained,3)
})
test('reserve salaries before ads and allow release when cash is tight', () => {
  const c = {...start, team:['marketing'], cash:3500}
  assert.throws(() => advance(c,200,1))
  assert.doesNotThrow(() => advance(c,200,0))
  assert.doesNotThrow(() => advance({...c,cash:2000},200,0,[]))
})

import {offices, stageOf} from '../src/model.ts'
test('each milestone unlocks exactly at the threshold and survives churn', () => {
  offices.slice(1).forEach(({target}, i) => {
    assert.equal(stageOf({...start, customers:target-1}), i)
    const c = {...start, customers:target}
    assert.equal(stageOf(c), i+1)
    assert.equal(stageOf(advance(c,10000,0).company), i+1)
  })
})
test('the new seats are usable next turn and each employee earns a salary', () => {
  const three = Array(3).fill('marketing')
  assert.throws(() => advance(start,200,0,three), /Office full/)
  const first = advance(start,200,0,three.slice(1))
  assert.equal(first.gained,21)
  assert.equal(first.salaries,3000)
  assert.equal(stageOf(first.company),1)
  assert.equal(advance(first.company,200,0,three).salaries,4500)
  assert.equal(advance({...start, customers:400},200,0,['support','support']).lost,5)
})

import {models, terms} from '../src/model.ts'
test('all eight models settle distinct sales and costs for a solo founder', () => {
  const expected = [[1600,0],[1600,320],[1600,880],[400,48],[4800,0],[4000,800],[1600,1140],[8000,80]]
  Object.keys(models).forEach((model,i) => {
    const result = advance({...start,customers:0,model},terms(model,200).base,1000)
    assert.deepEqual([result.revenue,result.costs],expected[i],model)
    assert.equal(result.company.cash,7000+result.revenue-result.costs)
  })
})
test('licensing only bills new users and commission cannot exceed 100%', () => {
  assert.equal(advance({...start,model:'Licensing'},1000,1000).revenue,8000)
  assert.throws(()=>advance({...start,model:'Marketplace'},101,0))
})
