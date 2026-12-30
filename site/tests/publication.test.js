import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { lstatSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { scoreSummary, elapsed } from '../src/benchmarks.js'
import { curated, development, profiles, release } from '../src/publication.js'
import { profileKey } from '../src/results.js'
import updates from '../src/results.json' with { type: 'json' }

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

test('the interrupted AssumptionForge run keeps its grade separate from delivery and partial spend', () => {
  const task = development.find(t => t.name === 'AssumptionForge')
  const result = task.results.find(r => r.profile === 'JiGinn_gpt-6-sol_max')
  const { review, score, seconds, usd, usage, autonomous, applied, ready } = result
  assert.deepEqual([review.raw, review.cap, score, seconds], [418, 350, 350, 6004])
  assert.deepEqual([autonomous, applied, ready], [false, false, false])
  assert.equal(usd, null)
  assert.equal(usage, undefined)
  assert.equal(review.screens.base, 'jiginn/assumptionforge-sol-max')
  assert.match(review.note, /360.*350/)
  assert.match(review.note, /25 metered requests.*[$]3[.]503.*interrupted request/)
})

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
  const { review, usage, ...result } = curated[0].results.find(r => r.profile === 'jiginn')
  assert.deepEqual(result, {
    profile: 'jiginn', status: 'final', score: 339, seconds: 8451, usd: 0.40434104,
    source: 'Historical staging', autonomous: false, applied: false, ready: false,
  })
  assert.equal(usage.input, 8023171)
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

test('every imported breakdown uses its own raw points and the published group order', () => {
  for (const row of updates) {
    const task = development.find(t => t.number === row.number)
    const { review, score } = task.results.find(result => result.profile === profileKey(row))
    assert.equal(score, row.score)
    if (!row.points) continue
    const baseline = curated.find(t => t.number === row.number).results.find(r => r.profile === 'codex')
    const names = baseline.review.points.map(([name]) => name)
    assert.equal(review.raw, row.raw)
    assert.deepEqual(review.points, row.points.map(([earned, total], i) => [names[i], earned, total]))
  }
})

function original({ base, sha256 }, view) {
  const file = 'public/benchmarks/' + base + '-' + view + '.png'
  assert.ok(lstatSync(file).isFile(), file)
  const image = readFileSync(file)
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
  assert.equal(createHash('sha256').update(image).digest('hex'), sha256?.[view], file)
  return image.readUInt32BE(16)
}

function capturePolicy(hasInterface, { score, source, review }) {
  if (review) assert.doesNotMatch(JSON.stringify(review), /file:\/\/|\/(?:mnt|home|Users|tmp|var\/tmp)\/|[a-z]:\\|localhost:\d+|127\.0\.0\.1:/i)
  const visual = hasInterface && score !== null && source !== 'No product'
  if (!visual) {
    assert.ok(!review?.screens && !review?.screenNote)
    return
  }
  if (!review.screens?.desktop || !review.screens.mobile) nonempty(review.screenNote)
}

test('graded interfaces need verified views or a public explanation, even for a zero score', () => {
  const check = changes => capturePolicy(true, { score: 0, source: 'Submitted product', review: {}, ...changes })
  assert.throws(() => check({}))
  assert.throws(() => check({ review: { screens: { desktop: 'List' } } }))
  assert.throws(() => check({ review: { screenNote: 'See file:///private' } }))
  check({ review: { screenNote: 'The interface failed to start.' } })
  check({ source: 'No product' })
  check({ score: null })
  capturePolicy(false, { score: 200, review: {} })
})

test('verified screenshots belong to the exact app, harness, model and effort shown', () => {
  const linked = new Set()
  for (const { name, results, visual } of development) {
    const baseline = curated.find(task => task.name === name).results.find(r => r.profile === 'codex')
    for (const row of results) {
      capturePolicy(visual, row)
      const { review, profile } = row
      const screens = review?.screens
      if (!screens) continue
      const historical = review === baseline.review
      const { harness, model, effort } = profiles[profile]
      const variant = historical ? name : [name, model.replace(/^GPT-6-/, ''), effort].join('-')
      assert.equal(screens.base, (harness + '/' + variant).toLowerCase())
      assert.ok(!linked.has(screens.base), 'Repeated screenshot ' + screens.base)
      linked.add(screens.base)
      if (screens.context !== undefined) nonempty(screens.context)
      const available = ['desktop', 'mobile'].filter(view => screens[view])
      assert.deepEqual(Object.keys(screens.sha256).sort(), available, screens.base)
      const widths = {}
      for (const view of ['desktop', 'mobile']) {
        if (!Object.hasOwn(screens, view)) continue
        nonempty(screens[view])
        widths[view] = original(screens, view)
      }
      assert.ok(widths.desktop || widths.mobile, screens.base)
      if (widths.desktop && widths.mobile) assert.ok(widths.desktop > widths.mobile, screens.base)
    }
  }
})

test('the RepoTriage report distinguishes equally scored configurations and review limitations', () => {
  const task = development.find(t => t.name === 'RepoTriage')
  const byProfile = Object.fromEntries(task.results.map(r => [r.profile, r]))
  const selected = Object.values(byProfile)
  assert.equal(selected.length, 5)
  assert.equal(byProfile.codex.score, 495)
  assert.equal(new Set(selected.map(r => r.review.missed)).size, 5)
  for (const result of selected) {
    assert.equal(result.score, result.profile === 'codex' ? 495 : 498)
    assert.ok(!result.review.screens)
    assert.equal(result.status, ['codex', 'JiGinn_gpt-6-sol_max', 'Codex_gpt-6-sol_medium'].includes(result.profile)
      ? 'provisional' : 'final')
  }
})

test('ChangeForge separates the independent replay ceiling from the internal readiness check', () => {
  const task = development.find(t => t.name === 'ChangeForge')
  const rows = Object.fromEntries(task.results.map(r => [r.profile, r]))
  assert.equal(Object.keys(rows).length, 5)
  const result = rows['JiGinn_gpt-6-sol_max']
  assert.equal(result.ready, true)
  assert.deepEqual([result.review.raw, result.review.cap, result.score], [446, 350, 350])
  assert.match(result.review.note, /replay.*350.*production/)
  assert.match(result.review.screenNote, /No screenshots/)
  const matched = rows['Codex_gpt-6-sol_max']
  assert.deepEqual([matched.review.raw, matched.review.cap, matched.score], [450, 350, 350])
  assert.equal(matched.review.screens.base, 'codex/changeforge-sol-max')
  assert.equal(new Set(task.results.map(r => r.review.missed)).size, 5)
})

test('AfterLedger pairs each grade with its own desktop and phone views', () => {
  const task = development.find(t => t.name === 'AfterLedger')
  const rows = Object.fromEntries(task.results.map(r => [r.profile, r]))
  assert.deepEqual(Object.keys(rows).sort(), ['Codex_gpt-6-luna_max', 'Codex_gpt-6-sol_medium', 'codex', 'jiginn'])
  const { jiginn } = rows
  assert.equal(jiginn.status, 'provisional')
  assert.deepEqual([jiginn.autonomous, jiginn.applied, jiginn.ready], [true, false, false])
  assert.deepEqual([jiginn.review.raw, jiginn.review.cap, jiginn.score], [345, 180, 180])
  assert.match(jiginn.review.screens.context, /development server/)
  assert.equal(rows.codex.score, 372)
  assert.equal(rows['Codex_gpt-6-luna_max'].score, 458)
  assert.equal(rows['Codex_gpt-6-sol_medium'].score, 464)
  const hashes = task.results.flatMap(({ review }) => [review.screens.sha256.desktop, review.screens.sha256.mobile])
  assert.equal(new Set(hashes).size, 8)
})
