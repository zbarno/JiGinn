import { initBenchmarks } from './benchmarks.js'
import { release, report } from './publication.js'
import { initTour } from './tour.js'
import { initConnections, initDistribution } from './providers.js'

function initNavigation() {
  const menu = document.querySelector('.menu-button')
  const nav = document.querySelector('#navigation')
  const links = [...nav.querySelectorAll('a[href^="#"]')]
  const sections = links.map(link => document.querySelector(link.hash))
  function setMenu(open) {
    nav.toggleAttribute('data-visible', open)
    menu.setAttribute('aria-expanded', open)
    if (open) links[0].focus()
  }
  menu.addEventListener('click', () => setMenu(!nav.hasAttribute('data-visible')))
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false)
  })
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.site-header')) setMenu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.hasAttribute('data-visible')) {
      setMenu(false)
      menu.focus()
    }
  })

  function indicateSection() {
    const active = sections.findIndex(section => {
      const { top, bottom } = section.getBoundingClientRect()
      return top <= 120 && bottom > 120
    })
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', indicateSection, { passive: true })
  indicateSection()
}

function initDialogs() {
  const video = document.querySelector('video')
  for (const trigger of document.querySelectorAll('[data-open]')) {
    const dialog = document.getElementById(trigger.dataset.open)
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', () => {
      dialog.showModal()
      if (dialog.id === 'demo') {
        if (!video.poster) video.poster = video.dataset.poster
        video.currentTime = 0
        video.play().catch(() => { /* Native controls remain available. */ })
      }
    })
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) return dialog.close()
      if (event.target !== dialog) return
      const { left, top, right, bottom } = dialog.getBoundingClientRect()
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
        dialog.close()
      }
    })
  }
  document.querySelector('#demo').addEventListener('close', () => video.pause())
}

// The illustration stays still. Brief trails of light follow a pointer or tap.
function initStardust() {
  const scene = document.querySelector('.scene')
  const dust = scene.querySelector('.stardust')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const colors = ['#6ef6ff', '#ffc169', '#e9a9ff', '#fee6b9']
  let last = 0
  function sparkle(event, burst) {
    if (reduced.matches || dust.childElementCount > 50) return
    const { left, top } = scene.getBoundingClientRect()
    const star = document.createElement('i')
    star.style.color = colors[Math.floor(Math.random() * colors.length)]
    star.style.left = event.clientX - left + 'px'
    star.style.top = event.clientY - top + 'px'
    dust.append(star)
    const dx = (Math.random() - .5) * (burst ? 280 : 32)
    const dy = Math.random() * (burst ? 210 : 55) + 15
    star.animate([
      { opacity: .9, transform: 'scale(' + (Math.random() + .3) + ')' },
      { opacity: 0, transform: 'translate(' + dx + 'px, -' + dy + 'px) scale(.1)' },
    ], { duration: 550 + Math.random() * 800, easing: 'ease-out' }).onfinish = () => star.remove()
  }
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.timeStamp - last < 50) return
    last = event.timeStamp
    sparkle(event, false)
  })
  scene.addEventListener('click', event => {
    for (let i = 0; i < 15; i++) sparkle(event, true)
  })
}

initNavigation()
initDialogs()
initStardust()
initDistribution(release)
initConnections()
initBenchmarks(report)
initTour()
