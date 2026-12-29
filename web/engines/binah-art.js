import { plots, encode, restore, growth, predict } from './binah.js'
import { brushO, diceO } from './orpheus-art.js'

const pi = Math.PI,
  turn = 2 * pi
const { sin, cos } = Math
const gold = '#efb769',
  paper = '#fff3c5',
  night = '#100e2c',
  ink = '#0a1127'
const pigments = ['#263151', '#56e6cc', '#ff785d', '#ffe38d']
const clamp = (x) => Math.max(0, Math.min(1, x))
const arc = (c, x, y, r, a, b, color, width = 1) => {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}
function sky(c) {
  const { light, line, dot, star, wash, aura } = brushO(c),
    r = diceO(198803)
  c.fillStyle = wash(0, 30, 0, 585, '#070e27', '#231d49', '#703761', '#dd6d67', '#ffca78', '#ffdfa0')
  c.fillRect(0, 0, 1000, 1000)
  light(500, 371, 450, '#ffa14172')
  for (let i = 0; i < 1850; i++) {
    const x = r() * 1000,
      y = r() * 470
    dot(x, y, r() ** 3 * 1.65 + 0.35, i % 4 === 0 ? '#96ffe78a' : '#fff2c78e')
    if (i % 51 === 0) {
      light(x, y, 18, '#ffc58066')
      star(x, y, 2 + r() * 6)
    }
  }
  // A vault of graduated brass arcs.
  for (const radius of [183, 189, 247, 339, 347, 419]) {
    arc(c, 500, 221, radius, -pi, pi, '#ffcb795f', 1)
  }
  for (let i = 0; i < 180; i++) {
    const a = (turn * i) / 180,
      p = (d) => [500 + cos(a) * d, 221 + sin(a) * d]
    line([p(191), p(i % 5 === 0 ? 207 : 197)], null, '#ffcb85ad', 1.2)
    if (i % 15 === 0) star(...p(215), 6, gold)
    if (i % 10 === 0) dot(...p(247), 3.5, gold)
  }
  for (let i = 0; i < 2; i++) {
    c.save()
    if (i) {
      c.translate(1000, 0)
      c.scale(-1, 1)
    }
    for (let j = 0; j < 6; j++) {
      const x = 88 + j * 33,
        y = 120 + 76 * sin(j * 1.35 + 2) + j * 13
      line(
        [
          [x, 45],
          [x, y - 10],
        ],
        null,
        '#fbcf917a',
      )
      star(x, y, j % 2 ? 7 : 12, paper)
      light(x, y, 19, '#ffda8677')
    }
    c.restore()
  }
  c.save()
  c.translate(500, 221)
  c.rotate(-0.29)
  light(0, 0, 180, '#ff9575c0')
  // Saturn's bands are clipped to the disk. The far rings pass behind it.
  function rings(far) {
    for (let j = 0; j < 56; j++) {
      if (j > 37 && j < 44) continue
      c.beginPath()
      const d = 147 + j * 1.92
      c.ellipse(0, 0, d, d * 0.227, 0, far ? pi : 0, far ? turn : pi)
      c.strokeStyle = j % 7 === 0 ? paper : j % 4 === 0 ? '#e8986eb3' : j % 2 ? '#ffc98393' : '#ffedb744'
      c.lineWidth = j % 11 === 0 ? 3 : 0.9
      c.stroke()
    }
  }
  rings(true)
  dot(0, 0, 112, wash(0, -115, 0, 115, '#ffed9b', '#ffb75b', '#ff7562', '#cd4366', '#762553'))
  c.save()
  c.beginPath()
  c.arc(0, 0, 112, 0, turn)
  c.clip()
  for (let j = 0; j < 68; j++) {
    const y = j * 3.8 - 130
    line(
      [
        [-145, y],
        [0, y + 36, 145, y],
      ],
      null,
      j % 2 ? '#fff6c539' : '#a535482f',
      0.6 + r() * 5,
    )
  }
  dot(0, 0, 114, aura(-52, -71, 205, '#fffbb38c', '#ffd55600', '#51154465', '#1b163ba8'))
  c.restore()
  arc(c, 0, 0, 112, 0, turn, '#ffe99f', 1.8)
  rings(false)
  star(-186, 27, 13, paper)
  light(-186, 27, 21, '#fff6b8a0')
  c.restore()
  // A winding river catches the last reflected light.
  for (let j = 0; j < 5; j++) {
    const y = 332 + j * 32,
      pts = [[0, 660]]
    for (let x = 0; x < 1010; x += 6) {
      const fold = 22 * sin(x * 0.023 + j * 5) + 10 * sin(x * 0.071) + 15 * r()
      pts.push([x, y + fold + 62 * sin(x * 0.006 - 1.4 - j * 0.14) - Math.abs(x - 500) * 0.083])
    }
    pts.push([1008, 660])
    line(pts, ['#b15d67', '#884469', '#57325a', '#30224f', '#231f44'][j], '#ffbb7994', 1)
  }
  c.fillStyle = wash(0, 521, 0, 676, '#ffb36b', '#9b516e', '#434469', '#186470')
  c.fillRect(0, 521, 1000, 181)
  for (let i = 0; i < 740; i++) {
    const x = 500 + (r() - 0.5) * r() * 880,
      y = 522 + r() * 150
    line(
      [
        [x, y],
        [x + 2 + r() * 28, y],
      ],
      null,
      i % 2 ? '#ffe88f8e' : '#fff0aa4d',
      1 + r() * 2,
    )
  }
}
function position(i, w) {
  const x = 91 + i * (818 / (plots - 1))
  const y = 642 + 24 * sin(i * 0.74) + 16 * cos(i * 1.4) + (i % 3 === 0 ? -13 : 10)
  const height = [175, 253, 312, 202, 331, 214, 157, 238, 178, 293, 343, 206, 309, 232, 170][i]
  return [x, y, height * (0.92 + 0.012 * w.song.filter(Boolean).length ** 0.5)]
}
export function plotAt(x) {
  return Math.max(0, Math.min(plots - 1, Math.round(((x - 91) * (plots - 1)) / 818)))
}

