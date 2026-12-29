import { innerBand, pigmentsOfTide } from './tide.js'
import { rimColors } from './amphion.js'

// The origin is the center of the circular print. The scene can extend
// beyond it in either direction for a wide screen or a tall phone.
const tauO = Math.PI * 2
const linen = '#fff4bf',
  leafGold = '#ffcf78',
  indigo = '#080e26'
const flowerDyes = [
  '#ff9157',
  '#ffd565',
  '#fff2ad',
  '#ffb6cb',
  '#fff5d6',
  '#f87552',
  '#74eff0',
  '#ff6992',
]
export function diceO(seed) {
  let x = seed % 2147483647 || 1
  return () => (x = (x * 16807) % 2147483647) / 2147483647
}
export function brushO(c) {
  function ink(inside, outline, weight) {
    if (inside) {
      c.fillStyle = inside
      c.fill()
    }
    if (outline) {
      c.strokeStyle = outline
      c.lineWidth = weight
      c.stroke()
    }
  }
  function line(points, f, s, w = 1) {
    c.beginPath()
    c.moveTo(...points[0])
    for (let i = 1; i < points.length; i++) {
      const p = points[i]
      if (p.length === 2) c.lineTo(...p)
      else if (p.length === 4) c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    ink(f, s, w)
  }
  function dot(x, y, r, f, s, w = 1) {
    c.beginPath()
    c.arc(x, y, r, 0, tauO)
    ink(f, s, w)
  }
  function grad(g, a) {
    a.forEach((v, i) => g.addColorStop(i / (a.length - 1), v))
    return g
  }
  const wash = (x, y, a, b, ...stops) => grad(c.createLinearGradient(x, y, a, b), stops)
  const aura = (x, y, r, ...stops) => grad(c.createRadialGradient(x, y, 0, x, y, r), stops)
  const light = (x, y, r, h) => dot(x, y, r, aura(x, y, r, h, h.slice(0, 7) + '00'))
  function star(x, y, r, f = linen) {
    line(
      [
        [x - r * 0.73, y],
        [x, y, x, y - r],
        [x, y, x + r * 0.73, y],
        [x, y, x, y + r],
        [x, y, x - r * 0.73, y],
      ],
      f,
    )
  }
  return { line, dot, wash, aura, light, star }
}
function planet(c) {
  const { line, dot, wash, light, star } = brushO(c)
  c.save()
  c.translate(0, -310)
  light(0, 0, 235, '#ef873680')
  const r = 91
  for (const a of [111, 116, 157, 163]) dot(0, 0, a, null, '#f2c57596', 1)
  for (let i = 0; i < 96; i++) {
    c.rotate(tauO / 96)
    line(
      [
        [0, -116],
        [0, i % 4 ? -121 : -140],
      ],
      null,
      '#ffde98ac',
      i % 4 ? 0.7 : 1.5,
    )
    if (i % 4 === 0) star(0, -147, i % 8 ? 5 : 10)
    if (i % 8 === 0) dot(0, -163, 3, leafGold)
  }
  c.rotate(-0.24)
  function orbit(begin) {
    for (let j = 0; j < 27; j++) {
      const size = 127 + j * 3
      c.beginPath()
      c.ellipse(0, 0, size, size * 0.17, 0, begin, begin + Math.PI)
      c.strokeStyle = j % 6 === 0 ? linen : j % 3 === 1 ? '#d58442ab' : '#fbc95f8f'
      c.lineWidth = j % 6 === 0 ? 2.1 : 1.45
      c.stroke()
    }
  }
  orbit(Math.PI)
  dot(0, 0, r, wash(0, -r, 0, r, '#fffbd6', '#ffe387', '#ec803b', '#9b3240', '#582553'))
  c.save()
  c.clip()
  const random = diceO(240)
  for (let j = 0; j < 100; j++) {
    const y = random() * r * 2 - r
    line(
      [
        [-95, y],
        [0, y + 26, 95, y],
      ],
      null,
      j % 2 ? '#8f393a45' : '#fffdd350',
      0.55 + random() * 2,
    )
  }
  c.restore()
  dot(0, 0, r, null, linen, 2)
  orbit(0)
  star(-181, 11, 16)
  light(-181, 11, 32, '#ffe18abe')
  c.restore()
}

export function blade(c, x, y, a, len, r, deep, light, spine) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(-r * 0.22, -len * 0.33, -r * 1.9, -len * 0.45, 0, -len)
  c.bezierCurveTo(r * 0.5, -len * 0.7, r * 1.4, -len * 0.18, 0, 0)
  c.fillStyle = deep
  c.fill()
  c.strokeStyle = spine
  c.lineWidth = 0.68
  c.stroke()
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(-r * 0.31, -len * 0.54, 0, -len)
  c.bezierCurveTo(r * 0.5, -len * 0.7, r * 1.4, -len * 0.18, 0, 0)
  c.fillStyle = light
  c.fill()
  c.beginPath()
  c.moveTo(0, 0)
  c.quadraticCurveTo(-r * 0.31, -len * 0.54, 0, -len)
  c.strokeStyle = spine
  c.lineWidth = 0.74
  c.stroke()
  c.restore()
}

