import { cyan, violet, gold, light, glint } from './lights.js'

// All coordinates are in the original illustrations' view boxes. The transparent
// canvas and the artwork share the same cover crop, including on a phone.
const colors = [gold, cyan, violet]
const random = Math.random
const pulse = phase => .5 + .5 * Math.sin(phase)

const streams = {
  genie: [
    ['M1084 642 C1247 636 1124 547 1281 510 S1075 437 1042 346 Q1004 251 1215 212', violet, 3.7],
    ['M1084 642 C1306 618 1128 531 1405 548 Q1553 558 1597 450', cyan, 2.9],
    ['M1091 639 C1285 637 1174 550 1410 536 Q1542 531 1585 460', violet, 3.6],
    ['M1566 517 C1870 427 1982 223 1723 268', gold, 4.2],
    ['M1146 164 Q864 213 976 372', gold, 4.7],
    ['M1211 226 C1225 179 1298 225 1375 127 S1540 79 1583 115', gold, 5.1],
  ],
  city: [
    ['M142 359 C257 540 435 359 739 569 C916 689 1165 691 1331 602 S1658 450 2033 580', cyan, 6.1],
    ['M2010 598 C1684 480 1544 544 1341 632 S944 725 692 559 S278 554 142 381', violet, 7],
  ],
  duel: [
    ['M0 275 C224 185 227 392 803 192', violet, 3.25],
    ['M1600 105 C1376 195 1373 -12 797 188', cyan, 3.25],
  ],
}

function makeStream([d, color, seconds]) {
  const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  curve.setAttribute('d', d)
  const length = curve.getTotalLength()
  const samples = Array.from({ length: 321 }, (_, i) => curve.getPointAtLength(i * length / 320))
  const at = t => samples[Math.floor(t * 320)]
  const sparks = Array.from({ length: 42 }, () => ({
    start: random(), speed: .65 + random() * .85, width: 5 + random() * 30, size: 3 + random() * 12,
  }))

  return (ctx, time) => {
    const t = time / seconds % 1
    const intensity = Math.sin(t * Math.PI)
    const head = at(t)
    const tail = at(Math.max(0, t - .28))
    const line = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
    line.addColorStop(0, color + '00')
    line.addColorStop(.75, color)
    line.addColorStop(1, '#ffffff')
    ctx.beginPath()
    for (let i = Math.max(0, Math.floor(t * 320) - 90); i <= t * 320; i++) {
      ctx.lineTo(samples[i].x, samples[i].y)
    }
    ctx.strokeStyle = line
    for (const thickness of [11, 4, 1.7]) {
      ctx.lineWidth = thickness
      ctx.globalAlpha = intensity * 1.4 / thickness
      ctx.stroke()
    }
    light(ctx, head, 63, color, intensity * .71)
    glint(ctx, head, 9, color, intensity)
    for (const p of sparks) {
      const u = (p.start + time * p.speed / seconds) % 1
      const pos = at(u)
      const angle = 11 * u + p.start * 45 + time
      const size = Math.sin(Math.PI * u)
      const x = pos.x + p.width * Math.sin(angle) * size
      const y = pos.y + p.width * Math.cos(angle) * size
      light(ctx, { x, y }, p.size, color, size * pulse(angle * 1.6))
    }
  }
}

function meteor(ctx, x, y, phase) {
  if (phase > 1) return
  const head = { x: x - phase * 470, y: y + phase * 202 }
  const opacity = Math.sin(phase * Math.PI)
  const line = ctx.createLinearGradient(head.x, head.y, head.x + 232, head.y - 100)
  line.addColorStop(0, '#defaff')
  line.addColorStop(.18, '#62d5ff')
  line.addColorStop(1, '#965dff00')
  ctx.strokeStyle = line
  ctx.lineWidth = 1.8
  ctx.globalAlpha = opacity * .89
  ctx.beginPath()
  ctx.moveTo(head.x, head.y)
  ctx.lineTo(head.x + 232, head.y - 100)
  ctx.stroke()
  glint(ctx, head, 5, cyan, opacity)
}

function illuminateGenie(ctx, time) {
  // Light travels up from the prompt. Facets of the hood and jewelry catch it.
  const power = pulse(time * 3.8)
  light(ctx, { x: 1084, y: 642 }, 56 + power * 95, cyan, .45 + power * .48)
  light(ctx, { x: 1270, y: 539 }, 130 + 60 * power, violet, .36)
  for (const x of [1430, 1516]) {
    light(ctx, { x, y: x === 1430 ? 178 : 194 }, 118, cyan, .12 + pulse(time * 1.9) * .34)
  }
  const facets = [[1735, 157], [1497, 292], [1140, 724], [1099, 474], [1541, 342], [1010, 514]]
  facets.forEach(([x, y], i) => {
    const strength = pulse(time * 1.87 + i * 2.4) ** 6
    glint(ctx, { x, y }, (i ? 25 : 46) * strength, i === 1 || i === 2 ? cyan : gold, strength)
  })
  meteor(ctx, 969, -4, (time + .18) % 6.7)
  meteor(ctx, 2048, 9, (time + 1.1) % 4.6)
}

export function createSky(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const { width, height } = canvas
  const kind = canvas.dataset.sky
  const paths = streams[kind].map(makeStream)
  const stars = Array.from({ length: kind === 'genie' ? 150 : 72 }, (_, i) => ({
    x: random() * width, y: random() * height, depth: random(), color: colors[i % 3],
  }))
  const cursor = { x: width / 2, y: height / 2 }
  let target = cursor
  if (kind === 'genie') {
    canvas.parentElement.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !document.documentElement.hasAttribute('data-effects')) return
      const rect = canvas.getBoundingClientRect()
      target = { x: width * (event.clientX - rect.left) / rect.width, y: height * (event.clientY - rect.top) / rect.height }
    })
  }

  return (time, delta) => {
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'lighter'
    const follow = 1 - Math.exp(-delta * 7)
    cursor.x += (target.x - cursor.x) * follow
    cursor.y += (target.y - cursor.y) * follow
    for (const star of stars) {
      const { depth, color } = star
      const x = star.x + (cursor.x / width - .5) * depth * 45 + 10 * Math.cos(star.x + time * .4)
      const y = (star.y + height - time * (5 + depth * 15) % height) % height
      const bright = pulse(star.x + time * (1 + depth * 2))
      // Fade into the quieter area behind the headline and paragraph.
      const strength = kind === 'genie' ? Math.max(.22, (x - 800) / 156, (169 - y) / 82, (y - 640) / 110) : 1
      const opacity = (.17 + bright * .76) * Math.min(1, strength, y / 90, (height - y) / 90)
      if (depth > .93) glint(ctx, { x, y }, 4 + 4 * bright, color, opacity)
      else light(ctx, { x, y }, 4 + 13 * depth, color, opacity)
    }
    paths.forEach(draw => draw(ctx, time))
    if (kind === 'genie') illuminateGenie(ctx, time)
    if (kind === 'city') meteor(ctx, 1010, 0, time % 5.5)
  }
}
