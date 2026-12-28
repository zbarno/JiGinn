import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { metrics, comparisonRows } from '../src/benchmarks.js'
import { codexBaseline, release, report } from '../src/publication.js'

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

test('the initial quality description agrees with the interactive metric', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes('<p id="metric-detail">' + metrics.quality.detail + '</p>'))
})

test('the original Codex baseline has 15 distinct assignments and 10 final grades', () => {
  const assignments = Object.values(codexBaseline).flatMap(group => Object.entries(group))
  assert.equal(assignments.length, 15)
  assert.equal(new Set(assignments.map(([name]) => name)).size, 15)
  for (const [name, score] of assignments) {
    nonempty(name)
    assert.ok(Number.isInteger(score) && score >= 0 && score <= metrics.quality.max)
  }
  const final = Object.values(codexBaseline.final)
  assert.equal(final.length, 10)
  assert.equal(final.reduce((sum, score) => sum + score) / final.length, 343.6)
  assert.deepEqual(codexBaseline.provisional, { PatchDesk: 180, RepoTriage: 495, Needlework: 180, Switchyard: 180 })
  assert.deepEqual(codexBaseline.restricted, { GateCrash: 348 })
})

test('a public report needs a citation and matched, in-range measurements', () => {
  if (report === null) return
  nonempty(report.title)
  publicUrl(report.url)
  assert.ok(Object.keys(report.metrics).length > 0)
  for (const [key, pair] of Object.entries(report.metrics)) {
    assert.ok(Object.hasOwn(metrics, key), 'Unknown metric ' + key)
    nonempty(pair.scope)
    for (const n of [pair.jiginn, pair.codex]) {
      assert.ok(Number.isFinite(n) && n >= 0)
      assert.ok(n <= (metrics[key].max ?? Infinity))
    }
  }
})

test('missing pairs produce no chart and measured zeros stay visible', () => {
  assert.deepEqual(comparisonRows('quality', null), [])
  for (const key of Object.keys(metrics)) assert.deepEqual(comparisonRows(key, undefined), [])
  const zeroes = comparisonRows('cost', { jiginn: 0, codex: 0 })
  assert.deepEqual(zeroes.map(row => row.percentage), [0, 0])
  assert.equal(zeroes[1].text, '$0')
})

test('charts use the rubric or percent scale and preserve relative cost and time', () => {
  const pair = { jiginn: 25, codex: 50 }
  const expected = {
    quality: ['25 / 500', 5],
    delivery: ['25%', 25],
    cost: ['$25', 50],
    time: ['25 s', 50],
  }
  for (const [key, [text, percentage]] of Object.entries(expected)) {
    const [first, second] = comparisonRows(key, pair)
    assert.deepEqual(first, { label: 'JiGinn', text, percentage })
    assert.equal(second.label, 'Codex')
    assert.equal(second.percentage, 2 * percentage)
  }
})