function ground(c, w) {
  const { line, light, dot, wash } = brushO(c)
  const r = diceO(924)
  const edge = (x) => 586 + 23 * sin(x * 0.013 - 1.15) + 11 * cos(x * 0.025)
  const pts = [[0, 1000]]
  for (let x = 0; x <= 1000; x += 4) pts.push([x, edge(x) + r() * 7])
  pts.push([1000, 1000])
  line(pts, wash(0, 580, 0, 1000, '#173543', '#0b2934', '#0a1829', '#0a0e24'), '#f3b067', 2)
  light(501, 817, 350, '#19646757')
  for (let j = 0; j < 26; j++) {
    const band = []
    for (let x = 0; x <= 1000; x += 5)
      band.push([
        x,
        695 + j * 13 + 14 * sin(x * 0.017 + j * 0.17) + 16 * cos(x * 0.008 + j * 0.4) + r() * 4,
      ])
    line(band, null, j % 5 === 0 ? '#be7a495f' : '#6ba6ab21', j % 6 === 0 ? 1.9 : 1)
  }
  for (let i = 0; i < 2800; i++) {
    const x = r() * 1000,
      y = edge(x) + r() * 430
    dot(x, y, r() ** 2 * 2 + 0.3, i % 2 ? '#79fddd4a' : '#ffbd6347')
  }
  for (let j = 0; j < 520; j++) {
    const x = r() * 1000,
      y = edge(x) + r() * 95
    const l = r() * 22 + 6
    line(
      [
        [x, y],
        [x - 4, y - 9, x + l * 0.32, y - l],
        [x + 3, y - l * 0.4, x, y],
      ],
      j % 3 ? '#318177' : '#578b65',
      '#b7bd6380',
      0.8,
    )
    if (j % 4 === 0) dot(x + l * 0.32, y - l, 1.6, r() > 0.4 ? paper : gold)
  }
  // Fine capillaries between neighboring trees.
  for (let i = 0; i < plots; i++) {
    const [x, y] = position(i, w)
    for (let j = 0; j < 11; j++) {
      const d = (r() - 0.5) * 212
      const end = y + 80 + r() * 177
      const path = [
        [x, y],
        [x - r() * 66, y + 79, x + d * 1.3, end - 100, x + d, end],
      ]
      line(path, null, j % 3 === 0 ? '#fab75875' : '#6dccb460', 0.65 + r())
      dot(x + d, end, 1.4, '#b2ffe276')
    }
  }
}

