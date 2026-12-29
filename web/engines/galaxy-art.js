// A stellar disk drawn from a seeded scatter of warm and cold grains.
// Its orientation is a visual address only. The stars exert no force on the worlds.
import { diceO, brushO } from './orpheus-art.js'
export function spiral(ctx, number = 1) {
  const { width: w, height: h } = ctx.canvas
  const { sin, cos, exp, sqrt, pow } = Math,
    rng = diceO(71 + number * 53)
  const unit = Math.min(w, h * 1.45)
  const tilt = -0.38,
    ct = cos(tilt),
    st = sin(tilt)
  const img = ctx.createImageData(w, h),
    data = img.data
  const heat = new Float32Array(w * h),
    blue = new Float32Array(w * h)
  const normal = () => rng() + rng() + rng() + rng() - 2
  const spots = []
  for (let i = 0; i < Math.round(unit * unit * 0.59); i++) {
    const u = pow(rng(), 1.6),
      r = 0.61 * u
    const a =
      ((i % 3) * Math.PI * 2) / 3 + 0.48 + number * 0.37 - 5.7 * sqrt(u) + normal() * (0.086 + 0.12 * u)
    const dx = cos(a) * r + normal() * 0.031,
      dy = sin(a) * r + normal() * 0.026
    const z = normal() * (0.012 + exp(-r * 14) * 0.046)
    const x = (w * 0.5 + unit * (ct * dx - st * (dy * 0.62 + z))) | 0
    const y = (h * 0.51 + unit * (st * dx + ct * (dy * 0.62 + z))) | 0
    if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue
    const k = x + y * w
    const bright =
      (1 - u * u) * (0.5 + rng()) * (0.68 + 0.25 * sin(48 * u + (i % 3)) + 0.09 * sin(86 * u))
    const layer = rng() + 0.3 > u * 1.72 ? heat : blue
    layer[k] += bright
    if (rng() < 0.0024) spots.push([x, y, layer === heat])
  }
  function blur(field) {
    const tmp = new Float32Array(field.length)
    for (const r of [Math.max(2, Math.floor(unit / 240)), Math.max(3, Math.floor(unit / 170))]) {
      for (let y = 0; y < h; y++) {
        let sum = 0
        for (let x = -r; x < w; x++) {
          if (x + r < w) sum += field[y * w + x + r]
          if (x - r > 0) sum -= field[y * w + x - r - 1]
          if (x >= 0) tmp[y * w + x] = sum / (r * 2 + 1)
        }
      }
      for (let x = 0; x < w; x++) {
        let sum = 0
        for (let y = -r; y < h; y++) {
          if (y + r < h) sum += tmp[(y + r) * w + x]
          if (y - r > 0) sum -= tmp[(y - r - 1) * w + x]
          if (y >= 0) field[y * w + x] = sum / (r * 2 + 1)
        }
      }
    }
  }
  const grain = Float32Array.from(heat, (v, i) => v + blue[i])
  blur(heat)
  blur(blue)
  for (let i = 0; i < w * h; i++) {
    const x = ((i % w) - w / 2) / unit,
      y = (Math.floor(i / w) - h * 0.51) / unit
    const radial = x * x + 1.65 * y * y
    const core = exp(-radial * 840) * 1.25 + exp(-radial * 44) * 0.15
    const alpha = Math.min(1, Math.max(0, (0.34 - radial) * 6.5))
    const texture = 0.67 + rng() * 0.45
    const gold = 0.155 * heat[i] * texture + core
    const ice = 0.39 * blue[i] * texture
    const noise = grain[i] * rng() ** 4 * 0.76
    const dye = (a, b, c) => alpha * (1 - exp(-a * gold - b * ice - c * noise))
    data[4 * i] = 6 + 249 * dye(1.28, 0.34, 1)
    data[4 * i + 1] = 11 + 244 * dye(0.72, 0.68, 0.91)
    data[4 * i + 2] = 23 + 232 * dye(0.43, 1.51, 1.13)
    data[4 * i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const { dot, star, light } = brushO(ctx)
  for (let i = 0; i < (w * h) / 290; i++) {
    const x = rng() * w,
      y = rng() * h
    dot(x, y, 0.23 + rng() ** 6 * 1.05, rng() > 0.4 ? '#bfdfff88' : '#f9d4a488')
  }
  for (const [x, y, warm] of spots) {
    const r = 0.35 + rng() ** 17 * unit * 0.003
    if (r > 1.8) {
      light(x, y, r * 6, warm ? '#ffcc8185' : '#92e7ff92')
      star(x, y, r * 1.6, '#fffce2')
    } else dot(x, y, r, warm ? '#ffecc6db' : '#C9F3FFcf')
  }
  light(w * 0.5, h * 0.51, 0.087 * unit, '#ffcd7cc9')
  light(w * 0.5, h * 0.51, 0.025 * unit, '#fffde1')
  star(w * 0.5, h * 0.51, unit * 0.026, '#fffbdc')
}
