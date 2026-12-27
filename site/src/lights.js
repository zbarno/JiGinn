export const cyan = '#4feaff'
export const violet = '#ba65ff'
export const gold = '#ffb648'

// Cache soft lights as sprites, so a shower of hundreds of sparks needs no
// per-frame gradients, shadows, or SVG path measurements.
function makeLight(color) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 96
  const ctx = tile.getContext('2d')
  const radial = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  radial.addColorStop(0, 'white')
  radial.addColorStop(.1, color)
  radial.addColorStop(.33, color + '63')
  radial.addColorStop(1, color + '00')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, 96, 96)
  return tile
}

const lights = new Map()
export function light(ctx, { x, y }, size, color, alpha) {
  if (alpha < .015 || size <= 0) return
  if (!lights.has(color)) lights.set(color, makeLight(color))
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.drawImage(lights.get(color), x - size / 2, y - size / 2, size, size)
}

export function glint(ctx, point, radius, color, alpha) {
  light(ctx, point, radius * 4, color, alpha * .78)
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#fffde6'
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4
    const r = i % 2 ? radius * .13 : radius
    ctx.lineTo(point.x + Math.cos(angle) * r, point.y + Math.sin(angle) * r * 1.25)
  }
  ctx.fill()
}
