import { initMotion } from './motion.js'
import { initBenchmarks } from './benchmarks.js'
import { release } from './publication.js'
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

  let indicated
  function indicateSection() {
    const active = sections.findIndex(section => {
      const { top, bottom } = section.getBoundingClientRect()
      return top <= 120 && bottom > 120
    })
    if (indicated === links[active]) return
    indicated?.removeAttribute('aria-current')
    indicated = links[active]
    indicated?.setAttribute('aria-current', 'location')
  }
  window.addEventListener('scroll', indicateSection, { passive: true })
  indicateSection()
}

function initDialogs(prepareZoom) {
  const video = document.querySelector('video')
  for (const trigger of document.querySelectorAll('[data-open]')) {
    const dialog = document.getElementById(trigger.dataset.open)
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', () => {
      if (dialog.id === 'zoom') prepareZoom(trigger)
      dialog.showModal()
      dialog.querySelector('.reading')?.scrollTo(0, 0)
      if (dialog.id === 'zoom') dialog.querySelector('.zoom-scroll').scrollTo(0, 0)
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

initNavigation()
const prepareZoom = initTour()
initBenchmarks()
initDialogs(prepareZoom)
initMotion()
initDistribution(release)
initConnections()
