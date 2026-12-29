// The browser illustrates the Jig with the same small, deterministic calculation.
const rules = {
  start: (a, b) => a.start === b.start,
  touch: (a, b) => a.start <= b.end && b.start <= a.end,
  overlap: (a, b) => a.start < b.end && b.start < a.end,
}

function bookings() {
  const slots = []
  for (let start = 9; start < 13; start++) {
    for (let end = start + 1; end <= 13; end++) {
      const hours = Array.from({ length: end - start }, (_, i) => start + i)
      slots.push({ start, end, hours })
    }
  }
  return slots
}

function explain(first) {
  if (!first) return ['Fresh checks first', 'Rust reruns the approved checks on this fix. Only after they pass does the model request independent review.']
  const { a, b, shared } = first
  const pair = `${a.start}–${a.end} and ${b.start}–${b.end}`
  if (shared) return ['Missed conflict', `${pair} share an hour. This rule allows both because they start at different times. The Jig rejects it.`]
  return ['Regression', `${pair} fit back to back. This fix catches overlaps but blocks a valid booking. The Jig rejects it.`]
}

export function initBooking() {
  const example = document.querySelector('.booking')
  const slots = bookings()
  const grid = example.querySelector('.booking-grid')
  const [correct, wrong] = example.querySelectorAll('.booking-count span')
  const pairs = slots.flatMap(a => slots.map(b => ({
    a, b, shared: a.hours.filter(hour => b.hours.includes(hour)).length,
    cell: grid.appendChild(document.createElement('i')),
  })))
  function compare() {
    const blocks = rules[example.querySelector('input:checked').value]
    const errors = pairs.filter(({ a, b, shared, cell }) => {
      const missed = blocks(a, b) !== (shared > 0)
      cell.classList.toggle('miss', missed)
      return missed
    })
    correct.textContent = `${pairs.length - errors.length} correct`
    wrong.textContent = `${errors.length} wrong`
    const [title, result] = explain(errors[0])
    example.querySelector('strong').textContent = title
    example.querySelector('.booking-result').textContent = result
  }
  example.addEventListener('change', compare)
  compare()
  example.hidden = false
}
