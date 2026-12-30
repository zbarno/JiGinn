import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeResults } from '../import-results.js'
import { cacheRate, costPerPoint } from '../src/usage.js'
import { development } from '../src/publication.js'
import updates from '../src/results.json' with { type: 'json' }

test('cents per point uses the full estimate and capped grade, preserving zero and unknown', () => {
  assert.equal(costPerPoint({ score: 390, raw: 429, usd: 0.27530751 }), '0.0706¢')
  assert.equal(costPerPoint({ score: 1, usd: 0.000021 }), '0.0021¢')
  for (const score of [null, 0]) assert.equal(costPerPoint({ score, usd: 1 }), '—')
  assert.equal(costPerPoint({ score: 100, usd: 0 }), '0.0000¢')
  assert.equal(costPerPoint({ score: 100, usd: null }), 'Unknown')
  assert.equal(costPerPoint({ score: 500, usd: 0.00001 }), '<0.0001¢')
})

test('zero input, missing cache reads and measured zero reads are distinct', () => {
  assert.equal(cacheRate({ input: 0, cached: 0 }), '—')
  assert.equal(cacheRate({ input: 10, cached: null }), '—')
  assert.equal(cacheRate({ input: 10, cached: 0 }), '0.0%')
  assert.equal(cacheRate({ input: 3, cached: 2 }), '66.7%')
})

test('published counts include their subsets once', () => {
  for (const { results } of development) for (const result of results) {
    const u = result.usage
    if (!u) continue
    assert.ok(u.cached <= u.input && u.reasoning <= u.output)
    if (u.delegates) {
      assert.ok(u.delegates.input <= u.input && u.delegates.output <= u.output)
      assert.ok(u.delegates.cached <= u.cached && u.delegates.reasoning <= u.reasoning)
    }
  }
})

test('usage cannot expose private fields or inconsistent counts', () => {
  const row = updates.find(r => r.usage?.delegates?.requests)
  const { usage } = row
  const delegates = usage.delegates
  for (const change of [
    { prompt: 'secret' }, { cached: -1 }, { input: null }, { output: 0.5 },
    { cached: usage.input + 1 }, { reasoning: usage.output + 1 },
    { delegates: { ...delegates, log: 'private' } }, { delegates: { ...delegates, requests: 0 } },
    { delegates: { ...delegates, usd: row.usd + 1 } },
    { delegates: { ...delegates, cached: 0, input: usage.input } },
    { delegates: { ...delegates, output: usage.output + 1 } },
  ]) assert.throws(() => mergeResults([], [{ ...row, usage: { ...usage, ...change } }]))
})

test('a replacement cannot inherit token counts from an older score', () => {
  const row = updates[0]
  const { usage, ...legacy } = row
  assert.deepEqual(mergeResults([row], [legacy]), [row])
  const replacement = { ...legacy, seconds: legacy.seconds + 1 }
  assert.deepEqual(mergeResults([row], [replacement]), [replacement])
})
