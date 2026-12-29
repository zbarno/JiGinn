import { test } from 'node:test'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { scoreSummary, elapsed } from '../src/benchmarks.js'
import { development, profiles, release } from '../src/publication.js'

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
  nonempty(run.review.worked)
  nonempty(run.review.missed)
  assert.ok(Number.isInteger(run.score) && run.score >= 0 && run.score <= 500)
  assert.ok(run.usd === null || (Number.isFinite(run.usd) && run.usd >= 0))
  assert.ok(run.seconds === null || (Number.isInteger(run.seconds) && run.seconds >= 0))
}

test('every spec has substantive checks and one score per harness and model', () => {
  assert.equal(new Set(development.map(task => task.name)).size, development.length)
  for (const { topic, stack, problem, why, checks, results } of development) {
    nonempty(topic)
    nonempty(problem)
    assert.notEqual(problem, topic)
    nonempty(why)
    assert.ok(stack.length)
    stack.forEach(nonempty)
    assert.ok(new Set(checks).size >= 3)
    checks.forEach(nonempty)
    assert.ok(results.length)
    const pairs = new Set()
    for (const row of results) {
      verify(row)
      const { harness, model, effort } = profiles[row.profile]
      for (const label of [harness, model, effort]) nonempty(label)
      const pair = JSON.stringify([harness, model])
      assert.ok(!pairs.has(pair), 'Duplicate benchmark score for ' + harness + ' / ' + model)
      pairs.add(pair)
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
  assert.match(scoreSummary(), /343\.6 \/ 500 across 10 final grades/)
})

test('every benchmark has its own rationale and the correct project technologies', () => {
  assert.equal(new Set(development.map(task => task.why)).size, development.length)
  for (const { name, stack } of development) {
    const python = ['RepoTriage', 'ChangeForge', 'GateCrash'].includes(name)
    const tools = python ? ['Python', 'unittest'] : ['TypeScript', 'React', 'Vite', 'Vitest', 'Playwright']
    for (const tool of tools) assert.ok(stack.includes(tool), name + ' is missing ' + tool)
  }
})

test('run duration is distinct from a missing time', () => {
  assert.equal(elapsed(null), '—')
  assert.equal(elapsed(0), '0:00:00')
  assert.equal(elapsed(6505), '1:48:25')
})

test('review marks total 500, explain any cap and agree with the table', () => {
  for (const { results } of development) {
    for (const { review, score, status } of results) {
      const { points, cap, note } = review
      assert.equal(points.reduce((sum, [, , total]) => sum + total, 0), 500)
      let raw = 0
      for (const [name, earned, max] of points) {
        nonempty(name)
        assert.ok(Number.isInteger(max) && max > 0)
        if (earned === null) assert.equal(status, 'restricted')
        else assert.ok(Number.isInteger(earned) && earned >= 0 && earned <= max)
        raw += earned ?? 0
      }
      if (status !== 'final' || cap) nonempty(note)
      assert.equal(Math.min(raw, cap ?? 500), score)
    }
  }
})

test('every visual review has original desktop and mobile captures with descriptions', () => {
  for (const { name, results } of development) {
    for (const { review } of results) {
      const { screens } = review
      if (['RepoTriage', 'ChangeForge', 'GateCrash'].includes(name)) {
        assert.equal(screens, undefined)
        continue
      }
      for (const view of ['desktop', 'mobile']) {
        nonempty(screens[view])
        assert.ok(existsSync('public/benchmarks/' + screens.base + '-' + view + '.png'))
      }
    }
  }
})
