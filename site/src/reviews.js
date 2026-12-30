import { showUsage } from './usage.js'
import { profiles } from './publication.js'

export const unknownCost = 'The estimated cost of the full run is unknown.'

function showCopy(selector, text) {
  const block = document.querySelector(selector)
  block.hidden = !text
  block.textContent = text || ''
}

function pointRow(label, value, total) {
  const row = document.createElement('div')
  const name = document.createElement('dt')
  const points = document.createElement('dd')
  name.textContent = label
  if (value === null) {
    points.textContent = total + ' unassessed'
  } else {
    const meter = document.createElement('span')
    meter.style.setProperty('--fraction', value / total * 100 + '%')
    points.append(meter, value + ' / ' + total)
  }
  row.append(name, points)
  return row
}

export function rawScore({ points = [], raw }) {
  return raw ?? points.reduce((sum, [, value]) => sum + (value ?? 0), 0)
}

function showPoints(review) {
  const { points = [], raw, cap, note } = review
  const list = document.querySelector('#score-points')
  const hasMarks = points.length || raw != null
  document.querySelector('#score-breakdown').hidden = !hasMarks
  showCopy('#score-note', [note, review.screenNote].filter(Boolean).join(' '))
  if (!hasMarks) return list.replaceChildren()
  const rows = points.map(([label, value, total]) => pointRow(label, value, total))
  const total = rawScore(review)
  const partial = points.some(([, value]) => value === null)
  const summary = pointRow(partial ? 'Observed points' : 'Raw score', total, 500)
  summary.className = 'subtotal'
  rows.push(summary)
  if (cap != null) rows.push(pointRow('Score cap', cap, 500))
  list.replaceChildren(...rows)
}

function gallery(name, screens, grade) {
  const section = document.querySelector('#score-gallery')
  section.hidden = !screens
  showCopy('#screen-context', screens?.context)
  for (const button of section.querySelectorAll('[data-view]')) {
    const view = button.dataset.view
    const caption = screens?.[view]
    button.closest('figure').hidden = !caption
    // Discard the previous pixels even if the next request is still loading.
    const image = new Image()
    image.alt = caption || ''
    button.querySelector('img').replaceWith(image)
    if (!caption) {
      button.removeAttribute('aria-label')
      button.removeAttribute('aria-description')
      delete button.dataset.zoomTitle
      continue
    }
    button.dataset.zoomTitle = [name, view, grade].join(' · ')
    button.setAttribute('aria-label', 'Enlarge ' + view + ' screenshot of ' + name)
    button.setAttribute('aria-description', caption)
    image.src = '/benchmarks/' + screens.base + '-' + view + '.png?v=' + screens.sha256[view]
  }
}

export function fillReview(task, result) {
  const { review, score, status } = result
  const { harness, model, effort } = profiles[result.profile]
  showCopy('#score-profile', [harness, model, effort, status].join(' · '))
  const title = document.querySelector('#score-title')
  const mark = document.createElement('span')
  mark.textContent = score + ' / 500'
  title.replaceChildren(task.name, mark)
  const yesNo = value => value === null ? 'Not recorded' : value ? 'Yes' : 'No'
  showCopy('#score-source', result.source)
  showCopy('#score-completion', yesNo(result.autonomous))
  showCopy('#score-applied', yesNo(result.applied))
  showCopy('#score-readiness', result.ready === null ? 'No internal assessment' : result.ready ? 'Confirmed' : 'Not established')
  showCopy('#score-cost', result.usd === null ? unknownCost : '')
  document.querySelector('#worked-title').hidden = !review.worked
  document.querySelector('#missed-title').hidden = !review.missed
  showCopy('#score-worked', review.worked)
  showCopy('#score-missed', review.missed)
  showPoints(review)
  showUsage(result)
  const grade = score + '/500' + (status === 'final' ? '' : ' · ' + status)
  gallery([task.name, harness, model, effort].join(' · '), review.screens, grade)
}

export function scorePreview() {
  let active, opened
  const header = document.querySelector('.site-header')
  function close() {
    if (active) active.nextElementSibling.hidden = true
    active = null
  }
  function position(event) {
    if (!active) return
    const tip = active.nextElementSibling
    const rect = active.getBoundingClientRect()
    const inset = header.getBoundingClientRect().bottom
    if (event && (rect.bottom <= inset || rect.top >= innerHeight)) return close()
    const width = tip.offsetWidth
    // In landscape, leave the score itself clear so it can still open the review.
    const beside = rect.left >= width + 8
    const below = innerHeight - rect.bottom - 8
    const above = rect.top - inset - 6 > below
    const room = above ? rect.top - inset - 6 : below
    tip.style.maxHeight = beside ? '' : Math.floor(room) + 'px'
    const height = tip.offsetHeight
    const left = beside ? rect.left - width : rect.left + (rect.width - width) / 2
    const top = beside ? rect.top + (rect.height - height) / 2 : above ? rect.top - height : rect.bottom
    tip.style.left = Math.max(8, Math.min(left, innerWidth - width - 8)) + 'px'
    tip.style.top = Math.max(inset + 4, Math.min(top, innerHeight - height - 8)) + 'px'
  }
  function show(button) {
    if (active === button || opened === button) return
    close()
    active = button
    button.nextElementSibling.hidden = false
    position()
  }
  function connect(button) {
    button.addEventListener('focus', () => {
      if (!button.matches(':focus-visible')) return
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      show(button)
    })
    button.addEventListener('blur', () => { if (active === button) close() })
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(button)
    })
    button.parentElement.addEventListener('pointerleave', event => {
      if (active === button && event.pointerType === 'mouse') close()
    })
    button.addEventListener('click', () => {
      opened = button
      close()
    })
  }
  // Restoring focus as the modal closes must not reopen the hover card.
  document.querySelector('#score-detail').addEventListener('close', () => { opened = null })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close() })
  document.addEventListener('pointerdown', e => {
    if (!active?.parentElement.contains(e.target)) close()
  })
  window.addEventListener('resize', position)
  window.addEventListener('scroll', position, { passive: true })
  document.querySelectorAll('.runs .score').forEach(connect)
}
