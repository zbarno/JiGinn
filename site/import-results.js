import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import tasks from './src/specifications.json' with { type: 'json' }

const fields = ['version', 'measurement', 'number', 'harness', 'model', 'effort', 'score', 'seconds', 'usd', 'raw', 'cap']
// Review new product labels here before including them in the public bundle.
const publicModel = /^(?:gpt-\d+(?:\.\d+)?|o\d+)(?:-(?:luna|sol|codex|pro|max|mini|nano|spark))*$/
const integer = n => Number.isSafeInteger(n) && n >= 0
const points = n => integer(n) && n <= 500

function requireField(ok, message) {
  if (!ok) throw new Error(message)
}

function arrayOfSize(value, size) {
  return Array.isArray(value) && value.length === size && Object.keys(value).length === size
}

function checkedPoints(task, row) {
  const groups = task.groups
  requireField(arrayOfSize(row.points, groups.length), 'Expected one pair per published score group')
  const pairs = groups.map(([, total], i) => {
    const pair = row.points[i]
    requireField(arrayOfSize(pair, 2) && points(pair[0]) && points(pair[1]) &&
      pair[1] === total && total > 0 && pair[0] <= total, 'Invalid score group or maximum')
    return [pair[0], total]
  })
  requireField(pairs.reduce((sum, [earned]) => sum + earned, 0) === row.raw &&
    pairs.reduce((sum, [, total]) => sum + total, 0) === 500, 'Score groups must total the raw points out of 500')
  return pairs
}

function checkedUsage(usage, parent) {
  const allowed = ['input', 'output', 'cached', 'reasoning', ...(parent ? ['requests', 'usd'] : ['delegates'])]
  requireField(usage && typeof usage === 'object' && !Array.isArray(usage)
    && Object.keys(usage).every(k => allowed.includes(k)), 'Invalid token usage fields')
  const { input, output, cached, reasoning, delegates, requests, usd } = usage
  requireField(integer(input) && integer(output) && integer(input + output)
    && (cached === null || (integer(cached) && cached <= input))
    && (reasoning === null || (integer(reasoning) && reasoning <= output)), 'Invalid token counts')
  const counts = { input, output, cached, reasoning }
  if (parent) {
    requireField(integer(requests) && (usd === null || (Number.isFinite(usd) && usd >= 0))
      && (requests || (!input && !output && !usd)), 'Invalid delegated usage')
    for (const [key, n] of Object.entries(counts)) {
      requireField(n === null || parent[key] === null || n <= parent[key], 'Delegated usage exceeds total')
    }
    if (cached !== null && parent.cached !== null) {
      requireField(input - cached <= parent.input - parent.cached, 'Delegated uncached usage exceeds total')
    }
    return { requests, ...counts, usd }
  }
  if (Object.hasOwn(usage, 'delegates')) counts.delegates = checkedUsage(delegates, counts)
  return counts
}

function validate(row) {
  requireField(row && fields.every(k => Object.hasOwn(row, k)) &&
    Object.keys(row).every(k => fields.includes(k) || k === 'points' || k === 'usage'),
    'Expected only the public measurement fields')
  requireField(['Codex', 'JiGinn'].includes(row.harness),
    'Unknown harness')
  requireField(typeof row.model === 'string' && publicModel.test(row.model)
    && ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'].includes(row.effort), 'Unknown model or effort')
  requireField(row.version === 2 && typeof row.measurement === 'string' &&
    /^[a-f0-9]{64}$/.test(row.measurement), 'Expected a version 2 measurement')
  requireField(integer(row.seconds) && (row.usd === null || (Number.isFinite(row.usd) && row.usd >= 0)),
    'Invalid time or estimated cost')
  requireField(points(row.score), 'Invalid score')
  if (row.raw === null) {
    requireField(row.cap === null && row.score === 0 && !Object.hasOwn(row, 'points'), 'Invalid zero')
  } else {
    requireField(points(row.raw) && points(row.cap) && row.score === Math.min(row.raw, row.cap) &&
      Object.hasOwn(row, 'points'), 'Inconsistent points, cap or score')
  }
}

// Replace the entire reviewed snapshot. An excluded result must disappear even
// when the new export contains no other entry for that model.
export function snapshot(input) {
  requireField(Array.isArray(input), 'Expected an array of measurements')
  const seen = new Set()
  return input.map(row => {
    validate(row)
    const task = tasks.find(t => t.number === row.number && integer(row.number))
    requireField(task, 'Unknown specification')
    const key = JSON.stringify([row.number, row.harness, row.model, row.effort])
    requireField(!seen.has(key) && !seen.has(row.measurement), 'Duplicate measurement or configuration')
    seen.add(key)
    seen.add(row.measurement)
    const next = Object.fromEntries(fields.map(field => [field, row[field]]))
    if (row.raw !== null) next.points = checkedPoints(task, row)
    if (Object.hasOwn(row, 'usage')) {
      next.usage = checkedUsage(row.usage)
      const delegated = next.usage.delegates?.usd
      requireField(delegated == null || row.usd === null || delegated <= row.usd, 'Delegated cost exceeds total')
    }
    return next
  }).sort((a, b) => a.number - b.number || b.harness.localeCompare(a.harness) ||
    a.model.localeCompare(b.model) || b.effort.localeCompare(a.effort))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const rows = snapshot(JSON.parse(readFileSync(process.argv[2], 'utf8')))
    const lines = rows.map(row => JSON.stringify(row))
    writeFileSync(new URL('./src/results.json', import.meta.url), '[\n  ' + lines.join(',\n  ') + '\n]\n')
    console.log('Verify findings and screenshots before release.', rows.length, 'measurements')
  } catch (error) {
    console.error(error.constructor === Error && !error.code ? error.message : 'Cannot import public results')
    process.exitCode = 1
  }
}
