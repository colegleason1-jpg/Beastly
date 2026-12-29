import { keel, slot } from './tide.js'
import { rimColors } from './amphion.js'

// Water, flowers and articulated goldfish drawn at the resolution of the page.
// The print uses the same paths as the moving fish, with a fixed circular spine.
const { sin, cos, PI, sqrt, pow, abs, min, max, hypot, atan2, floor, round } = Math
const tau = PI * 2
const cap = (x, l = 0, h = 1) => max(l, min(h, x))
const midnight = '#051827',
  tea = '#0d4547',
  vellum = '#fff6c8',
  goldLeaf = '#ffcf76',
  bronze = '#a96238'
function stream(seed) {
  let n = seed
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
function inks(c) {
  function stops(g, hues) {
    hues.forEach((s, i) => g.addColorStop(i / (hues.length - 1), s))
    return g
  }
  const blend = (x, y, u, v, ...colors) => stops(c.createLinearGradient(x, y, u, v), colors)
  const pool = (x, y, r, ...colors) => stops(c.createRadialGradient(x, y, 0, x, y, r), colors)
  function fill(f, s, w) {
    if (f) {
      c.fillStyle = f
      c.fill()
    }
    if (s) {
      c.strokeStyle = s
      c.lineWidth = w
    }
    if (s) c.stroke()
  }
  function trace(d, f, s, w = 1) {
    c.beginPath()
    for (let j = 0; j < d.length; j++) {
      const p = d[j]
      if (!j) c.moveTo(p[0], p[1])
      else if (p.length === 2) c.lineTo(p[0], p[1])
      else if (p.length === 4) c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    fill(f, s, w)
  }
  function circle(x, y, r, f, s, w = 1) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    fill(f, s, w)
  }
  function glow(x, y, r, hue) {
    circle(x, y, r, pool(x, y, r, hue, hue.slice(0, 7) + '00'))
  }
  function spark(x, y, r, f) {
    trace(
      [
        [x - r * 0.74, y],
        [x, y - r * 0.06, x, y - r],
        [x + r * 0.06, y, x + r * 0.74, y],
        [x, y + r * 0.06, x, y + r],
        [x - r * 0.06, y, x - r * 0.74, y],
      ],
      f,
    )
  }
  const line = (p, q, s, w = 1) => trace([p, q], null, s, w)
  return { blend, pool, trace, line, circle, spark, glow }
}
export function flower(c, x, y, r, style = 0) {
  c.save()
  c.translate(x, y)
  c.scale(r / 100, r / 100)
  const { trace, circle, glow, blend } = inks(c)
  glow(0, 0, 139, '#030e21eb')
  const chalk = style === 0
  for (let k = 0; k < 4; k++) {
    const n = [14, 12, 10, 8][k]
    for (let i = 0; i < n; i++) {
      c.save()
      c.rotate((tau * (i + k * 0.51)) / n + 0.08)
      const length = (1 - 0.175 * k) * (0.97 + 0.04 * cos(15.8 * i))
      c.scale(length, length)
      const w = 35 + k * 2
      const petal = [
        [-4, 2],
        [-w, -23, -w * 0.82, -52, 0, -104],
        [w * 0.88, -48, w, -30, 4, 2],
      ]
      const f = blend(
        0,
        -20,
        0,
        -104,
        ...(chalk
          ? ['#bd2d43', '#fc8260', '#ffe496', '#fffacf']
          : ['#6c153e', '#f14961', '#ff9681', '#ffe4aa']),
      )
      trace(petal, f, '#fbb963', 1.5)
      trace(
        [
          [0, -6],
          [-w * 0.4, -53, 0, -104],
          [-w * 0.08, -48, 0, -6],
        ],
        '#fffbd96e',
      )
      for (let j = -2; j <= 2; j++) {
        trace(
          [
            [0, -12],
            [j * 19, -47, 0, -99],
          ],
          null,
          j < 0 ? '#ffd88c96' : '#fffcd7a8',
          j === 0 ? 1.8 : 0.74,
        )
      }
      c.restore()
    }
  }
  circle(0, 0, 19, '#d76226', goldLeaf, 2)
  for (let i = 0; i < 62; i++) {
    const a = i * 2.4,
      d = sqrt(i / 62) * 22
    circle(cos(a) * d, sin(a) * d, i % 4 ? 1.7 : 2.6, i % 2 ? vellum : goldLeaf)
  }
  glow(0, 0, 45, '#ffda5f66')
  c.restore()
}
export function lily(c, x, y, r, angle) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(r / 100, r / 100)
  const { blend, trace, circle } = inks(c),
    rng = stream(123)
  circle(4, 10, 101, '#030d22a8')
  const border = [[0, 0]]
  for (let j = 0; j <= 60; j++) {
    const a = 0.08 + ((tau - 0.27) * j) / 60,
      h = 98 + 3 * sin(a * 6) + 4 * rng()
    border.push([cos(a) * h, sin(a) * h * 0.84])
  }
  border.push([0, 0])
  trace(border, blend(-40, 90, 20, -85, '#041e37', '#075154', '#3b8e72', '#98b36a'), '#77bb8a', 1.1)
  for (let j = 0; j < 22; j++) {
    const a = 0.14 + (j * (tau - 0.45)) / 21
    trace(
      [
        [0, 0],
        [cos(a - 0.1) * 37, sin(a - 0.1) * 31, cos(a) * 96, sin(a) * 80],
      ],
      null,
      '#c8db8c64',
      1.7,
    )
    for (let k = 0; k < 4; k++) {
      const d = k * 16 + 25
      trace(
        [
          [cos(a) * d, sin(a) * d * 0.85],
          [cos(a + 0.1) * (d + 13), sin(a + 0.1) * (d + 13) * 0.85],
        ],
        null,
        '#ddc97a68',
        1.2,
      )
    }
  }
  for (let j = 0; j < 5; j++) {
    const a = tau * rng(),
      u = 64 * rng(),
      d = 2 + 5 * rng(),
      v = u * cos(a),
      b = u * sin(a)
    circle(v, b, d, '#239e97', '#92e0bb', 0.75)
    circle(v - 1, b - 2, d * 0.45, vellum)
  }
  c.restore()
}
export function water(c, W, H) {
  const { pool, trace, circle, spark, glow } = inks(c)
  const rng = stream(317)
  c.fillStyle = pool(
    W * 0.48,
    H * 0.5,
    max(W, H) * 0.75,
    '#196670',
    '#063749',
    '#032038',
    '#06142b',
    '#020c1b',
  )
  c.fillRect(0, 0, W, H)
  const x0 = W / 2,
    y0 = H / 2
  for (let j = 0; j < 100; j++) {
    const x = rng() * W,
      y = rng() * H,
      d = 30 + rng() * 160
    glow(x, y, d, j % 3 ? '#17757535' : '#01062069')
  }
  for (let i = 0; i < 380; i++) {
    const d = 25 + i * 2.38
    const phase = i * 0.095 + sin(i * 0.024)
    const points = []
    for (let j = 0; j < 48; j++) {
      const a = phase + j * 0.035
      const r = d + 13 * sin(a * 5 + d * 0.022) + 4 * cos(d * 0.17 + a * 9)
      points.push([x0 + cos(a) * r, y0 + sin(a) * r])
    }
    trace(
      points,
      null,
      i % 9 === 0 ? '#92d2a932' : i % 2 ? '#4df6d414' : '#19bfc31b',
      i % 7 === 1 ? 2 : 0.76,
    )
  }
  for (let i = 0; i < 1300; i++) {
    const x = rng() * W,
      y = rng() * H,
      s = 0.35 + 2.2 * rng() ** 4
    circle(x, y, s, i % 4 ? '#78ede98c' : '#fdd788b8')
    if (i % 23 === 0) {
      spark(x, y, 2 + rng() * 8, goldLeaf)
      glow(x, y, 18, '#ffb95080')
    }
  }
  // Ferns and river grass grow from opposite corners, leaving the shoal space.
  for (const [x, y, A] of [
    [0, 0, 0.72],
    [W, H, PI + 0.6],
    [0, H, -0.54],
    [W, 0, PI - 0.55],
  ]) {
    c.save()
    c.translate(x, y)
    for (let j = 0; j < 22; j++) {
      c.save()
      const len = 70 + rng() ** 2 * 300,
        wind = (rng() - 0.5) * 145
      c.rotate(A + (rng() - 0.5) * 1.52)
      trace(
        [
          [0, 0],
          [len * 0.37, wind, len * 0.62, -wind, len, 0],
          [len * 0.62, 12 - wind, len * 0.48, wind + 31, 0, 0],
        ],
        j % 4 ? '#005250ab' : '#2d986f9f',
        '#48b79a55',
        1,
      )
      c.restore()
    }
    for (let j = 0; j < 7; j++) {
      const a = A + (rng() - 0.5) * 1.4,
        r = rng() * 177
      lily(c, r * cos(a), r * sin(a), 32 + rng() * 67, rng() * tau)
    }
    flower(c, cos(A) * 125, sin(A) * 125, 52 + 13 * rng(), 1)
    flower(c, cos(A - 0.53) * 50, sin(A - 0.53) * 50, 24 + rng() * 13, 0)
    c.restore()
  }
  for (let i = 0; i < W * 10; i++) {
    c.fillStyle = i % 2 ? '#ffe39812' : '#02193734'
    c.fillRect(rng() * W, rng() * H, 1.2, 1.2)
  }
}
const carps = [
  ['#702337', '#ed4621', '#ff8a2f', '#ffe99a'],
  ['#823048', '#ec8874', '#fff1c0', '#fffbee'],
  ['#11284e', '#168998', '#46e5c2', '#c7ffcf'],
  ['#77243d', '#e44251', '#ff775b', '#ffd98d'],
  ['#7c342c', '#db7314', '#ffbb20', '#fff4a3'],
  ['#163453', '#849fd5', '#c5e8ef', '#fffdea'],
  ['#6e1939', '#bc263e', '#fb4543', '#ffbc52'],
  ['#10334c', '#2eaea2', '#84e0b7', '#ffe6a4'],
]
function drawKoi(c, id, map, stones, beat, swish) {
  const { blend, pool, circle, trace, glow, line, spark } = inks(c)
  const [dark, medium, light, tip] = carps[id]
  const p = (s, y = 0) => map(s, y)
  const curve = (...pairs) => pairs.flatMap(([s, y]) => p(s, y))
  const dye = (s, y, u, v, ...hues) => blend(...p(s, y), ...p(u, v), ...hues)
  const side = (s) =>
    s < 16
      ? 6 + sqrt(max(0, s)) * 5.65
      : s < 47
        ? 28.5 + (s - 16) * 0.27
        : 8 + 29 * cos(min(1, (s - 47) / 135) * PI * 0.5)
  const body = []
  for (let s = 0; s <= 183; s += 3) body.push(p(s, side(s)))
  for (let s = 183; s >= 0; s -= 3) body.push(p(s, -side(s)))
  body.push(p(0, side(0)))
  c.save()
  c.translate(8, 15)
  trace(body, '#01082092')
  c.restore()
  // Long paired lobes of the caudal fin fan out behind the last vertebra.
  for (const f of [-1, 1]) {
    const l = f * (52 + 9 * swish * f)
    const t = [
      p(139, 7 * f),
      curve([188, f * 2], [196, l], [254, l * 0.84]),
      curve([212, l * 0.94], [237, 4 * f], [173, 0]),
    ]
    trace(t, dye(157, 0, 250, l, dark, medium, light + 'c8', tip + '9f'), goldLeaf, 1.25)
    for (let j = 1; j <= 10; j++) {
      const u = j / 11
      trace(
        [p(161, f * 4), curve([191, l * 0.14], [206, u * l], [192 + 57 * u, l * (0.94 * u - 0.12)])],
        null,
        tip + 'a8',
        j % 3 === 0 ? 1.6 : 0.7,
      )
    }
    // Pectoral and pelvic fins.
    for (const [start, w, len] of [
      [36, 51, 72],
      [112, 26, 47],
    ]) {
      const y = side(start) * f * 0.66
      const h = y + f * w * (1 + swish * 0.13)
      trace(
        [
          p(start, y),
          curve([start + 6, h * 0.9], [start + len * 0.4, h], [start + len, h * 1.06]),
          curve([start + len * 0.7, h * 0.58], [start + len * 0.75, y], [start + 29, 0]),
        ],
        dye(start, y, start + len, h, medium, light + 'e0', tip + 'b5'),
        goldLeaf,
        1.15,
      )
      for (let j = 0; j < 8; j++) {
        const u = j / 8
        trace(
          [
            p(start + 4 + u * 16, y),
            curve(
              [start + 17 + u * 27, h * (1 - u * 0.33)],
              [start + len - 6 - u * 8, h * (1 - u * 0.49)],
            ),
          ],
          null,
          tip + 'a8',
          0.94,
        )
      }
    }
  }
  trace(body, dye(51, -38, 51, 38, dark, medium, light, medium, dark), goldLeaf, 1.7)
  c.save()
  c.beginPath()
  c.moveTo(...body[0])
  for (const b of body) c.lineTo(...b)
  c.clip()
  const dice = stream(371 + id * 711)
  for (let i = 0; i < 11; i++) {
    const s = 40 + dice() * 120,
      y = (dice() - 0.5) * 65,
      r = 6 + dice() * 15
    circle(
      ...p(s, y),
      r,
      i % 3 === 1
        ? dark + '97'
        : i % 2
          ? tip + '9a'
          : id === 1 || id === 5
            ? '#ed3923ec'
            : medium + 'bb',
    )
  }
  // Scalloped scales, etched twice to catch the edge light.
  for (let j = 0; j < 16; j++) {
    const s = 32 + j * 9
    for (let k = -4; k < 5; k++) {
      const y = k * 9 + (j % 2) * 4.5
      if (abs(y) > side(s) + 4) continue
      trace(
        [p(s, y - 5), curve([s + 14, y], [s, y + 5])],
        j % 2 ? '#fffee022' : '#2513311e',
        tip + 'c0',
        0.87,
      )
    }
  }
  for (let j = 0; j < 120; j++) {
    const s = dice() * 181,
      y = (dice() - 0.5) * 68
    circle(...p(s, y), 0.48 + dice() ** 3 * 2.1, j % 5 ? tip + 'bc' : '#fdce6d')
  }
  c.restore()
  for (const f of [-1, 1]) {
    // Gills and whiskers.
    trace([p(35, 7 * f), curve([47, 21 * f], [37, 31 * f], [21, 30 * f])], null, dark, 2.5)
    trace([p(33, 7 * f), curve([44, 20 * f], [35, 30 * f], [20, 29 * f])], null, tip, 1.4)
    trace([p(2, 10 * f), curve([-12, 18 * f], [-1, 36 * f], [15, 37 * f])], null, goldLeaf, 1.35)
    const [x, y] = p(14, 20 * f)
    circle(x, y, 6, midnight, tip, 1.7)
    circle(x, y, 4, '#080c22', '#f59b36', 1.5)
    circle(x - 1.5, y - 1.7, 1.45, '#ffffff')
  }
  const [x, y] = p(23)
  if (id % 2) circle(x, y, 10, '#e6412e', goldLeaf, 1.15)
  spark(x, y, 9, tip)
  if (beat > 0.01) {
    glow(
      x,
      y,
      63,
      tip +
        Math.round(beat * 150)
          .toString(16)
          .padStart(2, '0'),
    )
    spark(x, y, 9 + beat * 12, vellum)
  }
  for (let j = 0; j < 18; j++) {
    const [s, v] = slot(j),
      [a, b] = p(s, v),
      q = stones[id * 18 + j]
    circle(a, b, 6.25, midnight)
    circle(a, b, 5.52, q, j === 0 ? vellum : goldLeaf, j === 0 ? 1.55 : 0.95)
  }
  if (stones[18 * id] === '#ffffed') {
    const [a, b] = p(-10)
    circle(a, b, 7, midnight, goldLeaf, 1.6)
    spark(a, b, 9, vellum)
  }
}
function altar(c, x, y, r) {
  const { circle, line, spark, glow, trace } = inks(c)
  c.save()
  c.translate(x, y)
  c.scale(r / 150, r / 150)
  glow(0, 0, 261, '#f6a23573')
  circle(0, 0, 165, null, '#dab059', 1)
  circle(0, 0, 154, null, '#dab059', 2)
  circle(0, 0, 126, '#03253799', goldLeaf, 2.1)
  for (let i = 0; i < 32; i++) {
    c.save()
    c.rotate((tau * i) / 32)
    trace(
      [
        [0, -105],
        [-17, -132, 0, -155],
        [17, -132, 0, -105],
      ],
      i % 2 ? '#027378' : '#1e5358',
      goldLeaf,
      1.1,
    )
    trace(
      [
        [0, -111],
        [0, -145],
      ],
      null,
      '#ffe5a5ad',
      1.2,
    )
    if (i % 4 === 0) {
      line([0, -154], [0, -199], goldLeaf, 1.4)
      spark(0, -184, 15, vellum)
      circle(0, -200, 3, goldLeaf)
    } else circle(0, -159, i % 2 ? 2 : 3, vellum)
    c.restore()
  }
  flower(c, 0, 0, 130, 0)
  c.restore()
}

