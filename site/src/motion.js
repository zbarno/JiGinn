import { createSky } from './sky.js'
import { initParticles } from './particles.js'

const enabled = () => document.documentElement.hasAttribute('data-effects')
const preference = 'jiginn-pause-effects'

function animateVisibleScenes() {
  const canvases = new Map()
  const active = new Set()
  let resumeAt = 0
  let handle = 0
  let elapsed = 0
  let previous = 0

  function frame(now) {
    handle = requestAnimationFrame(frame)
    // Keep the last painted sky during scrolling. Give pointer effects and
    // navigation priority over the slowly moving background.
    if (now < resumeAt || (previous && now - previous < 32)) return
    // Use time, not frame count. Discard time spent outside the viewport.
    const delta = previous ? Math.min(.066, (now - previous) / 1000) : 0
    previous = now
    elapsed += delta
    for (const canvas of active) {
      if (!canvases.has(canvas)) canvases.set(canvas, createSky(canvas))
      canvases.get(canvas)(elapsed, delta)
    }
  }

  function schedule() {
    const blocked = document.hidden || Boolean(document.querySelector('dialog[open]'))
    document.documentElement.toggleAttribute('data-suspended', blocked)
    if (!enabled() || blocked || !active.size) {
      cancelAnimationFrame(handle)
      previous = handle = 0
    } else if (!handle) {
      handle = requestAnimationFrame(frame)
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (target.matches('section')) target.toggleAttribute('data-onscreen', isIntersecting)
      else if (isIntersecting) active.add(target)
      else active.delete(target)
    }
    schedule()
  })
  document.querySelectorAll('main > section, .sky').forEach(element => observer.observe(element))
  window.addEventListener('scroll', () => { resumeAt = performance.now() + 90 }, { passive: true })
  document.addEventListener('visibilitychange', schedule)
  const dialogObserver = new MutationObserver(schedule)
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogObserver.observe(dialog, { attributeFilter: ['open'] })
  }
  return schedule
}

function motionControl(schedule, stopParticles) {
  const control = document.querySelector('.motion-toggle')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = false
  try { paused = localStorage.getItem(preference) === 'yes' } catch { /* Storage is optional. */ }

  function update() {
    const play = !paused && !reduced.matches
    document.documentElement.toggleAttribute('data-effects', play)
    if (!play) {
      stopParticles()
      document.querySelectorAll('.arrive, .changing').forEach(el => el.classList.remove('arrive', 'changing'))
    }
    control.hidden = reduced.matches
    control.title = play ? 'Pause effects' : 'Resume effects'
    control.setAttribute('aria-label', control.title)
    schedule()
  }
  control.addEventListener('click', () => {
    paused = !paused
    try { localStorage.setItem(preference, paused ? 'yes' : 'no') } catch { /* Session only. */ }
    update()
  })
  reduced.addEventListener('change', update)
  update()
}

function revealSections() {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (enabled()) target.classList.add('arrive')
    }
  }, { threshold: .08 })
  const elements = [
    '.logos', '.section .center', '.architecture article',
    '.comparison', '.terminal-frame', '.faq .wrap', '.closing h2',
  ]
  // Never fade out content that was already visible at first paint.
  document.querySelectorAll(elements.join(',')).forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) observer.observe(element)
  })
}

function highlightCards() {
  for (const card of document.querySelectorAll('.architecture article')) {
    card.addEventListener('pointermove', event => {
      if (!enabled() || event.pointerType !== 'mouse') return
      const rect = card.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      card.style.setProperty('--light-x', x * 100 + '%')
      card.style.setProperty('--light-y', y * 100 + '%')
      card.style.setProperty('--tilt-x', (y - .5) * -8 + 'deg')
      card.style.setProperty('--tilt-y', (x - .5) * 9 + 'deg')
    })
  }
}

export function initMotion() {
  motionControl(animateVisibleScenes(), initParticles())
  revealSections()
  highlightCards()
  document.addEventListener('animationend', ({ target, animationName }) => {
    if (animationName === 'arrive') target.classList.remove('arrive')
    if (animationName === 'enter-copy') target.closest('.comparison')?.classList.remove('changing')
    if (animationName === 'scan') target.closest('.tour')?.classList.remove('changing')
  })
}

export function animateChange(panel) {
  if (!enabled()) return
  // Restart even when the visitor steps again before the transition finishes.
  if (panel.classList.contains('changing')) {
    panel.classList.remove('changing')
    void panel.offsetWidth
  }
  panel.classList.add('changing')
}
