import { animateChange } from './motion.js'

const steps = [
  {
    name: 'Plan', image: 'plan',
    alt: 'The Plan tab lists a single file and the required content check. Approval is pending.',
    copy: 'Ask for a one-line file ending in exactly one newline. In the Plan tab, review the proposed file and check before approving the plan.',
  },
  {
    name: 'Review', image: 'review',
    alt: 'A generated Python script awaits review in the right pane.',
    copy: 'The first Python script goes to a separate review pass. In this test, the reviewer asks for a more explicit check of the file contents.',
  },
  {
    name: 'Run', image: 'execution',
    alt: 'The revised script is executing on attempt one, with output streaming to the activity pane.',
    copy: 'The revised script writes the file and checks its exact bytes in an isolated workspace. The command and its output stay with the run.',
  },
  {
    name: 'Repair', image: 'repair',
    alt: 'The activity pane shows a second attempt. Revision three is selected as the reviewed repair runs.',
    copy: 'A scripted review finding triggers a repair even after a passing check. JiGinn reviews the next revision before it runs again.',
  },
  {
    name: 'Deliver', image: 'completed',
    alt: 'The Deliver tab confirms that the reviewed changes were applied after two attempts.',
    copy: 'The reviewed file reaches the project folder. The run keeps the earlier attempts, the checks, and the final change together.',
  },
  {
    name: 'Analytics', image: 'analytics',
    alt: 'Analytics shows two executed drafts and one returned for changes. Bars show each role’s share of model time in the scripted run.',
    copy: 'Two of three drafts ran. Press M in Analytics to compare time, requests and output tokens by role. Jig decisions appear separately when recorded.',
  },
]

export function initTour() {
  const list = document.querySelector('.tour-steps')
  const capture = document.querySelector('#capture')
  const zoom = document.querySelector('#zoom')
  const detail = zoom.querySelector('img')
  const captions = document.querySelectorAll('#step-copy, #zoom-description')
  let index = 0

  function show(next) {
    const previous = index
    index = (next + steps.length) % steps.length
    const step = steps[index]
    for (const [i, button] of [...list.children].entries()) {
      button.setAttribute('aria-pressed', i === index)
      for (const caption of captions) caption.children[i].setAttribute('aria-hidden', i !== index)
    }
    capture.src = '/terminal/' + step.image + '.png'
    capture.alt = step.alt
    capture.parentElement.style.setProperty('--progress', (index + 1) / steps.length)
    document.querySelector('#phase').textContent = step.name.toLowerCase()
    document.querySelector('#zoom-title').textContent = (index + 1) + ' / ' + steps.length + ' · ' + step.name
    if (zoom.open) updateDetail()
    else if (previous !== index) animateChange(list.closest('.tour'))
  }

  function updateDetail() {
    detail.src = capture.src
    detail.alt = capture.alt
  }

  function selectStep(next) {
    // Keep #tour for landing on the section. Release it before swapping images
    // without navigating, changing scroll position, or adding a history entry.
    if (location.hash === '#tour') {
      history.replaceState(history.state, '', location.pathname + location.search)
    }
    show(next)
  }

  steps.forEach((step, i) => {
    const button = document.createElement('button')
    button.type = 'button'
    const number = document.createElement('span')
    number.textContent = String(i + 1).padStart(2, '0')
    button.append(number, step.name)
    button.addEventListener('click', () => selectStep(i))
    list.append(button)
    for (const caption of captions) {
      const text = document.createElement('span')
      text.textContent = step.copy
      caption.append(text)
    }
  })
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => selectStep(index + Number(button.dataset.step)))
  }
  for (const button of document.querySelectorAll('[data-open="zoom"]')) {
    button.addEventListener('click', updateDetail)
  }
  for (const section of [list, zoom]) {
    section.addEventListener('keydown', event => {
      if (event.target.matches('.zoom-scroll')) return
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      selectStep(index + (event.key === 'ArrowRight' ? 1 : -1))
      if (section === list) list.children[index].focus({ preventScroll: true })
    })
  }
  show(0)
}
