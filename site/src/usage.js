const exact = new Intl.NumberFormat('en-US')
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 })

export function elapsed(seconds) {
  if (seconds == null) return '—'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds / 60) % 60
  const pad = n => String(n).padStart(2, '0')
  return hours + ':' + pad(minutes) + ':' + pad(seconds % 60)
}

export function costPerPoint({ usd, score }) {
  if (!score) return '—'
  if (usd == null) return 'Unknown'
  const cents = 100 * usd / score
  return cents > 0 && cents < 0.0001 ? '<0.0001¢' : cents.toFixed(4) + '¢'
}

export function cacheRate(usage) {
  if (!usage?.input || usage.cached == null) return '—'
  return (100 * usage.cached / usage.input).toFixed(1) + '%'
}

export function tokenCell(cell, usage, key) {
  const value = usage?.[key]
  if (value == null) {
    cell.textContent = '—'
    return
  }
  cell.textContent = compact.format(value)
  cell.title = exact.format(value) + ' tokens'
  if (key === 'cached') {
    const rate = document.createElement('small')
    rate.textContent = cacheRate(usage)
    cell.append(rate)
  }
}

function metric(list, label, value, kind) {
  const term = document.createElement('dt')
  const count = document.createElement('dd')
  if (kind) term.className = kind
  term.textContent = label
  count.textContent = typeof value === 'number' ? exact.format(value) : value
  list.append(term, count)
}

function tokenRows(list, { input, cached, output, reasoning }) {
  metric(list, 'Input tokens', input)
  if (cached != null) {
    metric(list, 'Cached input', cached, 'cached')
    metric(list, 'Uncached input', input - cached, 'uncached')
  }
  metric(list, 'Output tokens', output)
  if (reasoning != null) metric(list, 'Reasoning within output', reasoning, 'subset')
}

export function showUsage(result) {
  const box = document.querySelector('#score-usage')
  const { usage, usd } = result
  const reading = box.parentElement
  // Lead with consumption when the visitor opens a score from the token view.
  const tokens = document.querySelector('.runs').dataset.view === 'tokens'
  reading.insertBefore(box, reading.querySelector(tokens ? '#worked-title' : '#score-note'))
  const list = box.querySelector('dl')
  list.replaceChildren()
  const rate = cacheRate(usage)
  box.querySelector('h3 span').textContent = rate === '—' ? '' : rate + ' cached'
  const bar = box.querySelector('.cache-bar')
  bar.hidden = rate === '—'
  bar.style.setProperty('--cached', bar.hidden ? '0%' : rate)
  if (usage) {
    tokenRows(list, usage)
    metric(list, 'Total tokens', usage.input + usage.output, 'usage-total')
  } else {
    metric(list, 'Token counts', 'Unavailable')
  }
  metric(list, 'Elapsed time', elapsed(result.seconds))
  metric(list, 'Estimated cost', usd == null ? 'Unknown' : '$' + usd.toFixed(8))
  metric(list, 'Cost per point', costPerPoint(result))
  const delegates = usage?.delegates
  const detail = box.querySelector('.delegate-usage')
  detail.hidden = !delegates
  const breakdown = detail.querySelector('dl')
  breakdown.replaceChildren()
  if (!delegates) return
  metric(breakdown, 'Delegated requests', delegates.requests)
  if (!delegates.requests) return
  tokenRows(breakdown, delegates)
  if (delegates.usd != null) metric(breakdown, 'Delegated cost', '$' + delegates.usd.toFixed(8))
}
