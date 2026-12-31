import tasks from './specifications.json' with { type: 'json' }
import rows from './results.json' with { type: 'json' }
import findings from './findings.json' with { type: 'json' }

export const release = null

const reviews = new Map(findings.map(item => [item.measurement, item]))
export const profiles = {}

export function profileKey({ harness, model, effort }) {
  return [harness, model, effort].join('_')
}

function result(task, row) {
  const { score, seconds, usd, usage, cap, raw, model, harness, effort } = row
  const profile = profileKey(row)
  profiles[profile] ??= {
    harness,
    model: model.replace(/^gpt-/, 'GPT-').replace(/-luna$/, ' Luna').replace(/-sol$/, ' Sol'),
    effort: effort[0].toUpperCase() + effort.slice(1),
  }
  const { worked, missed, note, screens, screenNote } = reviews.get(row.measurement) ?? {}
  const points = row.points?.map(([earned, max], i) => [task.groups[i][0], earned, max])
  return { profile, score, seconds, usd, usage,
    review: { raw, cap: cap < 500 ? cap : undefined, points, worked, missed, note, screens, screenNote } }
}

export const development = tasks.map(task => ({
  ...task, results: rows.filter(r => r.number === task.number).map(r => result(task, r)),
})).filter(t => t.results.length)
