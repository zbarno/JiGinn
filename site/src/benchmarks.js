import { animateChange } from './motion.js'
import { development, synthetic } from './publication.js'

export function elapsed(seconds) {
  if (seconds === null) return '—'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const pad = n => String(n).padStart(2, '0')
  return hours + ':' + pad(minutes) + ':' + pad(seconds % 60)
}

export function resultsFor(study) {
  if (study === 'baseline') {
    const final = development.filter(task => task.codex.status === 'final')
    const mean = final.reduce((sum, task) => sum + task.codex.score, 0) / final.length
    const unrun = development.filter(task => !task.jiginn.length).length
    return {
      title: 'Codex baseline · ' + development.length + ' tasks',
      scope: 'Mean ' + mean.toFixed(1) + ' / 500 across ' + final.length + ' final scores.',
      note: 'JiGinn ran OpsBoard and has yet to run the other ' + unrun + ' tasks.',
      label: 'Task',
      rows: development.map(({ name, codex }) => ({ name, harness: 'Codex', ...codex })),
    }
  }
  if (study === 'synthetic') {
    const rows = []
    const others = []
    for (const { start, name, jiginn, codex, status } of synthetic) {
      const trial = { name: '#' + start + ' ' + name, status, includeHarness: Boolean(codex) }
      const result = { ...trial, harness: 'JiGinn', ...jiginn }
      if (codex) rows.push(result, { ...trial, harness: 'Codex', ...codex })
      else others.push(result)
    }
    const delivered = synthetic.filter(run => run.status !== 'failed').length
    return {
      title: 'Synthetic trials',
      scope: synthetic.length + ' JiGinn runs · ' + delivered + ' deliveries · 4 met all acceptance criteria',
      note: 'Only the four accepted JiGinn deliveries were paired with Codex. The provisional pair used different temporary storage.',
      label: 'Trial',
      rows, others,
    }
  }
  const { jiginn, codex } = development.find(task => task.name === 'OpsBoard')
  const delivered = jiginn.filter(run => run.status !== 'failed').length
  return {
    title: 'OpsBoard deliveries',
    scope: 'JiGinn ' + delivered + ' of ' + jiginn.length + '  ·  Codex 1 of 1',
    note: 'A zero means the run failed before scoring.',
    label: 'Run',
    rows: [
      { name: 'Codex', harness: 'Codex', ...codex },
      ...jiginn.toSorted((a, b) => b.attempt - a.attempt)
        .map(run => ({ name: 'JiGinn #' + run.attempt, harness: 'JiGinn', ...run })),
    ],
  }
}

function element(tag, text) {
  const el = document.createElement(tag)
  if (text !== undefined) el.textContent = text
  return el
}

function resultRow(run, index) {
  const row = element('tr')
  row.dataset.status = run.status
  row.dataset.harness = run.harness
  const label = element('th')
  label.scope = 'row'
  const status = run.status[0].toUpperCase() + run.status.slice(1)
  const name = run.attempt || run.name === run.harness ? run.name : run.name + ' · ' + run.harness
  const prefix = run.includeHarness ? run.harness + ' · ' : ''
  const project = element('strong')
  for (const word of run.name.split(/(?<=[a-z])(?=[A-Z])/)) {
    if (project.firstChild) project.append(element('wbr'))
    project.append(word)
  }
  label.append(project, element('small', prefix + status))

  const cell = element('td')
  const score = element('button', run.score)
  score.className = 'score'
  score.style.setProperty('--score', run.score / 5 + '%')
  score.setAttribute('aria-label', name + ', ' + run.score + ' out of 500')
  const tip = element('div')
  tip.id = 'score-reason-' + index
  tip.setAttribute('role', 'tooltip')
  tip.hidden = true
  tip.append(element('strong', name + ' · ' + run.score + '/500'), run.reason)
  score.setAttribute('aria-describedby', tip.id)
  cell.append(score, tip)

  const { seconds, usd } = run.recorded ?? run
  const time = element('td', elapsed(seconds))
  const cost = element('td', usd === null ? '—' : '$' + usd.toFixed(4))
  if (run.recorded) {
    for (const cell of [time, cost]) {
      cell.setAttribute('aria-label', 'Partial measurement ' + cell.textContent)
      cell.append(element('sup', '*'))
    }
  }
  row.append(label, cell, time, cost)
  return row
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
  const buttons = document.querySelectorAll('[data-study]')
  const results = document.querySelector('#results')
  const notes = scoreNotes()
  const others = document.querySelector('#other-trials')
  const toggle = document.querySelector('#other-toggle')
  const timeScope = document.querySelector('#time-scope')
  const developmentTime = timeScope.textContent
  function expand(open) {
    others.hidden = !open
    document.querySelector('#other-note').hidden = !open
    toggle.setAttribute('aria-expanded', open)
    const label = (open ? 'Hide ' : 'Show ') + others.rows.length + ' unpaired JiGinn runs'
    toggle.querySelector('span').textContent = label
  }
  toggle.addEventListener('click', () => expand(others.hidden))
  function show(study) {
    notes.close()
    const { title, scope, note, label, rows, others: unpaired = [] } = resultsFor(study)
    for (const button of buttons) {
      button.setAttribute('aria-pressed', button.dataset.study === study)
    }
    document.querySelector('#study-title').textContent = title
    document.querySelector('#study-scope').textContent = scope
    document.querySelector('#score-help').textContent = note + ' Hover, focus or tap a score to see why.'
    document.querySelector('#run-label').textContent = label
    timeScope.textContent = study === 'synthetic'
      ? 'Time (h:mm:ss) measures recorded execution across successive builds.'
      : developmentTime
    results.replaceChildren(...rows.map(resultRow))
    others.replaceChildren(...unpaired.map((row, i) => resultRow(row, i + rows.length)))
    document.querySelector('#other-controls').hidden = !unpaired.length
    expand(false)
    document.querySelectorAll('.runs .score').forEach(notes.connect)
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      show(button.dataset.study)
      animateChange(button.closest('.comparison'))
    })
  }
  show('attempts')
}
