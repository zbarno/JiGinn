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

function scoreCell(result, name, id) {
  const cell = element('td')
  const score = element('button')
  score.append(element('span', result.score))
  score.className = 'score'
  score.style.setProperty('--score', result.score / 5 + '%')
  score.setAttribute('aria-label', name + ', ' + result.score + ' out of 500')
  const tip = element('div')
  tip.id = 'score-reason-' + id
  tip.setAttribute('role', 'tooltip')
  tip.hidden = true
  tip.append(element('strong', name + ' · ' + result.score + '/500'), result.reason)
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
    row.append(label, scoreCell(result, name, index + '-' + result.profile),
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
    document.querySelector('#spec-why').textContent = task.why
    document.querySelector('#spec-checks').replaceChildren(...task.checks.map(text => element('li', text)))
    document.querySelector('#spec-stack').replaceChildren(...task.stack.map(text => element('li', text)))
  })
  return button
}

function scoreNotes() {
  let active, pinned
  const header = document.querySelector('.site-header')
  function close() {
    if (active) active.nextElementSibling.hidden = true
    active = pinned = null
  }
  function position(event) {
    if (!active) return
    const tip = active.nextElementSibling
    const rect = active.getBoundingClientRect()
    const inset = header.getBoundingClientRect().bottom
    if (event && (rect.bottom <= inset || rect.top >= innerHeight)) return close()
    const width = tip.offsetWidth
    const height = tip.offsetHeight
    // Keep the next score reachable while a pointer explores the table.
    const beside = rect.left >= width + 8
    const left = beside ? rect.left - width : rect.left + (rect.width - width) / 2
    const above = rect.bottom + height > innerHeight - 8
    const top = beside ? rect.top + (rect.height - height) / 2 : above ? rect.top - height : rect.bottom
    tip.style.left = Math.max(8, Math.min(left, innerWidth - width - 8)) + 'px'
    tip.style.top = Math.max(inset + 4, Math.min(top, innerHeight - height - 8)) + 'px'
  }
  function show(button) {
    if (active === button) return
    close()
    active = button
    button.nextElementSibling.hidden = false
    position()
  }
  function connect(button) {
    button.addEventListener('focus', () => {
      // A smooth keyboard scroll can otherwise dismiss the tip before it arrives.
      if (button.matches(':focus-visible')) {
        button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
      show(button)
    })
    button.nextElementSibling.addEventListener('click', close)
    button.addEventListener('blur', () => { if (active === button) close() })
    button.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show(button)
    })
    button.parentElement.addEventListener('pointerleave', e => {
      if (active === button && !pinned && e.pointerType === 'mouse') close()
    })
    button.addEventListener('click', () => {
      if (pinned === button) return close()
      show(button)
      pinned = button
    })
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close() })
  document.addEventListener('pointerdown', e => {
    if (!active?.parentElement.contains(e.target)) close()
  })
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position, { passive: true })
  document.querySelectorAll('.runs .score').forEach(connect)
}

export function initBenchmarks() {
  const models = new Set(development.flatMap(task => task.results.map(r => configuration(profiles[r.profile]))))
  document.querySelector('#study-model').textContent = models.size === 1
    ? [...models][0] + ' reasoning effort · Scores out of 500' : 'Scores out of 500'
  document.querySelector('#study-scope').textContent = scoreSummary()
  const table = document.querySelector('.runs')
  table.append(...development.map((task, i) => specGroup(task, i, models.size > 1)))
  scoreNotes()
}
