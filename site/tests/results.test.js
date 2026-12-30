import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeResults } from '../import-results.js'
import { curated, development, profiles } from '../src/publication.js'
import { applyResults, profileKey } from '../src/results.js'
import updates from '../src/results.json' with { type: 'json' }

test('the committed public measurements are canonical and leave the restricted row untouched', () => {
  assert.deepEqual(mergeResults([], updates), updates)
  const eligible = curated.map(r => r.number).filter(Boolean)
  assert.equal(eligible.length, 14)
  assert.equal(new Set(eligible).size, eligible.length)
  assert.deepEqual(development.filter(r => !r.number), curated.filter(r => !r.number))
  assert.deepEqual(mergeResults(updates, []), updates)
})

test('an explicit unknown cost keeps the grade and stays distinct from a measured zero', () => {
  const { usd, ...withoutCost } = updates[0]
  const unknown = { ...withoutCost, usd: null }
  const zero = { ...withoutCost, usd: 0 }
  assert.deepEqual(mergeResults([zero], [unknown]), [unknown])
  assert.deepEqual(mergeResults([unknown], [zero]), [zero])
  assert.throws(() => mergeResults([], [withoutCost]), /public measurement fields/)
  assert.throws(() => mergeResults([], [unknown, zero]), /Duplicate/)
  assert.throws(() => mergeResults([], [{ ...unknown, subtotal: 0 }]), /public measurement fields/)
  for (const value of [-1, Infinity, -Infinity, NaN, undefined, false, '', '0', 'null', {}, []]) {
    assert.throws(() => mergeResults([], [{ ...withoutCost, usd: value }]), /USD/)
  }
})

test('the manual importer rejects private fields, unknown specifications and inconsistent measurements', () => {
  const row = { number: 1, harness: 'JiGinn', model: 'gpt-6-luna', effort: 'medium',
    configuration: 'matched', source: 'historical_staging', status: 'final',
    score: 339, seconds: 8451, usd: 0.40434104, applied: false, ready: false, autonomous: false,
    raw: 339, cap: 500, categories: curated[0].results[0].review.points.length, full_credit: 0 }
  assert.deepEqual(mergeResults([], [row]), [])
  assert.throws(() => mergeResults([], [row, row]), /Duplicate/)
  for (const changes of [
    { reason: 'private' }, { model: '../private' }, { model: 'gpt-6-private' }, { configuration: 'mixed' },
    { number: -1 }, { number: null }, { score: null }, { cap: 0 }, { categories: -1 },
    { usd: NaN }, { seconds: -1 }, { ready: 'yes' }, { source: 'none' }, { applied: true },
  ]) {
    assert.throws(() => mergeResults([], [{ ...row, ...changes }]))
  }
})

test('Codex Luna Max and Sol Medium stay distinct from Luna Medium and each other', () => {
  // Exercise just the identities with the same fixture metrics for both new rows.
  const fixture = { number: 1, harness: 'Codex', configuration: 'matched', source: 'submitted',
    status: 'final', score: 1, raw: 1, cap: 500, categories: 2, full_credit: 0,
    seconds: 1, usd: 0, autonomous: true, ready: null, applied: null }
  const rows = mergeResults([], [
    { ...fixture, model: 'gpt-6-luna', effort: 'max' },
    { ...fixture, model: 'gpt-6-sol', effort: 'medium' },
  ])
  const merged = applyResults(curated, profiles, rows)
  const identities = merged.development[0].results.map(row => merged.profiles[row.profile])
  assert.deepEqual(identities.filter(p => p.harness === 'Codex'), [
    { harness: 'Codex', model: 'GPT-6-Luna', effort: 'Medium' },
    { harness: 'Codex', model: 'GPT-6-Luna', effort: 'Max' },
    { harness: 'Codex', model: 'GPT-6-Sol', effort: 'Medium' },
  ])
})

