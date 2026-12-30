// Manual release tool. Keep the input outside the checkout. Never copy text
// from a run or a grader into the public site, including diagnostic errors.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { curated } from './src/publication.js'
import { codexReviews } from './src/codex-reviews.js'
import { matchesCurated, profileKey } from './src/results.js'
import existing from './src/results.json' with { type: 'json' }

const fields = ['number', 'harness', 'model', 'effort', 'configuration', 'status', 'score', 'seconds',
  'usd', 'source', 'autonomous', 'applied', 'ready', 'raw', 'cap', 'full_credit', 'categories']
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
  const groups = codexReviews[task.name].points
  requireField(arrayOfSize(row.points, groups.length), 'Expected one pair per published score group')
  const pairs = groups.map(([, , total], i) => {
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
  requireField(['Codex', 'JiGinn'].includes(row.harness) && row.configuration === 'matched',
    'Import only matched profiles for the published comparison')
  requireField(typeof row.model === 'string' && publicModel.test(row.model)
    && ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'].includes(row.effort), 'Unknown model or effort')
  requireField(['final', 'provisional'].includes(row.status) && points(row.score)
    && integer(row.seconds), 'Invalid grade or duration')
  requireField(row.usd === null || (Number.isFinite(row.usd) && row.usd >= 0),
    'Expected a nonnegative USD estimate or null for an unknown cost')
  requireField([row.autonomous, row.applied, row.ready].every(v => v === null || typeof v === 'boolean'),
    'Invalid completion or readiness')
  if (row.source === 'none') {
    requireField(!Object.hasOwn(row, 'points') && row.score === 0 && row.raw === null && row.cap === null &&
      row.categories === 0 && row.full_credit === 0 && row.status === 'final' && !row.applied && !row.ready,
      'Invalid no-product result')
    return
  }
  requireField(['submitted', 'historical_staging', 'isolated', 'applied'].includes(row.source)
    && (row.source !== 'applied' || row.applied === true)
    && (!['isolated', 'historical_staging'].includes(row.source) || row.applied === false), 'Invalid work assessed')
  requireField(points(row.raw) && points(row.cap) && row.score === Math.min(row.raw, row.cap)
    && integer(row.categories) && row.categories > 0 && integer(row.full_credit)
    && row.full_credit <= row.categories && (row.full_credit === row.categories) === (row.raw === 500),
    'Inconsistent points, cap or category counts')
}

function checkedRows(input) {
  requireField(Array.isArray(input), 'Expected an array of public results')
  const rows = new Map()
  for (const row of input) {
    validate(row)
    const task = curated.find(item => item.number === row.number && integer(row.number))
    requireField(task, 'Unknown or restricted specification')
    const key = row.number + ':' + profileKey(row)
    requireField(!rows.has(key), 'Duplicate specification and profile')
    const publicRow = Object.fromEntries(fields.map(field => [field, row[field]]))
    if (Object.hasOwn(row, 'points')) publicRow.points = checkedPoints(task, row)
    if (Object.hasOwn(row, 'usage')) {
      publicRow.usage = checkedUsage(row.usage)
      const delegated = publicRow.usage.delegates?.usd
      requireField(delegated == null || row.usd === null || delegated <= row.usd, 'Delegated cost exceeds total')
    }
    rows.set(key, publicRow)
  }
  return rows
}

export function mergeResults(before, input) {
  const merged = checkedRows(before)
  for (const [key, row] of checkedRows(input)) {
    const task = curated.find(item => item.number === row.number)
    // A legacy export cannot remove counters from an otherwise identical record.
    const previous = merged.get(key)
    if (previous?.usage && !row.usage && JSON.stringify({ ...previous, usage: undefined }) === JSON.stringify(row)) continue
    if (matchesCurated(task, row)) merged.delete(key)
    else merged.set(key, row)
  }
  return [...merged.values()].sort((a, b) => a.number - b.number || profileKey(a).localeCompare(profileKey(b)))
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const input = JSON.parse(readFileSync(process.argv[2], 'utf8'))
    const rows = mergeResults(existing, input)
    const json = rows.length ? '[\n  ' + rows.map(r => JSON.stringify(r)).join(',\n  ') + '\n]\n' : '[]\n'
    writeFileSync(new URL('./src/results.json', import.meta.url), json)
    console.log('Review src/results.json before release. Current additional or updated profiles', rows.length)
  } catch (error) {
    console.error(error.constructor === Error && !error.code ? error.message : 'Cannot import public results')
    process.exitCode = 1
  }
}
