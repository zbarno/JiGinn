import { cyan, violet, gold, glint, light } from './lights.js'

const colors = [cyan, violet, '#ff67d8', gold, '#8083ff']
const vapor = ['#6a17ff', '#e121ea', '#424bff', '#00a6ff']
const random = Math.random
const pick = () => colors[Math.floor(random() * colors.length)]
const turn = 2 * Math.PI
const now = () => performance.now() / 1000
const center = { x: 48, y: 48 }
const trailOpacity = .25

// A pointer trail only needs stars. Defer the vapor textures until navigation.
const stars = new Map()
function star(ctx, point, size, alpha) {
  if (!stars.has(point.color)) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 96
    glint(tile.getContext('2d'), center, 23, point.color, 1)
    stars.set(point.color, tile)
  }
  ctx.globalAlpha = alpha
  ctx.drawImage(stars.get(point.color), point.x - size / 2, point.y - size / 2, size, size)
}

const clouds = new Map()
function vaporTile(color) {
  if (clouds.has(color)) return clouds.get(color)
  const cloud = document.createElement('canvas')
  cloud.width = cloud.height = 128
  const ctx = cloud.getContext('2d')
  for (let i = 0; i < 85; i++) {
    const angle = random() * turn
    const radius = Math.sqrt(random()) * 42
    const x = 64 + radius * Math.cos(angle)
    const y = 64 + radius * Math.sin(angle)
    light(ctx, { x, y }, 25 + 2 * (45 - radius) * random(), color, .25)
  }
  ctx.globalCompositeOperation = 'source-in'
  ctx.globalAlpha = 1
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 128, 128)
  clouds.set(color, cloud)
  return cloud
}

// A wave front moves out from the actual click. Scatter the farthest
// destinations across the viewport so even a corner button fills the screen.
function burst(x, y, start) {
  const w = innerWidth
  const h = innerHeight
  const extent = Math.hypot(Math.max(x, w - x), Math.max(y, h - y))
  const count = Math.min(960, Math.max(260, Math.round(w * h / 1320)))
  const scale = Math.min(1, Math.max(.68, w / 980))
  const dust = Array.from({ length: count }, (_, i) => {
    const angle = random() * turn
    const radius = extent * (.05 + .48 * random())
    const dx = i % 4 ? w * (random() * 1.1 - .05) - x : Math.cos(angle) * radius
    const dy = i % 4 ? h * (random() * 1.1 - .05) - y : Math.sin(angle) * radius
    return {
      dx, dy, color: pick(), phase: angle, life: .74 + random() * .66,
      delay: random() * .15, size: (7 + 19 * random() ** 3) * scale,
    }
  })
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const angle = i * 2.4
    const distance = extent * (.09 + random() * .48)
    return {
      dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance,
      size: (.25 + random() * .22) * extent, tile: vaporTile(vapor[i % vapor.length]),
    }
  })

  return (ctx, time) => {
    const age = time - start
    if (age >= 1.55) return false
    if (age < .72) {
      const t = age / .86
      const drift = 1 - (1 - t) ** 3
      ctx.globalAlpha = .57 * (1 - t) ** 2
      for (const cloud of puffs) {
        const size = cloud.size * (.26 + drift)
        const cx = x + cloud.dx * drift
        const cy = y + cloud.dy * drift - 68 * t
        ctx.drawImage(cloud.tile, cx - size / 2, cy - size / 2, size, size)
      }
      for (let i = 0; i < 3; i++) {
        const wave = Math.max(0, t - i * .043)
        ctx.globalAlpha = .77 * (1 - wave) ** 4
        ctx.strokeStyle = colors[i]
        ctx.lineWidth = (i === 1 ? 7 : 2) * scale
        ctx.beginPath()
        ctx.arc(x, y, extent * (1 - (1 - wave) ** 2), 0, turn)
        ctx.stroke()
      }
      // Glitter fans out in two spirals along the expanding shock wave.
      const radius = extent * (1 - (1 - t) ** 2)
      const alpha = (1 - t) ** 2 * Math.min(1, t * 12)
      for (let i = 0; i < 140; i++) {
        const angle = i * turn / 70 + (i < 70 ? t : -t)
        const r = radius * (.9 + Math.sin(i * 3.87) * .052 + Math.cos(angle * 4 + t) * .07)
        const point = { x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r, color: colors[i % colors.length] }
        if (point.x < -24 || point.x > w + 24 || point.y < -24 || point.y > h + 24) continue
        if (i % 5) light(ctx, point, 15 * scale, point.color, alpha)
        else star(ctx, point, 48 * scale, alpha)
      }
    }
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i]
      const t = (age - p.delay) / p.life
      if (t <= 0 || t >= 1) continue
      const travel = 1 - (1 - t) ** 5
      const spin = p.phase + t * 5
      const px = x + p.dx * travel + Math.cos(spin) * 48 * t
      const py = y + p.dy * travel + Math.sin(spin) * 42 * t + 125 * t * t
      if (px < -48 || px > w + 48 || py < -48 || py > h + 48) continue
      const alpha = Math.min(.9, t * 10, (1 - t) * 1.65) * (.76 + .24 * Math.sin(spin * 1.8))
      if (i % 5 === 0 && t < .5) {
        const shaft = .18 * (1 - t) ** 4
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.size * .105
        ctx.globalAlpha = alpha * (1 - 2 * t)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px - p.dx * shaft, py - p.dy * shaft)
        ctx.stroke()
      }
      const point = { x: px, y: py, color: p.color }
      const size = p.size * (1.15 - .8 * t)
      if (i % 7 === 0) star(ctx, point, size * 3.2, alpha)
      else light(ctx, point, size, p.color, alpha)
    }
    return true
  }
}

