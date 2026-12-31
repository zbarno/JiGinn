import assert from 'node:assert/strict'
import { test } from 'node:test'
import { snapshot } from '../import-results.js'
import rows from '../src/results.json' with { type: 'json' }

const graded = rows.find(r => r.raw > 0)
const invalid = delta => assert.throws(() => snapshot([{ ...graded, ...delta }]))

test('replace the complete snapshot without carrying excluded profiles forward', () => {
  assert.deepEqual(snapshot(rows), rows)
  assert.deepEqual(snapshot([graded]), [graded])
  assert.deepEqual(snapshot([]), [])
  assert.throws(() => snapshot([graded, { ...graded, measurement: 'c'.repeat(64) }]))
  assert.throws(() => snapshot([graded, { ...graded, effort: 'high' }]))
})

test('only reviewed public measurements pass the import boundary', () => {
  for (const field of ['status','source','applied','autonomous','ready','configuration','report','run','file'])
    invalid({ [field]:'private' })
  for (const value of [true, null, -1, Infinity, 0.5, '2']) {
    invalid({number:value})
    invalid({score:value})
    invalid({seconds:value})
    if (value !== null && value !== 0.5) invalid({usd:value})
  }
  for (const delta of [{version:1},{measurement:'abc'},{number:999},{model:'unverified'}, {model:['gpt-6-luna']},
    {harness:'Unreviewed'}, {effort:'other'}, {score:graded.score-1},{cap:501},{raw:501}]) invalid(delta)
})

test('missing submissions have zero score without invented marks', () => {
  const {points, ...row} = graded
  const empty = {...row, score:0, raw:null, cap:null}
  assert.deepEqual(snapshot([empty]), [empty])
  assert.throws(() => snapshot([{...empty,points}]))
  assert.throws(() => snapshot([{...empty,score:1}]))
  assert.throws(() => snapshot([row]))
})

test('caps, group weights, totals and order must agree with the assessment', () => {
  const [[n,max], ...rest] = graded.points
  for (const pair of [null, [], [n], [n,max,'private'], [n,max+1], [n-1,max], [max+1,max], [-1,max],
    [0.1,max], ['1',max], [null,max], Object.assign([n,max], { note:'private' })])
    invalid({points:[pair,...rest]})
  for (const points of [null,{},[],rest,graded.points.toReversed()]) invalid({points})
})