function branch(c, tree, h, bare) {
  const r = diceO((tree.id + 3) * 83 + tree.family * 97)
  const { dot, line, light } = brushO(c)
  const hue = tree.hue,
    leaf = (v, l) => 'hsl(' + ((hue * 0.32 + 110 + v) % 360) + ' 55% ' + l + '%)'
  const color = (v, l) => 'hsl(' + ((hue + v + 360) % 360) + ' 79% ' + l + '%)'
  const open = 0.92
  function rosette(x, y, scale) {
    c.save()
    c.translate(x, y)
    c.rotate(r() * turn)
    c.scale(scale, scale)
    const petals = 5 + (tree.family % 4)
    for (let j = 0; j < petals; j++) {
      c.rotate(turn / petals)
      line(
        [
          [0, 1],
          [-6, -4, -4, -10, 0, -14],
          [4, -10, 6, -5, 0, 1],
        ],
        color(2, 55),
        color(12, 82),
        0.8,
      )
      line(
        [
          [0, -2],
          [0, -9],
        ],
        null,
        paper,
        0.6,
      )
    }
    dot(0, 0, 4.4, gold, paper, 0.9)
    dot(0, 0, 2.1, '#642042')
    c.restore()
  }
  function twig(x, y, a, length, thick, depth) {
    const X = x + length * sin(a),
      Y = y - length * cos(a)
    const bend = (r() - 0.5) * length * 0.39
    const cx = (x + X) * 0.5 + bend,
      cy = (y + Y) * 0.5
    const b = [
      [x, y],
      [cx, cy, X, Y],
    ]
    line(b, null, bare ? '#331d2b' : '#322138', thick + 2.4)
    line(b, null, bare ? '#a3554c' : depth < 2 ? '#d5be72' : '#b58456', thick)
    if (depth > 1)
      line(
        [
          [x - thick * 0.22, y],
          [cx - thick * 0.22, cy, X - thick * 0.22, Y],
        ],
        null,
        '#ffd677a8',
        thick * 0.18,
      )
    if (depth > 0) {
      const spread = 0.33 + r() * 0.45
      const grow = length * (0.68 + 0.08 * r())
      twig(X, Y, a * 0.53 - spread, grow, thick * 0.58, depth - 1)
      twig(X, Y, a * 0.52 + spread, grow * (0.88 + 0.24 * r()), thick * 0.56, depth - 1)
      if (depth === 3) twig(X, Y, a * 0.42 + 0.1, length * 0.82, thick * 0.65, depth - 1)
      return
    }
    if (bare) return
    for (let j = 0; j < 7; j++) {
      const angle = j * 2.4 + 0.27 * r()
      const l = (14 + r() * 17) * open
      c.save()
      c.translate(X, Y)
      c.rotate(angle)
      const width = l * (0.22 + 0.15 * r())
      line(
        [
          [0, 0],
          [-width, -l * 0.28, -width, -l * 0.62, 0, -l],
          [width, -l * 0.68, width, -l * 0.29, 0, 0],
        ],
        leaf(r() * 40 - 22, 22 + r() * 19),
        '#e5d98488',
        0.8,
      )
      line(
        [
          [0, 0],
          [0, -l * 0.86],
        ],
        null,
        '#d5ffb686',
        0.8,
      )
      c.restore()
    }
    if (r() < 0.48) rosette(X + 2, Y - 5, 0.53 + r() * 0.56)
    else dot(X, Y, 2.8, gold, paper, 0.6)
  }
  c.lineCap = 'round'
  const lean = (r() - 0.5) * 0.36
  const style = tree.family % 3
  const l = h * (style === 0 ? 0.34 : style === 1 ? 0.32 : 0.305)
  for (let k = 0; k < 2; k++) {
    const direction = k * 2 - 1
    for (let j = 0; j < 5; j++) {
      const dx = direction * (25 + r() * 72),
        dy = 55 + r() * 127
      line(
        [
          [0, -21],
          [dx * 0.14, dy * 0.7, dx, dy * 0.33, dx, dy],
        ],
        null,
        bare ? '#8a5443' : '#edb36986',
        1.1 + r() * 2.1,
      )
    }
  }
  twig(0, 0, lean, l, 8 + h / 48, 4)
  if (!bare) {
    light(0, 0, 28, '#ffcb5882')
    dot(0, 0, 5, gold, paper, 1)
  }
}

