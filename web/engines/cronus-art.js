// The Saturn observatory. A software-rendered sphere and annuli are baked
// once per viewport. Travelers use projected coordinates on the same plane.
import { brushO, diceO } from './orpheus-art.js'
import { span } from './cronus-mind.js'
const tau = 2 * Math.PI,
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
const inclination = 0.305,
  tilt = -0.335
const radii = [1.42, 1.99, 2.67]
const clip = (x) => Math.max(0, Math.min(1, x))
function frame(c) {
  const { width: w, height: h } = c.canvas
  const r = Math.min(w * 0.181, h * 0.321)
  c.translate(w * 0.5, h * 0.5)
  c.scale(r, r)
  c.rotate(tilt)
  return r
}

// Smooth noise for the belts and eddies of the atmosphere.
function turbulence() {
  const rand = diceO(411),
    table = Float32Array.from({ length: 65536 }, () => rand() - 0.5)
  const blend = (t) => t * t * (3 - 2 * t)
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y)
    const a = blend(x - i),
      b = blend(y - j),
      p = i + 256 * j
    return (
      (table[p & 65535] * (1 - a) + table[(p + 1) & 65535] * a) * (1 - b) +
      (table[(p + 256) & 65535] * (1 - a) + table[(p + 257) & 65535] * a) * b
    )
  }
}
function globe(c, r) {
  const sphere = c.canvas.ownerDocument?.createElement('canvas') ?? new OffscreenCanvas(1, 1)
  const n = Math.min(1080, Math.max(360, Math.ceil(r * 2)))
  sphere.width = sphere.height = n
  const p = sphere.getContext('2d'),
    image = p.createImageData(n, n),
    data = image.data
  const noise = turbulence(),
    rng = diceO(740)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (2 * i + 1) / n - 1,
        y = (2 * j + 1) / n - 1
      const rr = x * x + y * y
      if (rr > 1) continue
      const z = Math.sqrt(1 - rr),
        h = y * 0.952 - z * inclination
      const u = Math.atan2(x, z)
      const warp =
        noise(6 * u, 18 * h) * 0.026 + noise(17 * u, 40 * h) * 0.012 + noise(78 * u, 105 * h) * 0.003
      const lat = h + warp
      const storm = noise(2 * u, 7 * lat) * 0.18 + noise(8 * u, 35 * lat) * 0.1
      const band =
        noise(0.15, lat * 9) * 0.48 +
        noise(0.4, lat * 44) * 0.32 +
        noise(2, lat * 196) * 0.16 +
        noise(0, lat * 390) * 0.1 +
        storm
      const sun = -x * 0.64 - y * 0.723 - z * 0.255
      const light = Math.pow(clip(sun * 1.3 + 0.16), 0.68)
      const edge = Math.pow(1 - z, 3.5)
      const blue = clip(0.5 + y * 0.32 - band * 0.9)
      const rim = Math.exp(-z * 10) * (0.6 + clip(sun))
      const shade = h > 0.15 && h < 0.49 ? 0.58 + 0.12 * sin(120 * h) : 1
      const t = light * shade * (0.95 + band)
      const night = (0.4 + 0.6 * blue) * (0.34 + 0.75 * edge + 0.21 * band + 0.25 * y)
      const grain = (rng() - 0.5) * 6
      const k = (j * n + i) * 4
      data[k] = 10 + night * 11 + t * 248 + rim * 255 + edge * 35 + grain
      data[k + 1] = 17 + night * 36 + t * (184 - 48 * band) + rim * 225 + edge * 45 + grain
      data[k + 2] = 27 + night * 58 + t * (115 - 50 * band) + rim * 151 + edge * 55 + grain
      data[k + 3] = 255 * clip((1 - rr) * n * 0.33)
    }
  p.putImageData(image, 0, 0)
  c.drawImage(sphere, -1, -1, 2, 2)
}
function stripe(c, rad, start, end, hue, width) {
  c.beginPath()
  c.ellipse(0, 0, rad, rad * inclination, 0, start, end)
  c.strokeStyle = hue
  c.lineWidth = width
  c.stroke()
}

