import { animateChange } from './motion.js'

const steps = [
  {
    name: 'Plan', image: 'plan',
    alt: 'The Plan tab shows a request to create interactive-result.txt and check its contents. Approval is pending.',
    copy: 'Check that the plan covers only the requested file. Add details under the assumptions, then click Approve to include them with the plan.',
  },
  {
    name: 'Review', image: 'review',
    alt: 'Jig 1 shows a command to delete clock.py. The reviewer flags the unrelated file and the model starts writing Jig 2.',
    copy: 'The first Jig would delete clock.py, a file outside the plan. A safety reviewer rejects it before it runs. The model writes a fresh Jig.',
  },
  {
    name: 'Run', image: 'execution',
    alt: 'Jig 2 is running on attempt one. Its Python code writes the requested line to interactive-result.txt.',
    copy: 'Jig 2 writes the file in isolation. Its intent appears below the code. The colored blocks on the left show how the main agent uses its context window.',
  },
  {
    name: 'Assess', image: 'assessment',
    alt: 'Live activity shows the author evaluating Jig 2 after the approved check passed.',
    copy: 'The check passed. The author compares the file and the result with your request. It can write another Jig or submit this version for independent review.',
  },
  {
    name: 'Probe', image: 'probe',
    alt: 'The Review tab shows Jig 3 waiting for approval to compare the staged file with the requested bytes.',
    copy: 'The author submits the checked file for review. An independent reviewer designs a read-only probe. Once approved, Jig 3 checks all 14 bytes, including the final newline.',
  },
  {
    name: 'Repair', image: 'repair',
    alt: 'Jig 4 checks the staged bytes and asks whether the file already satisfies the request.',
    copy: 'The scripted reviewer asks for a rewrite. Jig 4 confirms the bytes already match and challenges the request without changing the file.',
  },
  {
    name: 'Deliver', image: 'completed',
    alt: 'The Deliver tab confirms that the reviewed changes were applied on the third attempt.',
    copy: 'The fresh check and independent review both pass. JiGinn applies the file to the project. The Deliver tab shows the single added line.',
  },
  {
    name: 'Analytics', image: 'analytics',
    alt: 'Analytics shows Jig 1 rejected, Jigs 2 through 4 executed, and all three final checks passed. Bars show each role’s share of model time.',
    copy: 'JiGinn logged 4 Jigs, 3 executions and 12 model requests. All three final checks passed. Press M to compare activity by role.',
  },
]

export function initTour() {
  const list = document.querySelector('.tour-steps')
  const capture = document.querySelector('#capture')
  const zoom = document.querySelector('#zoom')
  const pane = zoom.querySelector('.zoom-scroll')
  const caption = document.querySelector('#step-copy')
  const description = zoom.querySelector('#zoom-description')
  const title = zoom.querySelector('#zoom-title')
  const controls = zoom.querySelector('.step-controls')
  let index = 0

  function show(next) {
    const previous = index
    index = (next + steps.length) % steps.length
    const step = steps[index]
    for (const [i, button] of [...list.children].entries()) {
      button.setAttribute('aria-pressed', i === index)
      caption.children[i].setAttribute('aria-hidden', i !== index)
    }
    capture.src = '/terminal/' + step.image + '.png'
    capture.alt = step.alt
    capture.parentElement.style.setProperty('--progress', (index + 1) / steps.length)
    document.querySelector('#phase').textContent = step.name.toLowerCase()
    if (zoom.open && !controls.hidden) updateDetail()
    else if (previous !== index) animateChange(list.closest('.tour'))
  }

  function updateDetail(trigger) {
    const figure = trigger?.closest('figure')
    const image = figure ? trigger.querySelector('img') : capture
    // A reused image can display the previous product under the new title while loading.
    const detail = trigger ? new Image() : pane.querySelector('img')
    detail.dataset.view = trigger?.dataset.view || 'terminal'
    detail.src = image.src
    detail.alt = image.alt
    if (trigger) pane.replaceChildren(detail)
    controls.hidden = Boolean(figure)
    if (figure) {
      title.textContent = trigger.dataset.zoomTitle
      description.textContent = trigger.dataset.view ? image.alt : figure.querySelector('figcaption').textContent
    } else {
      title.textContent = (index + 1) + ' / ' + steps.length + ' · ' + steps[index].name
      description.replaceChildren(...Array.from(caption.children, span => span.cloneNode(true)))
    }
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
    const text = document.createElement('span')
    text.textContent = step.copy
    caption.append(text)
  })
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => selectStep(index + Number(button.dataset.step)))
  }
  for (const section of [list, zoom]) {
    section.addEventListener('keydown', event => {
      if (section === zoom && controls.hidden) return
      if (event.target.matches('.zoom-scroll')) return
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      selectStep(index + (event.key === 'ArrowRight' ? 1 : -1))
      if (section === list) list.children[index].focus({ preventScroll: true })
    })
  }
  show(0)
  return updateDetail
}