export function frond(c, x, y, a, r, size) {
  const { line } = brushO(c)
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(size, size)
  const shade = r < 0.6 ? ['#064343', '#087575', '#f6b258'] : ['#072f40', '#13576a', '#3eaca5']
  for (let j = 0; j < 22; j++) {
    const t = j / 22,
      s = j % 2 ? 1 : -1
    blade(c, 77 * t * t, -158 * t, t * 0.72 + s * (1 - t * 0.58), 64 - 40 * t, 7.5 - t * 4, ...shade)
  }
  line(
    [
      [0, 0],
      [0, -79, 77, -158],
    ],
    null,
    leafGold,
    1.4,
  )
  c.restore()
}
export function horizon(c, w, h) {
  const { dot, line, wash, light, star } = brushO(c)
  const rng = diceO(80),
    side = w / 2,
    top = -h / 2
  c.save()
  c.fillStyle = wash(
    0,
    Math.min(-490, top),
    0,
    180,
    '#070f29',
    '#0a2149',
    '#163e5c',
    '#884465',
    '#f59b55',
    '#fff39f',
  )
  c.fillRect(-side, top, w, h)
  for (let j = 0; j < w * 0.13; j++) {
    const x = (rng() - 0.5) * w,
      y = top + rng() * (160 - top)
    light(x, y, 180 * rng() + 6, j % 3 ? '#ba7ee319' : '#88effa28')
  }
  for (let j = 0; j < w * 1.3; j++) {
    const x = (rng() - 0.5) * w,
      y = top + rng() * (130 - top)
    dot(x, y, rng() * 1.4 + 0.28, j % 3 ? '#f9f9c497' : '#febf79cb')
    if (j % 24 === 0) {
      light(x, y, 21, '#ff9e49ce')
      star(x, y, 3 + rng() * 7)
    }
  }
  for (let j = 0; j < 60; j++) {
    const x = (rng() - 0.5) * w,
      y = -290 + rng() * 400,
      L = 25 + rng() * 210
    line(
      [
        [x - L, y],
        [x, y - 6 - rng() * 25, x + L, y - 2],
        [x + L * 0.34, y + 2, x - L, y],
      ],
      j % 3 ? '#ffac7a22' : '#ffeeba48',
    )
  }
  planet(c)
  // Sand ridges recede into the pink horizon.
  for (let j = 0; j < 7; j++) {
    const y = 60 + j * 19
    const path = [[-side, 190]]
    for (let x = -side; x < side + 10; x += 7) {
      const f = Math.sin(0.008 * x + j * 2.1) + 0.4 * Math.cos(0.023 * x + j * 0.79)
      path.push([x, y - (20 - j) * f - Math.abs(x) * 0.05 + (rng() - 0.5) * (7 - j)])
    }
    path.push([side + 10, 210], [-side, 210])
    line(
      path,
      ['#b4575f', '#8f4855', '#c97049', '#8b4146', '#6e3944', '#3c2a3d', '#151c31'][j],
      '#ffe59685',
      1.3,
    )
  }
  c.fillStyle = wash(
    0,
    180,
    0,
    Math.max(500, h / 2),
    '#441e2c',
    '#291c39',
    '#0d3441',
    '#031c31',
    '#081126',
  )
  c.fillRect(-side, 180, w, h / 2 - 180)
  for (let j = 0; j < 80; j++) {
    const y = 180 + (j / 80) ** 1.25 * (h / 2 - 170)
    const p = []
    for (let x = -side; x <= side + 18; x += 17)
      p.push([x, y + Math.sin(x * 0.026 + y * 0.07) * 6 + 5 * Math.cos(y * 0.09 + x * 0.008)])
    line(p, null, j % 3 ? '#ffac4b34' : '#36c2c244', j % 8 ? 1 : 2)
  }
  for (let j = 0; j < w * 0.55; j++) {
    const x = (rng() - 0.5) * w,
      y = 180 + rng() * (h / 2 - 180)
    dot(x, y, rng() * 1.8, j % 3 ? '#ffd4749a' : '#39e1e6e0')
    if (!(j % 17)) light(x, y, 40, '#1aeded42')
  }
  for (const y of [175, 181])
    line(
      [
        [-side, y],
        [side, y],
      ],
      null,
      leafGold,
      2,
    )
  c.restore()
}

