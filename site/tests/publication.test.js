import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { scoreSummary, elapsed } from '../src/benchmarks.js'
import { profileKey, development, profiles, release } from '../src/publication.js'
import findings from '../src/findings.json' with { type: 'json' }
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

test('every benchmark has its own rationale and the correct project technologies', () => {
  assert.equal(new Set(development.map(task => task.why)).size, development.length)
  for (const { name, stack } of development) {
    const python = ['RepoTriage', 'ChangeForge'].includes(name)
    const tools = python ? ['Python', 'unittest'] : ['TypeScript', 'React', 'Vite', 'Vitest', 'Playwright']
    for (const tool of tools) assert.ok(stack.includes(tool), name + ' is missing ' + tool)
  }
})

test('run duration is distinct from a missing time', () => {
  assert.equal(elapsed(null), '—')
  assert.equal(elapsed(0), '0:00:00')
  assert.equal(elapsed(6505), '1:48:25')
})

function original({ base, sha256 }, view) {
  const file = 'public/benchmarks/' + base + '-' + view + '.png'
  assert.ok(lstatSync(file).isFile(), file)
  const image = readFileSync(file)
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
  assert.equal(createHash('sha256').update(image).digest('hex'), sha256?.[view], file)
  return image.readUInt32BE(16)
}

test('each complete measurement has exactly one current explanation and matching breakdown', () => {
  const keys = new Set()
  const internal = /provisional|restricted|historical staging|private return|readiness|workspace application|operator |assisted run|autonomous completion|file:\/\/|\/(mnt|home|Users|tmp)\/|127\.0\.0\.1|localhost/i
  assert.equal(updates.length, findings.length)
  assert.equal(updates.length, development.flatMap(t => t.results).length)
  for (const row of updates) {
    const task = development.find(t => t.number === row.number)
    const result = task.results.find(r => r.profile === profileKey(row))
    const entry = findings.find(f => f.measurement === row.measurement)
    assert.equal(entry.binding, createHash('sha256').update(JSON.stringify(row)).digest('hex'))
    assert.doesNotMatch(JSON.stringify(entry), internal)
    assert.equal(keys.size, keys.add(row.measurement).size - 1)
    const { review } = result
    assert.equal(result.score, row.score)
    nonempty(review.missed)
    if (row.raw === null) {
      assert.equal(result.score, 0)
      assert.equal(review.screens, undefined)
      assert.equal(review.points, undefined)
      continue
    }
    nonempty(review.worked)
    assert.equal(review.points.reduce((sum, [, v]) => sum + v, 0), row.raw)
    assert.equal(review.points.reduce((sum, [, , max]) => sum + max, 0), 500)
    if (row.raw > row.score) nonempty(review.note)
  }
})

test('every published capture matches the measured application, profile and viewport', () => {
  const hashes = new Set()
  for (const task of development) for (const r of task.results) {
    const { review } = r
    if (!task.visual || review.raw === null) {
      assert.equal(review.screens, undefined)
      continue
    }
    if (!review.screens) {
      nonempty(review.screenNote)
      continue
    }
    const images = review.screens
    const { model, harness, effort } = profiles[r.profile]
    const variant = [task.name, model.split(' ').at(-1), effort].join('-').toLowerCase()
    const base = harness.toLowerCase() + '/' + variant
    assert.ok(images.base === base || (base.startsWith('codex/') && base === images.base + '-luna-medium'))
    for (const view of ['mobile', 'desktop']) {
      nonempty(images[view])
      assert.equal(original(images, view) >= 900, view === 'desktop')
      assert.ok(!hashes.has(images.sha256[view]))
      hashes.add(images.sha256[view])
    }
  }
  const files = readdirSync('public/benchmarks', {recursive:true}).filter(f => f.endsWith('.png'))
  assert.equal(hashes.size, files.length, 'Do not deploy unreferenced captures')
})

test('reported sample sizes count measured tasks and actual rows including zero', () => {
  assert.equal(scoreSummary([{ results:[{profile:updates.map(profileKey)[0],score:0}] }, {results:[]}]),
    '1 specification · 1 ' + updates[0].harness + ' score')
  for (const task of development) {
    for (const field of ['problem','topic','why']) nonempty(task[field])
    assert.ok(task.checks.length >= 2)
    assert.equal(new Set(task.results.map(r => r.profile)).size,task.results.length)
  }
})
