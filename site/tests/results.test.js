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

const reviewed = [
  ['gpt-6-luna', 'max', /Risk scoring and sorting/, /reloads could lose data/, /demo.*production/],
  ['gpt-6-sol', 'medium', /latest title survived/, /lose saved work/, /unattended use/],
]

for (const [model, effort, strength, gap, note] of reviewed) {
  test('the reviewed ' + model + ' ' + effort + ' breakdown requires an exact match', () => {
    const row = updates.find(r => r.number === 1 && r.harness === 'Codex' && r.model === model && r.effort === effort)
    checkReview(row, { strength, gap, note })
  })
}

function checkReview(row, expected) {
  function review(data) {
    const results = applyResults(curated, profiles, [data]).development[0].results
    return results.find(r => r.profile === profileKey(data)).review
  }
  const current = review(row)
  assert.match(current.worked, expected.strength)
  assert.match(current.missed, expected.gap)
  assert.match(current.note, expected.note)
  assert.equal(current.points.reduce((sum, [, amount]) => sum + amount, 0), row.raw)
  assert.equal(current.screens, undefined)
  for (const change of [
    { seconds: row.seconds + 1 }, { usd: row.usd + 0.000001 }, { status: 'provisional' },
    { score: row.score - 1, raw: row.raw - 1 }, { full_credit: row.full_credit + 1 },
    { autonomous: false }, { effort: 'high' }, { model: 'gpt-6-luna', effort: 'medium' },
  ]) {
    const newer = review({ ...row, ...change })
    assert.equal(newer.points, undefined)
    assert.notEqual(newer.worked, current.worked)
    assert.notEqual(newer.note, current.note)
  }
}