// Resample in screen pixels. A fast swipe and a slow one both leave an
// unbroken braid of light, even on browsers that coalesce pointer events.
function addTrail(trail, tip) {
  const last = trail.at(-1)
  const continuous = last && tip.time - last.time < .13
  const from = continuous ? last : tip
  const dx = tip.x - from.x
  const dy = tip.y - from.y
  const distance = Math.hypot(dx, dy)
  if (continuous && distance < 4) return
  const steps = Math.min(96, Math.round(distance / 7) || 1)
  for (let i = 1; i <= steps; i++) {
    const f = i / steps
    const angle = random() * turn
    const speed = 30 + random() * 142
    trail.push({
      x: from.x + dx * f, y: from.y + dy * f,
      time: from.time + (tip.time - from.time) * f, join: continuous || i > 1,
      nx: -dy / (distance || 1), ny: dx / (distance || 1),
      color: pick(), size: 6 + random() ** 3 * 18,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 62,
      phase: (from.phase ?? 0) + distance * f / 41,
    })
  }
  if (trail.length > 230) trail.splice(0, trail.length - 230)
}

function drawTrail(ctx, trail, time) {
  while (trail.length && time - trail[0].time > .9) trail.shift()
  if (!trail.length) return
  const head = trail.at(-1)
  const strength = Math.max(0, 1 - (time - head.time) * 3)
  light(ctx, head, 96, cyan, .8 * strength)
  glint(ctx, head, 14, cyan, strength)
  let left = head.x, right = head.x, top = head.y, bottom = head.y
  for (const point of trail) {
    const age = time - point.time
    const particle = {
      x: point.x + point.vx * age,
      y: point.y + point.vy * age + 115 * age ** 2,
      color: point.color,
    }
    left = Math.min(left, point.x, particle.x)
    right = Math.max(right, point.x, particle.x)
    top = Math.min(top, point.y, particle.y)
    bottom = Math.max(bottom, point.y, particle.y)
    const alpha = 1 - age / .9
    if (point.size > 13) star(ctx, particle, 1.5 * point.size * alpha, alpha)
    else light(ctx, particle, point.size * 1.6, point.color, alpha)
    point.energy = 1 - age / .46
    if (point.energy > 0) light(ctx, point, 40 + 48 * (1 - point.energy), violet, point.energy * .77)
  }

  // Batch neighboring segments by opacity. Each ribbon needs at most eight
  // strokes regardless of how many events the mouse produces.
  ctx.lineCap = ctx.lineJoin = 'round'
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = colors[i]
    let band = 0
    let x, y
    for (const point of trail) {
      if (point.energy <= 0) continue
      const next = Math.ceil(point.energy * 8)
      if (next !== band) {
        if (band) ctx.stroke()
        ctx.beginPath()
        if (band) ctx.moveTo(x, y)
        band = next
        ctx.globalAlpha = band / 8
        ctx.lineWidth = (i === 0 ? 3.4 : 1.65) * ctx.globalAlpha
      }
      const age = time - point.time
      const wave = Math.sin(point.phase - age * 5 + i * 1.6)
      const offset = i === 0 ? 0 : wave * Math.min(22, age * (120 + 32 * i))
      x = point.x + point.nx * offset
      y = point.y + point.ny * offset
      if (point.join) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    if (band) ctx.stroke()
  }
  // Fade the combined trail so overlapping lights share the same opacity limit.
  const bounds = { x: left - 50, y: top - 50, width: right - left + 100, height: bottom - top + 100 }
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.globalAlpha = 1 - trailOpacity
  ctx.fillStyle = '#000'
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)
  ctx.restore()
  return bounds
}