export function gardenPlan(tree) {
  const { crown, roots, key } = tree
  const rng = diceO(key)
  const both = [...crown.branches, ...roots.branches]
  const radius = Math.max(...both.map((b) => Math.max(...b.points.map((p) => Math.abs(p[0])))))
  const ratio = Math.min(0.97, 407 / radius)
  const sprigs = [],
    buds = []
  for (const under of [true, false]) {
    const branches = (under ? roots : crown).branches
    const limit = Math.max(...branches.map((b) => Math.max(...b.points.map((p) => Math.abs(p[1])))))
    const v = (under ? 236 : 426) / limit
    for (const { points, id, depth, resource } of branches) {
      const path = points.map(([x, y]) => [x * ratio, 177 + y * v])
      const leaves = []
      const wide = [33, 18, 10, 5, 2.5][depth] * (under ? 0.52 : 1)
      if (!under) {
        for (let j = 0; j < 6; j++) {
          const k = 8 + j * 3,
            [x, y] = path[k],
            [u, b] = path[k - 4]
          const angle = Math.atan2(x - u, b - y) + (j % 2 ? -1 : 1) * (0.5 + rng() * 0.93)
          leaves.push({
            x,
            y,
            angle,
            r: 23 + rng() * 33,
            size: 7 + rng() * 11,
            shade: Math.floor(rng() * 5),
            k,
          })
        }
      }
      const branch = { path, depth, wide, under, leaves, delay: rng() * 0.071 }
      sprigs.push(branch)
      if (depth === 4) {
        const [x, y] = path.at(-1)
        const pitch = (Math.floor(((x + 440) * 7) / 880) + id) % 8
        buds.push({
          x,
          y,
          under,
          pitch,
          r: (14 + rng() * 14 + resource * 7) * (under ? 0.36 : 1),
          rotation: rng() * tauO,
          delay: rng() * 0.35,
        })
      }
    }
  }
  return { sprigs, buds, key }
}
export function bloomO(c, x, y, r, a, pitch) {
  const { dot, line, star } = brushO(c)
  const petal = flowerDyes[pitch]
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.scale(r / 25, r / 25)
  for (let j = 0; j < 10; j++) {
    c.rotate(tauO / 10)
    const h = j % 2 ? 24 : 31
    line(
      [
        [0, 0],
        [-11, -8, -8, -h * 0.64, 0, -h],
        [10, -h * 0.55, 9, -7, 0, 0],
      ],
      petal,
      '#ffe8a5',
      0.88,
    )
    line(
      [
        [0, 0],
        [-4, -10, 0, -h * 0.8],
        [3, -9, 0, 0],
      ],
      pitch % 3 ? '#f34c35c9' : '#bd3751c2',
    )
  }
  dot(0, 0, 10, '#8f3134', leafGold, 1.5)
  for (let j = 0; j < 9; j++) {
    c.rotate(tauO / 9)
    dot(0, -7, 1.7, '#ffea75')
  }
  star(0, 0, 6, linen)
  c.restore()
}
const oFoliage = [
  ['#134b49', '#278965', '#bed47b'],
  ['#084448', '#12847b', '#91d29a'],
  ['#125863', '#0ba8a3', '#96ffe3'],
  ['#13394b', '#3b6e67', '#d6ad55'],
  ['#314d35', '#82aa56', '#ffd46f'],
]
function boundO(n) {
  return Math.min(1, Math.max(0, n))
}
function wood(c, points, width, under) {
  const { line } = brushO(c)
  const path = points.filter((_, i) => i % 3 === 0)
  if (path.at(-1) !== points.at(-1)) path.push(points.at(-1))
  const [x, y] = path.at(-1)
  const p = [path[0]]
  for (let j = 1; j < path.length - 1; j++) {
    const [a, b] = path[j],
      [u, v] = path[j + 1]
    p.push([a, b, (a + u) / 2, (b + v) / 2])
  }
  p.push([x, y])
  line(p, null, under ? '#c06b34' : '#271627', width + 2)
  line(p, null, under ? '#ffcb72' : '#7c3c2f', width)
  line(p, null, under ? '#fffdbb' : '#f5ac4a', width * 0.36)
  if (width > 8) {
    for (const side of [-1, 1]) {
      const q = p.map((pt) => pt.map((x, i) => (i % 2 ? x : x + width * 0.32 * side)))
      line(q, null, side === 1 ? '#451a33' : '#ffe295', width * 0.072)
    }
  }
}
export function canopy(c, plan, stage = 1) {
  const { line, dot, light, star } = brushO(c)
  const rng = diceO(70)
  c.save()
  c.lineCap = c.lineJoin = 'round'
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const f = boundO((stage - 0.26 - j * 0.056) * 3.1)
      const x = sign * (460 - j * 57),
        y = 181 + rng() * 14,
        a = sign * (rng() - 0.28) * 1.2,
        l = 0.36 + rng() * 0.66
      const dye = rng()
      if (f) frond(c, x, y, a, dye, l * f)
    }
  }
  for (const { under, depth, path, wide, leaves, delay } of plan.sprigs) {
    const f = boundO((stage + 0.08 - depth * 0.133 - delay) * 5.8)
    if (f === 0) continue
    const stop = Math.min(25, 1 + Math.ceil(24 * f))
    wood(c, path.slice(0, stop), wide, under)
    for (const { x, y, angle, r, size, shade, k } of leaves)
      if (k < stop && f > 0.3) blade(c, x, y, angle, r * f, size * f, ...oFoliage[shade])
  }
  for (const { x, y, r, pitch, under, rotation, delay } of plan.buds) {
    const f = boundO((stage - 0.51 - delay) * 7.4)
    if (f <= 0) continue
    if (under) {
      light(x, y, 43 * f, '#20f7deb8')
      dot(x, y, r * f, '#10bbc8', linen, 1.6)
      star(x, y, r * f * 1.45)
    } else {
      if (pitch % 3 === 0) {
        const l = (48 + rotation * 5) * f
        line(
          [
            [x, y],
            [x, y + l],
          ],
          null,
          leafGold,
          1.5,
        )
        dot(x, y + l, 6 * f, '#ec6e34', linen, 1)
        star(x, y + l, 7 * f)
      }
      bloomO(c, x, y, r * f, rotation, pitch)
    }
  }
  light(0, 177, 100, '#ff8926dc')
  dot(0, 177, 28, '#77283e', leafGold, 3)
  dot(0, 177, 22, '#e35f2f', linen, 1.3)
  star(0, 177, 24)
  c.restore()
}

