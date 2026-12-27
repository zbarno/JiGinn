import { animateChange } from './motion.js'

export const metrics = {
  quality: {
    title: 'How well does it work?',
    detail: 'An independent reviewer grades each delivered project against the same 500-point rubric without seeing which harness built it.',
    max: 500,
    format: n => n + ' / 500',
  },
  delivery: {
    title: 'Did it finish the job?',
    detail: 'The delivery rate counts assignments that produced a reviewed result in the project folder. A blocked run counts as unfinished, even if some tests passed.',
    max: 100,
    format: n => n + '%',
  },
  cost: {
    title: 'What did the whole run cost?',
    detail: 'We estimate API cost per assignment from reported token usage, including retries and internal reviews. External grading is separate. Subscription bills can differ.',
    format: n => '$' + n,
  },
  time: {
    title: 'How long did it take?',
    detail: 'Elapsed time per assignment runs from the initial request to delivery or a final stop. This includes verification and repair. Independent grading happens afterward.',
    format: n => n + ' s',
  },
}

export function comparisonRows(metric, pair) {
  if (!pair) return []
  const { max, format } = metrics[metric]
  const scale = max ?? Math.max(pair.jiginn, pair.codex)
  return ['JiGinn', 'Codex'].map(label => {
    const value = pair[label.toLowerCase()]
    return { label, text: format(value), percentage: scale === 0 ? 0 : value / scale * 100 }
  })
}

function renderRow({ label, text, percentage }) {
  const row = document.createElement('div')
  const value = document.createElement('strong')
  const track = document.createElement('div')
  const bar = document.createElement('div')
  value.textContent = text
  bar.style.width = percentage + '%'
  track.append(bar)
  row.append(label, value, track)
  return row
}

export function initBenchmarks(report) {
  const buttons = document.querySelectorAll('[data-metric]')
  const results = document.querySelector('#results')
  const status = document.querySelector('#report-status')
  if (report) {
    const link = document.createElement('a')
    link.href = report.url
    link.textContent = report.title + ' ↗'
    status.replaceChildren(link)
    status.classList.add('published')
  }

  function show(metric) {
    const pair = report?.metrics[metric]
    for (const button of buttons) {
      button.setAttribute('aria-pressed', button.dataset.metric === metric)
    }
    document.querySelector('#metric-title').textContent = metrics[metric].title
    document.querySelector('#metric-detail').textContent = metrics[metric].detail
    if (pair) {
      const scope = document.createElement('p')
      scope.textContent = pair.scope
      results.replaceChildren(...comparisonRows(metric, pair).map(renderRow), scope)
    } else if (report) {
      results.textContent = 'No matched results for this metric yet.'
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      show(button.dataset.metric)
      animateChange(button.closest('.comparison'))
    })
  }
  show('quality')
}
