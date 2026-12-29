import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resultsFor, elapsed } from '../src/benchmarks.js'
import { development, release, synthetic } from '../src/publication.js'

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

test('each original task names a test purpose and preserves its Codex grade', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const rows = resultsFor('baseline').rows
  assert.equal(rows.length, 15)
  assert.equal(new Set(rows.map(row => row.name)).size, 15)
  for (const row of rows) {
    verify(row)
    assert.ok(html.includes('<dt>' + row.name + '</dt><dd>'))
  }
  const grades = status => Object.fromEntries(rows.filter(r => r.status === status).map(r => [r.name, r.score]))
  assert.deepEqual(grades('final'), {
    OpsBoard: 275, FormHydra: 352, RouteMaze: 388, MetricLens: 373, SyncShelf: 299,
    AssumptionForge: 332, ChangeForge: 350, AfterLedger: 372, Confluence: 280, Escrow: 415,
  })
  assert.deepEqual(grades('provisional'), { PatchDesk: 180, RepoTriage: 495, Needlework: 180, Switchyard: 180 })
  assert.deepEqual(grades('restricted'), { GateCrash: 348 })
  assert.match(resultsFor('baseline').scope, /343\.6 \/ 500 across 10 final scores/)
})

test('pre-score failures count as zero, unrun tasks have no entries', () => {
  assert.deepEqual(development.filter(d => d.jiginn.length).map(d => d.name), ['OpsBoard'])
  const [codex, ...attempts] = resultsFor('attempts').rows
  assert.equal(codex.score, 275)
  assert.deepEqual(attempts.map(run => run.attempt), [18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
  for (const run of attempts) {
    verify(run)
    assert.equal(run.status, 'failed')
    assert.equal(run.score, 0)
  }
  assert.equal(attempts.reduce((sum, run) => sum + run.seconds, 0), 57222)
  assert.equal(attempts.reduce((sum, run) => sum + run.usd, 0).toFixed(8), '3.14718232')
})

test('all synthetic starts retain their grade, including supplemental deliveries and failures', () => {
  const { rows, others } = resultsFor('synthetic')
  for (const row of [...rows, ...others]) verify(row)
  assert.equal(rows.length, 8)
  assert.equal(others.length, 30)
  const paired = synthetic.filter(task => task.codex)
  assert.deepEqual(paired.map(s => [s.start, s.status, s.jiginn.score, s.codex.score]), [
    [29, 'final', 473, 479], [30, 'final', 474, 480], [38, 'final', 480, 480], [17, 'provisional', 486, 480],
  ])
  const all = synthetic.toSorted((a, b) => a.start - b.start)
  assert.deepEqual(all.map(task => task.start), Array.from({ length: 34 }, (_, i) => i + 11))
  assert.deepEqual(all.map(task => task.jiginn.score), [
    0, 0, 0, 0, 469, 0, 486, 479, 477, 0, 461, 0, 0, 0, 462, 486, 468,
    454, 473, 474, 480, 352, 0, 0, 476, 422, 472, 480, 0, 460, 0, 0, 0, 419,
  ])
  assert.deepEqual(all.filter(task => task.status === 'supplemental').map(task => task.start), [21, 31])
  for (const task of all) assert.equal(task.status === 'failed', task.jiginn.score === 0)
})

test('recorded subtotals never stand in for missing time or cost', () => {
  const partial = synthetic.filter(task => task.jiginn.recorded)
  assert.deepEqual(partial.map(task => task.start), [42, 41, 31, 25])
  for (const { jiginn } of partial) {
    assert.equal(jiginn.usd, null)
    assert.equal(jiginn.seconds, null)
  }
  const recorded = synthetic.map(task => task.jiginn.recorded ?? task.jiginn)
  assert.equal(recorded.reduce((sum, row) => sum + row.seconds, 0), 17378)
  assert.equal(recorded.reduce((sum, row) => sum + row.usd, 0).toFixed(8), '1.11328358')
})

test('run duration is distinct from a missing time', () => {
  assert.equal(elapsed(null), '—')
  assert.equal(elapsed(0), '0:00:00')
  assert.equal(elapsed(6505), '1:48:25')
})