// Cache only the current garden's sky and one botanical drawing per plot.
// The engine and print path can be used without caching.
export function backdrop(c, w) {
  sky(c)
  ground(c, w)
}
export function cacheGarden(canvas, w) {
  const create = (a, b) => {
    const surface = canvas.ownerDocument.createElement('canvas')
    surface.width = a
    surface.height = b
    return surface.getContext('2d')
  }
  const bg = create(1000, 1000)
  backdrop(bg, w)
  return { bg: bg.canvas, trees: [], create }
}

function flame(c, x, y, t, age, seed) {
  const { line, light, dot } = brushO(c)
  const r = diceO(55 + seed * 81)
  const strength = clamp(1 - age / 5)
  c.save()
  c.globalAlpha = strength
  light(x, y - 60, 160, '#ff6924ea')
  for (let i = 0; i < 21; i++) {
    const phase = r() * 7 + t * 7
    const dx = x + 88 * (r() - 0.5)
    const l = (33 + 130 * r()) * (0.8 + 0.3 * cos(phase)) * strength
    const b = 14 * sin(phase)
    line(
      [
        [dx - 11, y],
        [dx - 25, y - l * 0.4, dx + b, y - l * 0.58, dx + b + 2, y - l],
        [dx + 17, y - l * 0.42, dx + 28, y, dx - 11, y],
      ],
      i % 3 ? '#ff7821ac' : '#ffd452c0',
    )
    line(
      [
        [dx, y],
        [dx - 12, y - 9, dx + 2, y - l * 0.48],
        [dx + 9, y, dx, y],
      ],
      '#fff49e',
    )
    const f = (t * 0.72 + r()) % 1
    dot(dx + 37 * sin(phase * 0.34), y - 262 * f, 3 * (1 - f) + 0.5, paper)
  }
  c.restore()
}