test('isolated work is a private return only when the harness completed the handoff', () => {
  const original = updates.find(row => row.source === 'isolated')
  for (const autonomous of [false, null, true]) {
    const row = { ...original, autonomous, seconds: original.seconds + 1 }
    const { development } = applyResults(curated, profiles, [row])
    const task = development.find(t => t.number === row.number)
    const result = task.results.find(r => r.profile === profileKey(row))
    assert.equal(result.source, autonomous ? 'Private return' : 'Isolated work')
    assert.equal(result.autonomous, autonomous)
    assert.equal(result.applied, false)
    assert.doesNotMatch(result.review.note, /returned/)
  }
})

const reviewed = [
  [1, 'Codex', 'gpt-6-luna', 'max', /Risk scoring and sorting/, /reloads could lose data/, /demo.*production/],
  [1, 'Codex', 'gpt-6-sol', 'medium', /latest title survived/, /lose saved work/, /unattended use/],
  [2, 'JiGinn', 'gpt-6-luna', 'medium', /sample forms/, /hidden values/, /production use/],
  [2, 'Codex', 'gpt-6-luna', 'max', /Nested answers/, /validation errors/, /triggered the cap/],
  [2, 'Codex', 'gpt-6-sol', 'medium', /Selections kept their order/, /erase answers/, /above the raw score/],
  [3, 'JiGinn', 'gpt-6-luna', 'medium', /ordinary routes/, /tied route/, /left the project unchanged/],
  [3, 'Codex', 'gpt-6-luna', 'max', /exports were consistent/, /later legs/, /supervised local use/],
  [3, 'Codex', 'gpt-6-sol', 'medium', /before scoring routes/, /access permissions/, /unattended use/],
  [4, 'JiGinn', 'gpt-6-luna', 'medium', /raw HTML/, /detach comments/, /stalled before handoff.*inspection/],
  [4, 'Codex', 'gpt-6-luna', 'max', /right lines/, /syntax error/, /reproduced.*offline/],
  [4, 'Codex', 'gpt-6-sol', 'medium', /moves and renames/, /reloading/, /production use/],
]

for (const [number, harness, model, effort, strength, gap, note] of reviewed) {
  test('the review for ' + [number, harness, model, effort].join(' ') + ' requires an exact match', () => {
    const row = updates.find(r => r.number === number && r.harness === harness && r.model === model && r.effort === effort)
    checkReview(row, { strength, gap, note })
  })
}

function checkReview(row, expected) {
  function review(data) {
    const { development } = applyResults(curated, profiles, [data])
    const { results } = development.find(task => task.number === data.number)
    return results.find(r => r.profile === profileKey(data)).review
  }
  const current = review(row)
  assert.match(current.worked, expected.strength)
  assert.match(current.missed, expected.gap)
  assert.match(current.note, expected.note)
  assert.equal(current.points.reduce((sum, [, amount]) => sum + amount, 0), row.raw)
  assert.equal(current.raw, row.raw)
  assert.equal(current.cap, row.cap < 500 ? row.cap : undefined)
  const task = curated.find(t => t.number === row.number)
  const variant = [task.name, row.model.replace('gpt-6-', ''), row.effort].join('-').toLowerCase()
  assert.equal(current.screens.base, row.harness.toLowerCase() + '/' + variant)
  if (variant === 'patchdesk-luna-max') assert.match(current.screens.context, /build failed/)
  for (const change of [
    { seconds: row.seconds + 1 }, { usd: row.usd === null ? 0 : null },
    { status: row.status === 'final' ? 'provisional' : 'final' },
    { score: row.score - 1, raw: row.raw - 1 }, { full_credit: row.full_credit + 1 },
    { autonomous: !row.autonomous }, { effort: row.effort === 'high' ? 'medium' : 'high' },
    { model: row.model === 'gpt-6-luna' ? 'gpt-6-sol' : 'gpt-6-luna' },
  ]) {
    const newer = review({ ...row, ...change })
    assert.equal(newer.points, undefined)
    assert.equal(newer.raw, change.raw ?? row.raw)
    assert.equal(newer.screens, undefined)
    assert.notEqual(newer.worked, current.worked)
    assert.notEqual(newer.note, current.note)
  }
}
