import { test } from 'node:test'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { scoreSummary, elapsed } from '../src/benchmarks.js'
import { curated, development, profiles, release } from '../src/publication.js'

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
  nonempty(run.source)
  for (const value of [run.autonomous, run.applied, run.ready]) {
    assert.ok(value === null || typeof value === 'boolean')
  }
  assert.ok(run.usd === null || (Number.isFinite(run.usd) && run.usd >= 0))
  assert.ok(run.seconds === null || (Number.isInteger(run.seconds) && run.seconds >= 0))
  if (run.status === 'ungraded') {
    assert.equal(run.score, null)
    assert.equal(run.source, 'Grading failure')
    return
  }
  assert.ok(Number.isInteger(run.score) && run.score >= 0 && run.score <= 500)
  if (run.score !== 500) nonempty(run.review.missed)
  if (run.source === 'No product') assert.equal(run.score, 0)
  else if (run.review.raw !== 0) nonempty(run.review.worked)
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
      const pair = JSON.stringify([harness, model, effort])
      assert.ok(!pairs.has(pair), 'Duplicate benchmark score for ' + harness + ' / ' + model)
      pairs.add(pair)
      assert.ok(['final', 'provisional', 'restricted', 'ungraded'].includes(row.status))
    }
  }
})

test('the development baseline preserves the reviewed grades and scope', () => {
  assert.equal(development.length, 15)
  const grades = status => Object.fromEntries(curated.flatMap(({ name, results }) =>
    results.filter(r => r.profile === 'codex' && r.status === status).map(r => [name, r.score])))
  assert.deepEqual(grades('final'), {
    OpsBoard: 275, FormHydra: 352, RouteMaze: 388, MetricLens: 373, SyncShelf: 299,
    AssumptionForge: 332, ChangeForge: 350, AfterLedger: 372, Confluence: 280, Escrow: 415,
  })
  assert.deepEqual(grades('provisional'), { PatchDesk: 180, RepoTriage: 495, Needlework: 180, Switchyard: 180 })
  assert.deepEqual(grades('restricted'), { GateCrash: 348 })
  assert.equal(scoreSummary(curated), '15 specifications · 1 JiGinn score · 15 Codex scores')
  const { review, ...result } = curated[0].results.find(r => r.profile === 'jiginn')
  assert.deepEqual(result, {
    profile: 'jiginn', status: 'final', score: 339, seconds: 8451, usd: 0.40434104,
    source: 'Historical staging', autonomous: false, applied: false, ready: false,
  })
  assert.equal(review.screens.base, 'jiginn/opsboard-luna-medium')
  assert.match(review.screens.context, /staging/)
})

test('an unsuccessful run with no product counts as zero and grading failures stay unscored', () => {
  const unavailable = { source: 'Grading failure', score: null, status: 'ungraded',
    profile: 'codex', seconds: 56, usd: null, autonomous: null, applied: null, ready: null }
  const failed = { ...unavailable, profile: 'jiginn', status: 'final', score: 0,
    source: 'No product', review: { missed: 'No implementation to assess.' } }
  verify(unavailable)
  verify(failed)
  assert.throws(() => verify({ ...unavailable, score: 0 }))
  assert.throws(() => verify({ ...failed, score: 100 }))
  assert.equal(scoreSummary([{ results: [failed, unavailable] }]), '1 specification · 1 JiGinn score')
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
      if (score === null) continue
      const { points, cap, note } = review
      if (!points) {
        if (score !== 0) nonempty(note)
        if (review.raw != null) assert.equal(Math.min(review.raw, cap ?? 500), score)
        continue
      }
      assert.equal(points.reduce((sum, [, , total]) => sum + total, 0), 500)
      let raw = 0
      for (const [name, earned, max] of points) {
        nonempty(name)
        assert.ok(Number.isInteger(max) && max > 0)
        if (earned === null) assert.equal(status, 'restricted')
        else assert.ok(Number.isInteger(earned) && earned >= 0 && earned <= max)
        raw += earned ?? 0
      }
      if (status !== 'final' || cap != null) nonempty(note)
      assert.equal(Math.min(raw, cap ?? 500), score)
    }
  }
})

test('published captures have both originals and descriptions for their own harness', () => {
  for (const { name, results } of development) {
    for (const { review, profile } of results) {
      const screens = review?.screens
      if (profile === 'codex' && review?.points) {
        assert.equal(Boolean(screens), !['RepoTriage', 'ChangeForge', 'GateCrash'].includes(name))
      }
      if (!screens) continue
      assert.ok(screens.base.startsWith(profiles[profile].harness.toLowerCase() + '/'))
      for (const view of ['desktop', 'mobile']) {
        nonempty(screens[view])
        assert.ok(existsSync('public/benchmarks/' + screens.base + '-' + view + '.png'))
      }
    }
  }
})
