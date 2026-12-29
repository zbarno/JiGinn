import { development, profiles, synthetic, syntheticStarts } from './publication.js'
import { animateChange } from './motion.js'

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

export function resultsFor(study) {
  if (study === 'baseline') {
    const results = development.flatMap(task => task.results)
    const final = results.filter(row => row.profile === 'codex' && row.status === 'final')
    const mean = final.reduce((sum, row) => sum + row.score, 0) / final.length
    const coverage = results.some(row => profiles[row.profile].harness === 'JiGinn')
      ? '' : ' JiGinn has no published scores for these specs yet.'
    return {
      title: 'Development benchmarks',
      scope: 'Codex averages ' + mean.toFixed(1) + ' / 500 across ' + final.length + ' final grades.' + coverage,
      tasks: development,
      note: 'The average excludes provisional and restricted grades.',
      time: 'Time (h:mm:ss) includes verification and approval waits.',
    }
  }
  return {
    title: 'Head-to-head scores',
    scope: 'Of ' + syntheticStarts + ' synthetic trials, ' + synthetic.length +
      ' met JiGinn’s acceptance criteria. Codex ran those same projects.',
    tasks: synthetic,
    note: 'The provisional pair used different temporary storage.',
    time: 'Time (h:mm:ss) covers recorded execution across successive builds.',
  }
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
  spec.append(element('strong', task.name))
  if (task.language) spec.append(element('small', task.language))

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

function measurementList(study) {
  const { tasks } = resultsFor(study)
  const heading = study === 'baseline' ? 'Development specs' : 'Paired projects'
  const section = element('section')
  const list = element('dl')
  list.className = 'test-purposes'
  for (const task of tasks) {
    const title = element('dt', task.name)
    if (task.language) title.append(element('small', task.language))
    const details = element('dd')
    const checks = element('ul')
    checks.append(...task.checks.map(text => element('li', text)))
    details.append(checks)
    list.append(title, details)
  }
  section.append(element('h3', heading + ' (' + tasks.length + ')'), list)
  return section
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
  return { connect, close }
}

export function initBenchmarks() {
  const buttons = [...document.querySelectorAll('[data-study]')]
  const table = document.querySelector('.runs')
  const notes = scoreNotes()
  const lists = document.querySelector('#test-lists')
  const method = document.querySelector('#method .method-body')
  const sections = buttons.map(button => measurementList(button.dataset.study))
  lists.append(...sections)
  document.querySelector('[data-open=method]').addEventListener('click', () => { method.scrollTop = 0 })

  function show(study) {
    notes.close()
    const { title, scope, tasks, note, time } = resultsFor(study)
    const models = new Set(tasks.flatMap(task => task.results.map(r => configuration(profiles[r.profile]))))
    document.querySelector('#study-model').textContent = models.size === 1
      ? [...models][0] + ' reasoning effort · Scores out of 500' : 'Scores out of 500'
    for (const [i, button] of buttons.entries()) {
      const current = button.dataset.study === study
      button.setAttribute('aria-pressed', current)
      if (current) lists.prepend(sections[i])
    }
    document.querySelector('#study-title').textContent = title
    document.querySelector('#study-scope').textContent = scope
    document.querySelector('#time-scope').textContent = note + ' ' + time
    table.replaceChildren(table.tHead, ...tasks.map((task, i) => specGroup(task, i, models.size > 1)))
    table.querySelectorAll('.score').forEach(notes.connect)
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      show(button.dataset.study)
      animateChange(button.closest('.comparison'))
    })
  }
  show('synthetic')
}
