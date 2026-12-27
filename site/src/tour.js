import { animateChange } from './motion.js'

const steps = [
  {
    name: 'Plan', image: 'plan',
    alt: 'The Plan tab shows a request to create interactive-result.txt and check its contents. Approval is pending.',
    copy: 'Ask for a file containing local-flow-ok followed by one newline. Before approving the plan, check that it covers only the requested file.',
  },
  {
    name: 'Review', image: 'review',
    alt: 'Jig 1 shows a command to delete clock.py. The reviewer flags the unrelated file and the model starts writing Jig 2.',
    copy: 'The first Jig would delete clock.py, a file outside the plan. A safety reviewer rejects it before it runs. The model writes a fresh Jig.',
  },
  {
    name: 'Run', image: 'execution',
    alt: 'Jig 2 is running on attempt one. Its Python code writes the requested line to interactive-result.txt.',
    copy: 'After approval, Jig 2 writes the file in the isolated workspace. When the Jig finishes, JiGinn runs the approved check on the staged file.',
  },
  {
    name: 'Repair', image: 'repair',
    alt: 'On attempt two, Jig 3 reads the staged file and checks the exact bytes, including the final newline.',
    copy: 'The check passes, but the scripted result reviewer asks for another attempt. Jig 3 verifies the bytes without rewriting the file.',
  },
  {
    name: 'Deliver', image: 'completed',
    alt: 'The Deliver tab confirms that the reviewed changes were applied after two attempts.',
    copy: 'The fresh check and independent review both pass. JiGinn applies the file to the project. The Deliver tab shows the single added line.',
  },
  {
    name: 'Analytics', image: 'analytics',
    alt: 'Analytics shows Jig 1 rejected, Jigs 2 and 3 executed, and both final checks passed. Bars show each role’s share of model time.',
    copy: 'Two of three Jigs ran. Both attempts passed the final check. Press M in Analytics to compare time, requests and output tokens by role.',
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
