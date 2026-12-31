import { fillReview, rawScore, scorePreview, unknownCost } from './reviews.js'
import { costPerPoint, elapsed, tokenCell } from './usage.js'
import { development, profiles } from './publication.js'

export { elapsed }

function configuration(profile) {
  return profile.model + ' · ' + profile.effort
}

function measured(tasks) {
  return tasks.map(task => ({ ...task, results: task.results.filter(r => r.score != null) }))
    .filter(task => task.results.length)
}

export function scoreSummary(tasks = development) {
  const measuredTasks = measured(tasks)
  const counts = new Map()
  for (const row of measuredTasks.flatMap(task => task.results)) {
    const { harness } = profiles[row.profile]
    counts.set(harness, (counts.get(harness) || 0) + 1)
  }
  const totals = Array.from(counts, ([name, n]) => n + ' ' + name + (n === 1 ? ' score' : ' scores'))
  const n = measuredTasks.length
  return [n + (n === 1 ? ' specification' : ' specifications'), ...totals].join(' · ')
}

function hasMatch(task) {
  const candidates = task.results.map(row => profiles[row.profile])
  return candidates.some(a => a.harness === 'JiGinn' && candidates.some(b =>
    b.harness === 'Codex' && a.model === b.model && a.effort === b.effort))
}

function element(tag, text) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  return el
}

function scoreCell(result, name, id, task) {
  const cell = element('td')
  const score = element('button')
  score.append(element('span', result.score))
  score.className = 'score'
  score.dataset.open = 'score-detail'
  score.addEventListener('click', () => fillReview(task, result))
  score.style.setProperty('--score', result.score / 5 + '%')
  score.setAttribute('aria-label', name + ', ' + result.score + ' out of 500')
  const tip = element('div')
  tip.id = 'score-reason-' + id
  tip.setAttribute('role', 'tooltip')
  // A scrollable preview must not take focus from the score during Tab navigation.
  tip.tabIndex = -1
  tip.hidden = true
  const { worked, missed, screens, cap } = result.review
  const heading = element('header')
  heading.append(element('span', name), element('b', result.score + ' / 500'))
  tip.append(heading)
  const total = rawScore(result.review)
  if (cap != null && cap < total) tip.append(element('p', 'The cap reduced the score from ' + total + ' to ' + cap + '.'))
  if (worked) tip.append(element('strong', 'What worked'), element('p', worked))
  if (missed) tip.append(element('strong', 'What fell short'), element('p', missed))
  if (result.usd === null) tip.append(element('p', unknownCost))
  tip.append(element('small', screens ? 'Select for review and screenshots' : 'Select for full review'))
  score.setAttribute('aria-describedby', tip.id)
  cell.append(score, tip)
  return cell
}

function measurements(result) {
  const cells = []
  function stat(key, label, value) {
    const cell = element('td', value)
    cell.className = 'stat ' + key
    cell.dataset.label = label
    cells.push(cell)
    return cell
  }
  stat('time', 'Time', elapsed(result.seconds))
  stat('cost', 'Est. cost', result.usd === null ? 'Unknown' : '$' + result.usd.toFixed(4))
  stat('point', '¢/point', costPerPoint(result))
  for (const key of ['input', 'cached', 'output']) {
    const cell = stat('token ' + key, key[0].toUpperCase() + key.slice(1))
    tokenCell(cell, result.usage, key)
  }
  return cells
}

function specGroup(task, index) {
  const group = element('tbody')
  const spec = element('th')
  spec.scope = 'rowgroup'
  spec.rowSpan = task.results.length
  spec.className = 'spec'
  spec.append(specButton(task))

  for (const result of task.results) {
    const profile = profiles[result.profile]
    const row = group.insertRow()
    row.dataset.harness = profile.harness
    if (group.rows.length === 1) row.append(spec)
    const label = element('th')
    label.className = 'harness'
    label.scope = 'row'
    label.append(element('strong', profile.harness))
    const settings = element('small')
    settings.className = 'profile'
    settings.append(element('span', profile.model), element('span', ' · '), profile.effort)
    label.append(settings)
    const name = [task.name, profile.harness, configuration(profile)].join(' · ')
    row.append(label, scoreCell(result, name, index + '-' + result.profile, task),
      ...measurements(result))
  }
  return group
}

function specButton(task) {
  const button = element('button')
  button.type = 'button'
  button.dataset.open = 'spec-detail'
  button.append(element('strong', task.name), element('small', task.topic))
  button.addEventListener('click', () => {
    document.querySelector('#spec-topic').textContent = task.topic
    document.querySelector('#spec-title').textContent = task.name
    document.querySelector('#spec-problem').textContent = task.problem
    document.querySelector('#spec-why').textContent = task.why
    document.querySelector('#spec-checks').replaceChildren(...task.checks.map(text => element('li', text)))
    document.querySelector('#spec-stack').replaceChildren(...task.stack.map(text => element('li', text)))
  })
  return button
}

export function initBenchmarks() {
  const tasks = measured(development)
  const models = new Set(tasks.flatMap(task => task.results.map(r => configuration(profiles[r.profile]))))
  const matches = tasks.filter(hasMatch).length
  document.querySelector('#bench-match').textContent = models.size === 1 ? 'Same model.' : 'Same task.'
  document.querySelector('#study-model').textContent = matches
    ? 'Same model and reasoning effort on ' + matches + ' of ' + tasks.length + ' specifications · Scores out of 500'
    : 'Scores out of 500 · No matched comparisons yet'
  document.querySelector('#study-scope').textContent = scoreSummary()
  const table = document.querySelector('.runs')
  table.append(...tasks.map(specGroup))
  const buttons = document.querySelectorAll('.bench-switch button')
  for (const button of buttons) {
    button.addEventListener('click', () => {
      table.dataset.view = button.dataset.view
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button))
      document.querySelector('#view-hint').textContent = button.dataset.view === 'tokens'
        ? 'Cached tokens are part of input. Select a score for exact counts.'
        : 'Lower cost per point is better.'
    })
  }
  scorePreview()
}
