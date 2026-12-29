import { fillReview, scorePreview } from './reviews.js'
import { development, profiles } from './publication.js'

export function elapsed(seconds) {
  if (seconds === null) return '—'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const pad = n => String(n).padStart(2, '0')
  return hours + ':' + pad(minutes) + ':' + pad(seconds % 60)
}

function configuration(profile) {
  return profile.model + ' · ' + profile.effort
}

export function scoreSummary() {
  const results = development.flatMap(task => task.results)
  const final = results.filter(row => row.profile === 'codex' && row.status === 'final')
  const mean = final.reduce((sum, row) => sum + row.score, 0) / final.length
  const coverage = results.some(row => profiles[row.profile].harness === 'JiGinn')
    ? '' : ' JiGinn has no published scores for these specs yet.'
  return 'Codex averages ' + mean.toFixed(1) + ' / 500 across ' + final.length + ' final grades.' + coverage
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
  const { worked, missed, screens } = result.review
  const heading = element('header')
  heading.append(element('span', name), element('b', result.score + ' / 500'))
  tip.append(heading, element('strong', 'What worked'), element('p', worked),
    element('strong', 'What fell short'), element('p', missed),
    element('small', screens ? 'Select for points and screenshots' : 'Select for the score breakdown'))
  score.setAttribute('aria-describedby', tip.id)
  cell.append(score, tip)
  return cell
}

function specGroup(task, index, showModel) {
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
    row.dataset.status = result.status
    if (group.rows.length === 1) row.append(spec)
    const label = element('th')
    label.className = 'harness'
    label.scope = 'row'
    label.append(element('strong', profile.harness))
    if (showModel) label.append(element('small', configuration(profile)))
    if (result.status !== 'final') {
      const badge = element('small', result.status[0].toUpperCase() + result.status.slice(1))
      badge.className = 'grade'
      label.append(badge)
    }
    const name = [task.name, profile.harness, showModel && configuration(profile)].filter(Boolean).join(' · ')
    row.append(label, scoreCell(result, name, index + '-' + result.profile, task),
      element('td', elapsed(result.seconds)),
      element('td', result.usd === null ? '—' : '$' + result.usd.toFixed(4)))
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
  const models = new Set(development.flatMap(task => task.results.map(r => configuration(profiles[r.profile]))))
  document.querySelector('#study-model').textContent = models.size === 1
    ? [...models][0] + ' reasoning effort · Scores out of 500' : 'Scores out of 500'
  document.querySelector('#study-scope').textContent = scoreSummary()
  const table = document.querySelector('.runs')
  table.append(...development.map((task, i) => specGroup(task, i, models.size > 1)))
  scorePreview()
}