export function treeRing(c, season, size) {
  const { fruit, song, tree } = season
  const band = innerBand(song),
    rim = rimColors(fruit.start, fruit.edges)
  const { dot, line, star, light, wash } = brushO(c)
  c.save()
  c.scale(size / 1000, size / 1000)
  c.translate(500, 500)
  c.fillStyle = wash(0, -500, 0, 500, '#122444', '#082438', '#031329')
  c.fillRect(-500, -500, 1000, 1000)
  const rng = diceO(319)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate((i * tauO) / 4)
    c.translate(-495, -495)
    for (let j = 0; j < 9; j++) {
      frond(c, 0, 0, 1.12 + j * 0.246, rng(), 0.42 + rng() * 0.75)
    }
    bloomO(c, 72, 72, 48, 0.08, 2)
    bloomO(c, 24, 26, 24, 0.5, 3)
    c.restore()
  }
  c.save()
  c.beginPath()
  c.arc(0, 0, 355, 0, tauO)
  c.clip()
  c.scale(0.73, 0.73)
  horizon(c, 1000, 1000)
  canopy(c, gardenPlan(tree))
  c.restore()
  for (const r of [355, 359, 461, 486, 495])
    dot(0, 0, r, null, leafGold, r === 495 ? 3 : r === 355 ? 2.4 : 1.15)
  for (let i = 0; i < 144; i++) {
    c.save()
    c.rotate((i * tauO) / 144)
    line(
      [
        [0, -485],
        [9.4, -475],
        [0, -465],
        [-9.4, -475],
        [0, -485],
      ],
      rim[i],
      leafGold,
      1.1,
    )
    c.restore()
  }
  for (let i = 0; i < 48; i++) {
    c.save()
    c.rotate((i * tauO) / 48)
    line(
      [
        [0, -358],
        [0, -460],
      ],
      null,
      '#eda94c',
      0.9,
    )
    for (const side of [-1, 1]) {
      line(
        [
          [0, -359],
          [side * 29, -388, side * 29, -432, 0, -460],
        ],
        null,
        i % 4 ? '#55999e' : '#d4a458',
        1,
      )
      star(18 * side, -410, i % 4 ? 3 : 6, leafGold)
    }
    for (let j = 0; j < 5; j++) {
      const color = band[i * 5 + j],
        y = -370 - j * 20
      if (color > 0) light(0, y, 16, pigmentsOfTide[color] + 'a2')
      dot(
        0,
        y,
        j === 4 ? 7 : 8.25,
        pigmentsOfTide[color],
        j === 4 ? '#c79356' : color ? linen : '#669ba4',
        1,
      )
    }
    c.restore()
  }
  c.restore()
}
