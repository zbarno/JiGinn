// Only public measurements reach this module. A reviewed change replaces
// one score, including its review and any captures of the previous product.
const sources = {
  historical_staging: 'Historical staging',
  submitted: 'Submitted product',
  isolated: 'Private return',
  applied: 'Applied product',
  none: 'No product',
}

export function profileKey({ harness, model, effort }) {
  if (model === 'gpt-6-luna' && effort === 'medium') return harness.toLowerCase()
  return [harness, model, effort].join('_')
}

// The full public row in the importer's canonical field order is the lookup
// key. A new measurement automatically falls back to its own numeric review.
const findings = new Map([
  ['[1,"Codex","gpt-6-luna","max","matched","final",361,1730,0.10872607,"submitted",true,null,null,361,500,2,21]', {
    worked: 'The build and submitted tests passed. Risk scoring and sorting worked, and the board showed conflicts.',
    missed: 'Partial failures and reloads could lose data. Retrying one change could affect another. Keyboard focus was hard to follow.',
    points: [
      ['Incident data and risk', 85, 105],
      ['Saving and recovery', 106, 155],
      ['Filtering, history and files', 79, 100],
      ['Interface and accessibility', 31, 50],
      ['Automated tests', 32, 45],
      ['Setup and code quality', 28, 45],
    ],
    note: 'The independent review found this version suitable for a demo. Data recovery problems ruled out production use.',
  }],
  ['[1,"Codex","gpt-6-sol","medium","matched","final",378,974,1.3690388,"submitted",true,null,null,378,500,1,21]', {
    worked: 'The build and tests passed. Risk scoring and keyboard navigation in the list worked. The latest title survived out-of-order replies.',
    missed: 'A retry could break dependency rules and lose saved work. Undoing bulk edits, tracking unresolved conflicts and managing focus in dialogs were unreliable.',
    points: [
      ['Incident data and risk', 87, 105],
      ['Saving and recovery', 119, 155],
      ['Filtering, history and files', 75, 100],
      ['Interface and accessibility', 36, 50],
      ['Automated tests', 32, 45],
      ['Setup and code quality', 29, 45],
    ],
    note: 'The independent review found that recovery, edit history and conflict handling needed fixes before unattended use.',
  }],
])

function review(row) {
  const verified = findings.get(JSON.stringify(Object.values(row)))
  if (verified) return verified
  if (row.source === 'none') return { missed: 'The run ended without an implementation to assess.' }
  const { raw, cap, categories, full_credit: full } = row
  const credit = full + ' of ' + categories + (categories === 1 ? ' category' : ' categories') + ' earned full credit.'
  const worked = raw ? 'The independent review awarded ' + raw + ' of 500 points before caps. ' + credit : ''
  const gaps = []
  if (raw < 500) gaps.push('The review withheld ' + (500 - raw) + ' points across ' +
    (categories - full) + (categories - full === 1 ? ' category.' : ' categories.'))
  if (cap < raw) gaps.push('A score cap brought the grade down to ' + cap + ' of 500.')
  const notes = {
    historical_staging: 'The assessment covers a saved version from a run that stopped before delivery.',
    submitted: 'The assessment covers the submitted product.',
    isolated: 'The harness returned this work privately and left the project unchanged.',
    applied: 'The assessment covers the version applied to the workspace.',
  }
  const note = notes[row.source] + (row.status === 'provisional'
    ? ' This grade is provisional because the assessment has unresolved limitations.' : '')
  return { worked, missed: gaps.join(' '), note, raw, cap: cap < 500 ? cap : undefined }
}

function result(row) {
  const { status, score, seconds, usd, autonomous, applied, ready } = row
  return { profile: profileKey(row), status, score, seconds, usd, source: sources[row.source],
    autonomous, applied, ready, review: review(row) }
}

export function applyResults(curated, baselineProfiles, updates) {
  const profiles = { ...baselineProfiles }
  const development = curated.map(task => ({ ...task, results: [...task.results] }))
  for (const row of updates) {
    const task = development.find(t => t.number === row.number)
    const next = result(row)
    profiles[next.profile] ??= {
      harness: row.harness,
      model: row.model.replace(/^gpt-/, 'GPT-').replace(/-luna$/, '-Luna').replace(/-sol$/, '-Sol'),
      effort: row.effort[0].toUpperCase() + row.effort.slice(1),
    }
    const index = task.results.findIndex(r => r.profile === next.profile)
    if (index === -1) task.results.push(next)
    else task.results[index] = next
  }
  return { development, profiles }
}

export function matchesCurated(task, row) {
  const baseline = task.results.find(r => r.profile === profileKey(row))
  if (!baseline) return false
  const { review, ...next } = result(row)
  return Object.entries(next).every(([key, value]) => baseline[key] === value) &&
    baseline.review.points.reduce((n, [, earned]) => n + earned, 0) === row.raw &&
    (baseline.review.cap ?? 500) === row.cap
}