function life(c, w, t, f, focus, cache) {
  const { light, dot, line, star } = brushO(c)
  const drawOrder = Array.from({ length: plots }, (_, i) => i).sort(
    (i, j) => position(i, w)[1] - position(j, w)[1],
  )
  for (const i of drawOrder) {
    const [x, y, h] = position(i, w),
      s = w.sites[i]
    const tree = s.tree || s.ghost
    if (!tree) continue
    const dead = !s.tree
    const age = dead ? w.time - s.ghost.at + f : 0
    if (dead && age >= 9) continue
    const height = dead ? 1 : Math.max(0.045, growth({ ...tree, age: tree.age + f }))
    const aperture = dead ? 1 : 0.91 + 0.16 * predict(tree.weights, w.rain)
    c.save()
    c.translate(x, y)
    c.rotate(0.015 * sin(t * 1.8 + i) + 0.023 * sin(t * 1.13 + x * 0.003))
    if (dead) c.globalAlpha = clamp(1 - age / 9)
    const size = height * (1 + 0.004 * sin(t * 2 + i))
    c.scale(Math.min(1, size * 1.12) * aperture, size)
    if (cache) {
      // Relatively expensive branches are re-inked only on a change of form.
      const key = tree.id + ':' + dead
      if (cache.trees[i]?.key !== key) {
        const pen = cache.create(426, 642)
        pen.translate(213, 447)
        branch(pen, tree, h, dead)
        cache.trees[i] = { key, canvas: pen.canvas }
      }
      c.drawImage(cache.trees[i].canvas, -213, -447)
    } else branch(c, tree, h, dead)
    c.restore()
  }
  for (let i = 0; i < plots; i++) {
    const [x, y] = position(i, w),
      site = w.sites[i],
      tree = site.tree
    const amount = site.soil
    const y0 = 806 + 27 * sin(i * 1.71)
    light(x, y0, 49 + 42 * amount, '#4bffdd52')
    for (let j = 0; j < 3; j++) {
      const dir = j - 1
      const X = x + dir * 38,
        Y = y0 + dir * 17
      const stem = [
        [x, y],
        [x + dir * 22, y + 67, X - 30 * dir, Y - 35, X, Y],
      ]
      line(stem, null, amount > 0.48 ? '#7adcc68e' : '#daa34c78', 1.1 + amount * 1.8)
      const p = (t * 0.28 + i * 0.17 + j * 0.15) % 1
      const b = tree ? 1 - p : p,
        a = 1 - b
      dot(
        x * a * a * a + 3 * (x + dir * 22) * a * a * b + 3 * (X - 30 * dir) * a * b * b + X * b ** 3,
        y * a ** 3 + 3 * (y + 67) * a * a * b + 3 * (Y - 35) * a * b * b + Y * b ** 3,
        1.5 + 2 * amount,
        '#b6f8cd',
      )
    }
    const rr = 5 + 12 * amount
    dot(x, y0, rr + 5, ink, '#eed07885', 1)
    dot(x, y0, rr, '#1c5659', '#9be9c5', 1)
    star(x, y0, rr * 0.8, paper)
    for (let j = 0; j < site.bank.length; j++) {
      const a = j * 1.57 + 0.6
      dot(x + cos(a) * (rr + 6), y0 + sin(a) * (rr + 6), 3.5, '#ffbd59', paper, 0.8)
    }
    if (tree && w.time - tree.lastSeed < 2) {
      const p = (w.time - tree.lastSeed + f) * 0.5
      const yy = y - 95 - 110 * p
      light(x, yy, 35, '#ffd3539a')
      star(x, yy, 12 * (1 - p) + 3)
    }
    if (w.time - site.ash < 5) flame(c, x, y, t, w.time - site.ash + f, i)
    if (focus === i) {
      arc(c, x, y0, 31, 0, turn, paper, 2)
      arc(c, x, y0, 34, 0, turn, gold, 1)
      line(
        [
          [x - 8, y0 + 44],
          [x, y0 + 35],
          [x + 8, y0 + 44],
        ],
        null,
        paper,
        2,
      )
      arc(c, x, y, 15, 0, turn, paper, 2)
      light(x, y, 44, '#fff1a67a')
    }
  }
  for (let i = 0; i < 88; i++) {
    const x = 500 + 420 * sin(i * 68.5) + sin(t * 0.31 + i * 4) * 27
    const y = 529 + 145 * sin(i * 4.5 + t * 0.43)
    const a = 0.5 + 0.5 * sin(i * 63 + t * 1.5)
    light(x, y, 12 * a, '#fff67870')
    dot(x, y, 1.55 * a + 0.44, '#fffcc6')
  }
  for (let j = 0; j < Math.round(60 * w.rain); j++) {
    const x = 54 + ((j * 271.725 + t * 32) % 885),
      y = 87 + ((j * 153.05 + t * 188) % 548)
    line(
      [
        [x, y],
        [x - 1, y + 6 + w.rain * 8],
      ],
      null,
      '#bbf5fd61',
      1.15,
    )
  }
  for (let k = 0; k < w.history.length; k++) {
    const h = w.history[k],
      x = 124 + 16 * k
    const size = 2 + (26 * h.biomass) / plots
    line(
      [
        [x, 908 - size],
        [x, 908 + size * 0.38],
      ],
      null,
      '#77d7b1',
      4,
    )
    dot(x, 908 - size, 2.1, paper)
  }
  line(
    [
      [108, 908],
      [886, 908],
    ],
    null,
    '#edba735e',
    1.2,
  )
}
function frame(c) {
  const { line, dot, star } = brushO(c)
  for (const d of [42, 47]) {
    c.strokeStyle = d === 42 ? gold : '#e5b66392'
    c.lineWidth = 1.4
    c.strokeRect(d, d, 1000 - 2 * d, 1000 - 2 * d)
  }
  c.save()
  c.translate(500, 500)
  for (let i = 0; i < 4; i++) {
    c.rotate(pi / 2)
    line(
      [
        [-458, -356],
        [-455, -450, -404, -456, -356, -458],
        [-458, -458],
        [-458, -356],
      ],
      night,
      gold,
      2,
    )
    dot(-430, -430, 25, night, gold, 1.3)
    star(-430, -430, 21)
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3
      dot(-430 + cos(a) * 31, -430 + sin(a) * 31, 2.45, gold)
    }
  }
  c.restore()
}
export function scene(c, w, t = w.time * 0.4, f = 0, focus = -1, cache) {
  if (cache) c.drawImage(cache.bg, 0, 0)
  else backdrop(c, w)
  life(c, w, t, f, focus, cache)
  frame(c)
}

