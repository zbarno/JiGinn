import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resultsFor, elapsed } from '../src/benchmarks.js'
import { development, profiles, release, synthetic, syntheticStarts } from '../src/publication.js'

function nonempty(value) {
  assert.equal(typeof value, 'string')
  assert.ok(value.trim().length > 0)
}

function publicUrl(value) {
  nonempty(value)
  const url = new URL(value)
  assert.equal(url.protocol, 'https:')
  assert.ok(!url.username && !url.password, 'Public URLs must omit credentials')
}

test('a published Linux build needs an explicit version, platform and URL', () => {
  if (release === null) return
  nonempty(release.version)
  nonempty(release.platform)
  assert.match(release.platform, /\bLinux\b/i)
  publicUrl(release.url)
})

function verify(run) {
  nonempty(run.reason)
  assert.ok(Number.isInteger(run.score) && run.score >= 0 && run.score <= 500)
  assert.ok(run.usd === null || (Number.isFinite(run.usd) && run.usd >= 0))
  assert.ok(run.seconds === null || (Number.isInteger(run.seconds) && run.seconds >= 0))
}

test('every spec has substantive checks and a single result per measured profile', () => {
  const tasks = [...development, ...synthetic]
  assert.equal(new Set(tasks.map(task => task.name)).size, tasks.length)
  for (const { checks, results } of tasks) {
    assert.ok(new Set(checks).size >= 3)
    checks.forEach(nonempty)
    assert.ok(results.length)
    assert.equal(new Set(results.map(r => r.profile)).size, results.length)
    for (const row of results) {
      verify(row)
      const { harness, model, effort } = profiles[row.profile]
      for (const label of [harness, model, effort]) nonempty(label)
      assert.ok(['final', 'provisional', 'restricted'].includes(row.status))
    }
  }
})

test('the development baseline preserves grades and uses only final scores in the mean', () => {
  assert.equal(development.length, 15)
  const grades = status => Object.fromEntries(development.flatMap(({ name, results }) =>
    results.filter(r => r.profile === 'codex' && r.status === status).map(r => [name, r.score])))
  assert.deepEqual(grades('final'), {
    OpsBoard: 275, FormHydra: 352, RouteMaze: 388, MetricLens: 373, SyncShelf: 299,
    AssumptionForge: 332, ChangeForge: 350, AfterLedger: 372, Confluence: 280, Escrow: 415,
  })
  assert.deepEqual(grades('provisional'), { PatchDesk: 180, RepoTriage: 495, Needlework: 180, Switchyard: 180 })
  assert.deepEqual(grades('restricted'), { GateCrash: 348 })
  assert.match(resultsFor('baseline').scope, /343\.6 \/ 500 across 10 final grades/)
})

test('paired results keep all four comparisons, their qualifications and measured values', () => {
  const { tasks, scope } = resultsFor('synthetic')
  assert.equal(syntheticStarts, 34)
  assert.match(scope, /34 synthetic trials/)
  assert.deepEqual(tasks.map(({ results }) => results.map(r =>
    [r.profile, r.status, r.score, r.seconds, r.usd])), [
    [['jiginn', 'final', 473, 244, 0.01391002], ['codex', 'final', 479, 108, 0.00631502]],
    [['jiginn', 'final', 474, 312, 0.02026486], ['codex', 'final', 480, 100, 0.00537248]],
    [['jiginn', 'final', 480, 402, 0.01899222], ['codex', 'final', 480, 128, 0.00727551]],
    [['jiginn', 'provisional', 486, 570, 0.04406325], ['codex', 'provisional', 480, 115, 0.00725744]],
  ])
})

test('run duration is distinct from a missing time', () => {
  assert.equal(elapsed(null), '—')
  assert.equal(elapsed(0), '0:00:00')
  assert.equal(elapsed(6505), '1:48:25')
})