// The square tide print carries every route twice in visible paint.
export function imprint(c, city, size) {
  c.save()
  c.scale(size / 1000, size / 1000)
  const { circle, spark, line, glow, trace } = inks(c)
  const stones = rimColors(city.start, city.edges)
  water(c, 1000, 1000)
  c.translate(500, 500)
  const rings = [495, 487, 463, 449, 436, 418, 224, 212, 158]
  for (const d of rings) circle(0, 0, d, null, d === 495 ? goldLeaf : '#d49045', d === 495 ? 3 : 1.3)
  circle(0, 0, 475, null, '#04172a', 22)
  for (let i = 0; i < 144; i++) {
    c.save()
    c.rotate((i * tau) / 144)
    trace(
      [
        [0, -485],
        [9.4, -475],
        [0, -465],
        [-9.4, -475],
        [0, -485],
      ],
      stones[i],
      goldLeaf,
      1,
    )
    line([0, -448], [0, i % 6 ? -439 : -421], goldLeaf, 0.9)
    if (i % 6 === 0) {
      spark(0, -433, 10, vellum)
      glow(0, -433, 18, '#ffc57080')
    }
    if (i % 2 === 0) circle(0, -218, i % 3 ? 1.3 : 2.7, goldLeaf)
    c.restore()
  }
  altar(c, 0, 0, 150)
  for (let i = 0; i < 8; i++) drawKoi(c, i, (s, v) => keel(i, s, v), stones, 0, 0)
  c.restore()
}