// Two rows of colored tiles per side carry every cause needed to replay
// the world. Sampling uses only the visible image. No PNG metadata.
function tile(i) {
  const side = Math.floor(i / 144),
    j = i % 144,
    x = 56.25 + (j % 72) * 12.5,
    y = j < 72 ? 14 : 29
  return [
    [x, y],
    [1000 - y, x],
    [1000 - x, 1000 - y],
    [y, 1000 - x],
  ][side]
}
function mask(i) {
  return (i * 3 + Math.floor(i / 5) + Math.floor(i / 29)) % 4
}
export function tapestry(c, w) {
  scene(c, w)
  const data = encode(w),
    { dot, star } = brushO(c)
  c.save()
  c.translate(500, 500)
  for (let i = 0; i < 4; i++) {
    c.rotate(pi / 2)
    c.fillStyle = '#100e29'
    c.fillRect(-500, -500, 1000, 41)
    c.strokeStyle = '#ebc47e'
    c.lineWidth = 1.4
    c.strokeRect(-498, -498, 996, 996)
  }
  c.restore()
  for (const x of [24, 976])
    for (const y of [24, 976]) {
      dot(x, y, 17, night, gold, 1)
      star(x, y, 14, paper)
    }
  for (let i = 0; i < 576; i++) {
    const [x, y] = tile(i),
      symbol = ((data[i >> 2] >> ((i % 4) * 2)) & 3) ^ mask(i)
    c.beginPath()
    c.roundRect(x - 5.4, y - 6, 10.8, 12, 3)
    c.fillStyle = pigments[symbol]
    c.fill()
    c.strokeStyle = '#ffc57a90'
    c.lineWidth = 0.6
    c.stroke()
  }
}
export function readTapestry({ data, width, height }) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 400 ||
    height < 400 ||
    width > 4096 ||
    height > 4096 ||
    Math.abs(width - height) > 3 ||
    data?.length !== width * height * 4
  )
    throw Error('Use an uncropped square print, at least 400 pixels wide.')
  const bytes = new Uint8Array(144)
  const palette = pigments.map((s) => [1, 3, 5].map((j) => parseInt(s.slice(j, j + 2), 16)))
  for (let i = 0; i < 576; i++) {
    const [x, y] = tile(i)
    const offset = (Math.floor((y * height) / 1000) * width + Math.floor((x * width) / 1000)) * 4
    const ds = palette.map((rgb) => rgb.reduce((sum, n, j) => sum + (n - data[offset + j]) ** 2, 0))
    const k = ds.indexOf(Math.min(...ds))
    bytes[i >> 2] |= (k ^ mask(i)) << ((i % 4) * 2)
  }
  return restore(bytes)
}