function rings(c, front) {
  const r = diceO(191)
  const start = front ? 0 : pi
  const { dot } = brushO(c)
  for (const [a, b, n, base] of [
    [1.17, 1.57, 250, 0.18],
    [1.59, 1.82, 220, 0.37],
    [1.83, 2.21, 460, 0.57],
    [2.25, 2.42, 160, 0.32],
    [2.43, 2.51, 56, 0.23],
    [2.55, 2.89, 164, 0.17],
    [2.96, 3.15, 40, 0.09],
  ]) {
    for (let i = 0; i < n; i++) {
      const d = a + r() * (b - a)
      const alpha = base * r() * (0.7 + 0.24 * sin(d * 95) + 0.2 * sin(d * 260))
      const hue = r() < 0.69 ? '255,202,146' : '157,196,220'
      stripe(c, d, start, start + pi, 'rgba(' + hue + ',' + alpha + ')', 0.001 + r() * 0.0025)
    }
  }
  for (let j = 0; j < 13000; j++) {
    const a = start + r() * pi
    const d = 1.24 + r() * 1.7
    if (d > 2.21 && d < 2.25) continue
    dot(
      cos(a) * d,
      sin(a) * d * inclination,
      r() ** 4 * 0.005 + 0.0005,
      r() < 0.64 ? '#ffdcada6' : '#d8fbff85',
    )
  }
  for (const d of radii) stripe(c, d, start, start + pi, '#ffdfa59c', 0.0034)
}
// Draw on a canvas matching the final viewport, in physical pixels.
export function firmament(c) {
  const { width: w, height: h } = c.canvas
  const { dot, star, light, wash } = brushO(c),
    rnd = diceO(311)
  c.save()
  c.fillStyle = wash(0, 0, w * 0.35, h, '#040914', '#0b1425', '#040c19')
  c.fillRect(0, 0, w, h)
  const unit = Math.min(w, h)
  for (let i = 0; i < 640; i++) {
    const x = rnd() * w,
      y = h * (0.9 - (0.8 * x) / w + 0.12 * sin((x / w) * 7) + (rnd() + rnd() - 1) * 0.43)
    light(
      x,
      y,
      (0.018 + rnd() * 0.22) * unit,
      ['#4784a209', '#a08cc308', '#44b5cc06', '#ef975a08'][i % 4],
    )
  }
  for (let i = 0; i < Math.min(14500, (w * h) / 170); i++) {
    const x = rnd() * w,
      y = rnd() * h,
      d = 0.28 + rnd() ** 8 * unit * 0.00145
    if (i % 152 === 0) {
      light(x, y, d * 14, '#addef777')
      star(x, y, 2.3 + d * 3.5, '#ffefcd')
    } else dot(x, y, d, i % 4 ? '#a8cfe06b' : '#ffc986ac')
  }
  const r = frame(c)
  light(-0.91, -0.71, 1.43, '#f9a1586a')
  light(0.44, 0.37, 1.9, '#2d9cdf59')
  rings(c, false)
  light(-0.709, -0.71, 0.62, '#ffab5dc5')
  light(-0.709, -0.71, 0.22, '#fff9d8')
  globe(c, r)
  rings(c, true)
  // Upper limb sunlight
  c.globalCompositeOperation = 'screen'
  light(-0.709, -0.71, 0.31, '#ffb071b0')
  light(-0.709, -0.71, 0.1, '#ffedaeb5')
  star(-0.709, -0.71, 0.085, '#fffbe0')
  c.restore()
}
function orbit(at, t, offset = 0) {
  const lane = Math.floor(at / span)
  const angle = ((at % span) * tau) / span + t * [0.009, 0.0054, 0.0035][lane] + lane * 0.8
  const d = radii[lane] + offset
  return [d * cos(angle), d * sin(angle) * inclination]
}
function visible(x, y) {
  return y >= 0 || x * x + y * y > 1.014
}
const palette = ['#ffd693', '#aeebf9', '#f5997e', '#b7fad8', '#f9e7bb', '#c5b8ff']
// Highlight the cells within each aggregate. The outer filaments trace
// recent direction, a second moving point marks the passing signal.
export function travelers(c, w, t = w.time + 1, focus = 0) {
  const { dot, star, light, line } = brushO(c)
  c.save()
  const r = frame(c),
    matrix = c.getTransform(),
    hits = []
  const px = Math.min(1.65, Math.max(1, 230 / r))
  const eclipse = 1 - w.medium.light
  if (eclipse) dot(0, 0, 12, 'rgba(3,8,22,' + 0.62 * eclipse + ')')
  for (let z = 0; z < w.medium.tablets.length; z++) {
    const note = w.medium.tablets[z]
    if (!note) continue
    const [x, y] = orbit(z * 5 + 2, t, -0.094)
    if (!visible(x, y)) continue
    const s = 0.021 * px
    line(
      [
        [x - s, y],
        [x, y - s],
        [x + s, y],
        [x, y + s],
        [x - s, y],
      ],
      note.departed ? '#ffb354' : '#071421',
      '#ffda92',
      0.005,
    )
  }
  for (let i = 0; i < w.medium.dust.length; i++) {
    const [x, y] = orbit(i, t, 0.06)
    if (visible(x, y)) dot(x, y, 0.003 + 0.006 * Math.min(1, w.medium.dust[i]), '#ffebc4a9')
  }
  for (const a of w.life) {
    const offset = 0.084 * sin(a.id * 11.332)
    const d = a.last?.direction ?? 1
    const travel = a.last ? d * Math.max(0, 1 - (t - w.time)) : 0
    const site = Math.floor(a.at / span) * span + ((a.at - travel + span) % span)
    const [x, y] = orbit(site, t, offset)
    if (!visible(x, y)) continue
    hits.push({
      id: a.id,
      x: matrix.a * x + matrix.c * y + matrix.e,
      y: matrix.b * x + matrix.d * y + matrix.f,
    })
    const s = px * (0.018 + 0.006 * Math.min(a.energy, 3))
    const hue = palette[a.cells[0].kin % palette.length]
    c.save()
    c.translate(x, y)
    if (a.id === focus) dot(0, 0, s * 3, null, '#fff5c6', 0.006)
    const [dx, dy] = orbit(Math.floor(a.at / span) * span + ((a.at + span + d) % span), t, offset)
    c.rotate(Math.atan2(dy - y, dx - x))
    c.scale(s, s)
    light(0, 0, 4.1, hue + '85')
    for (let j = -1; j <= 1; j++)
      line(
        [
          [0, 0],
          [-1.7, j + sin(a.id + t * 0.7), -2, -j, -4.3, j * 0.8],
        ],
        null,
        hue + 'ad',
        0.093,
      )
    const n = a.cells.length
    if (n > 1) dot(0, 0, 1.56, '#102444b0', hue, 0.14)
    for (let j = 0; j < n; j++) {
      const phase = (j * tau) / n + t * 0.06
      const xx = n === 1 ? 0 : 0.88 * cos(phase),
        yy = n === 1 ? 0 : 0.88 * sin(phase)
      dot(xx, yy, n === 1 ? 0.81 : 0.55, palette[a.cells[j].kin % palette.length], '#fff9e2', 0.12)
      dot(xx, yy, n === 1 ? 0.39 : 0.25, '#fffbee')
    }
    if (a.revision && w.time - a.revision.at < 2) star(0, 0, 2.3, '#ffffdc')
    c.restore()
  }
  c.restore()
  return hits
}
export function render(c, w, t = w.time + 1, focus = 0, cache) {
  if (cache) c.drawImage(cache, 0, 0, c.canvas.width, c.canvas.height)
  else firmament(c)
  return travelers(c, w, t, focus)
}