export function initParticles() {
  const canvas = document.createElement('canvas')
  canvas.className = 'particles'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  const trail = []
  let handle = 0
  let width, height, dirty, activeBurst, pendingLink, tip
  let lastFrame = 0

  function stop() {
    cancelAnimationFrame(handle)
    handle = lastFrame = 0
    activeBurst = tip = null
    trail.length = 0
    canvas.remove()
  }

  function fit() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    // Avoid stretching a smaller overlay on ordinary desktop screens. Cap
    // high-DPI and large canvases at the pixel budget of a 1080p frame.
    const density = Math.min(devicePixelRatio, 1.25, Math.sqrt(1920 * 1080 / (width * height)))
    const pixelsX = Math.round(width * density)
    const pixelsY = Math.round(height * density)
    if (canvas.width !== pixelsX) canvas.width = pixelsX
    if (canvas.height !== pixelsY) canvas.height = pixelsY
    ctx.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0)
    ctx.globalCompositeOperation = 'lighter'
  }

  function paint(stamp) {
    handle = 0
    if (lastFrame && stamp - lastFrame < 15) return request()
    lastFrame = stamp
    const time = now()
    if (tip) {
      addTrail(trail, tip)
      tip = null
    }
    // Keep the pointer trail above a modal, but never carry a burst into one.
    const host = document.querySelector('dialog[open]') || document.body
    if (canvas.parentElement !== host) {
      host.append(canvas)
      if (host !== document.body) activeBurst = null
      fit()
    }
    if (dirty) ctx.clearRect(dirty.x, dirty.y, dirty.width, dirty.height)
    else ctx.clearRect(0, 0, width, height)
    dirty = drawTrail(ctx, trail, time)
    if (activeBurst && !activeBurst(ctx, time)) activeBurst = null
    if (activeBurst) dirty = null
    if (trail.length || activeBurst) request()
    else stop()
  }

  function request() {
    if (!handle) handle = requestAnimationFrame(paint)
  }

  window.addEventListener('resize', () => { if (canvas.isConnected) fit() })
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !document.documentElement.hasAttribute('data-effects')) return
    tip = { x: event.clientX, y: event.clientY, time: now() }
    request()
  }, { passive: true })

  // Keyboard focus can nudge a settled anchor a few pixels. Only animate
  // navigation when the intended and observed movement both clear that range.
  const minTravel = 8
  // Capture the origin before a mobile menu or dialog hides the link. Only
  // start the burst once fragment navigation actually moves the document.
  document.addEventListener('click', event => {
    pendingLink = activeBurst = null
    const link = event.target.closest('a[href^="#"]')
    if (!link || !document.documentElement.hasAttribute('data-effects') || event.button ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const target = document.getElementById(link.hash.slice(1))
    if (!target) return
    const root = document.documentElement
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
    const destination = Math.max(0, Math.min(root.scrollHeight - innerHeight,
      scrollY + target.getBoundingClientRect().top - padding))
    if (Math.abs(destination - scrollY) < minTravel) return
    const rect = link.getBoundingClientRect()
    pendingLink = {
      event, hash: link.hash, from: scrollY, until: now() + .5,
      x: event.detail ? event.clientX : rect.left + rect.width / 2,
      y: event.detail ? event.clientY : rect.top + rect.height / 2,
    }
  }, true)
  window.addEventListener('scroll', () => {
    if (!pendingLink || Math.abs(pendingLink.from - scrollY) < minTravel) return
    const link = pendingLink
    pendingLink = null
    if (link.event.defaultPrevented || now() > link.until || location.hash !== link.hash) return
    activeBurst = burst(link.x, link.y, now())
    request()
  }, { passive: true })
  function reset() {
    pendingLink = null
    stop()
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset() })
  return reset
}
