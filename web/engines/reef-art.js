// Each shard is one surviving pane, each creature one member of the frame.
// Draw into a 1200 × 720 plane. The background can be shared between replays.
import { brushO, diceO } from './orpheus-art.js'
import { sectors, lifetime } from './reef.js'
const { sin, cos, PI } = Math
export const dyes = ['#ffd18a', '#78efdb', '#c5afff']
const floor = (x) => 625 + 36 * sin(x * 0.008 + 3.2) + 17 * cos(x * 0.028) - 64 * ((x - 600) / 600) ** 2
function space(c) {
  c.save()
  c.scale(c.canvas.width / 1200, c.canvas.height / 720)
}
export function seascape(c, seed) {
  space(c)
  const { dot, star, light, line, wash } = brushO(c),
    r = diceO(124 + (seed % 1000000))
  c.fillStyle = wash(0, 0, 0, 720, '#060f20', '#173658', '#397a88', '#123049', '#03121f')
  c.fillRect(0, 0, 1200, 720)
  light(659, 255, 444, '#fcc38c76')
  for (let i = 0; i < 860; i++) {
    const x = r() * 1200,
      y = r() * 690
    light(x, y, 12 + r() * 120, ['#5ffadd08', '#ffcab508', '#cd9eff08'][i % 3])
  }
  // A submerged vault and a small moon at its limb.
  for (let i = 0; i < 1700; i++) {
    const x = r() * 1200,
      y = r() * 640
    const d = r() ** 8 * 1.75 + 0.3
    dot(x, y, d, i % 4 ? '#cefbffc9' : '#fee0acc2')
    if (i % 80 === 1) {
      star(x, y, 4.8 + d, '#fff1ce')
      light(x, y, 25, '#abefff64')
    }
  }
  for (let i = 0; i < 9; i++) {
    const v = i / 8
    line(
      [
        [-150, 207 + v * 40],
        [441, 330 + v * 38, 740, 95 - v * 47, 1450, 61 + v * 110],
      ],
      null,
      '#9ae4f445',
      0.75,
    )
  }
  light(633, 189, 217, '#ffd08ad9')
  light(633, 189, 113, '#ffdd98')
  dot(633, 189, 84, wash(0, 105, 0, 270, '#fffad6', '#ffdc9e', '#fb9b5a'))
  c.save()
  c.beginPath()
  c.arc(633, 189, 84, 0, PI * 2)
  c.clip()
  for (let i = 0; i < 220; i++) {
    const y = 102 + r() * 175
    line(
      [
        [514, y],
        [781, y - r() * 28],
      ],
      null,
      r() > 0.42 ? '#fffbd22a' : '#eb917520',
      1.3 * r(),
    )
  }
  c.restore()
  dot(650, 178, 78, wash(0, 110, 0, 260, '#101d33', '#214659', '#c07a58'), '#ffefc5a1', 1.3)
  for (const rad of [104, 110, 135, 136]) {
    dot(633, 189, rad, null, '#ffe9ad73', 0.9)
  }
  star(561, 151, 23)
  light(561, 151, 54, '#ffdfa2dd')
  dot(784, 98, 12, '#ffc87f')
  dot(789, 96, 11, '#32475b')
  // Shafts of sunlight. A silent range below the surface.
  for (let i = 0; i < 94; i++) {
    const x = 545 + r() * 185
    const dx = 3.3 * (x - 659) + r() * 70
    line(
      [
        [x, 192],
        [x + dx, 660],
        [x + dx + r() * 55, 660],
        [x + 1, 192],
      ],
      wash(0, 184, 0, 660, '#ffedb300', '#fff9cc0d', '#abf7fb06'),
    )
  }
  for (let k = 0; k < 5; k++) {
    const points = [[0, 720]]
    let h = 0
    for (let x = 0; x <= 1200; x += 4) {
      h = 0.9 * h + r() * 16 - 8
      const y =
        440 + 46 * k + sin(x * 0.012 + k) * 34 + cos(x * 0.04 - k) * 9 + h - 135 * ((x - 600) / 600) ** 2
      points.push([x, y])
    }
    points.push([1200, 720])
    line(points, ['#37728464', '#2a577373', '#154662b9', '#112e4a', '#081a30'][k], '#a7f5df31', 1)
  }
  for (let i = 0; i < 8500; i++) {
    const x = r() * 1200,
      y = 340 + r() ** 0.58 * 380
    dot(x, y, r() * 1.6, i % 3 ? '#a5d9e62d' : '#fceabe36')
  }
  c.restore()
}
function pane(c, seed, age, index, amount, marked) {
  const { line, dot, light } = brushO(c)
  const rng = diceO((seed % 993089) + 122)
  const t = rng(),
    height = (55 + 235 * t) * (1 - (0.37 * age) / lifetime)
  const width = 6 + rng() * 19
  c.save()
  c.translate((index / (amount || 1) - 0.5) * 42, 0)
  c.rotate((rng() - 0.5) * 0.71)
  c.globalAlpha = 1 - age / (lifetime + 3)
  const [x, y] = [width * 0.43, -height]
  const color = marked ? '#ffdc82' : rng() > 0.49 ? '#83fdea' : '#a7d9ff'
  const mid = -height * 0.71
  const a = [0, 0],
    b = [-width, mid],
    top = [x, y],
    right = [width, mid - 12],
    glint = [width * 0.16, mid + 17]
  line([a, b, top, right, a], marked ? '#b97732ce' : '#0c446499', color + 'aa', 1.15)
  line([a, b, glint, a], color + '52', color + 'bf', 0.74)
  line([b, top, glint, b], color + '83', color + '8a', 0.75)
  line([top, right, glint, top], color + '42', color + '99', 0.9)
  line([glint, right, a], color + '22', color + '77', 0.7)
  for (let j = 0; j < 9; j++) {
    const u = (j + 1) / 13
    line(
      [
        [-width * u, mid * u],
        [width * u * 0.33, mid * u - 9],
      ],
      null,
      color + '70',
      0.7,
    )
  }
  light(x, y, marked ? 51 : 23, color + '8c')
  dot(x, y, marked ? 4 : 1.8, '#fffdcd')
  c.restore()
}
function creature(c, a, g) {
  const { dot, light, line } = brushO(c)
  const color = dyes[a.form]
  c.save()
  c.rotate(0.52 * sin(g * 0.19 + a.key))
  light(0, 0, 34, color + '88')
  if (a.form === 0) {
    for (const d of [-1, 1]) {
      c.save()
      c.scale(d, 1)
      line(
        [
          [0, 1],
          [7, -14, 17, -16, 28, -11],
          [13, -7, 21, 7, 4, 4],
          [0, 1],
        ],
        '#f4aa54ab',
        '#ffedb3',
        1.2,
      )
      for (let i = 0; i < 5; i++)
        line(
          [
            [1, 1],
            [10, -9, 23 - i * 2, -10 + i * 2.5],
          ],
          null,
          '#fff4caba',
          0.87,
        )
      line(
        [
          [0, 1],
          [d * 3, 9, 5, 21, -1, 33],
        ],
        null,
        '#ffdc9cbb',
        1,
      )
      c.restore()
    }
    dot(0, 0, 4.3, '#fffbe0')
  } else if (a.form === 1) {
    line(
      [
        [-9, 3],
        [-11, -10, 3, -13, 9, -2],
        [11, 8, -3, 9, -9, 3],
      ],
      '#0d555e',
      color,
      1.9,
    )
    line(
      [
        [-5, 0],
        [1, -7, 9, 0, 2, 3],
        [-2, 4, -3, 1, 0, 0],
      ],
      null,
      color,
      1.8,
    )
    line(
      [
        [-4, 4],
        [-15, 11, -8, 17, -14, 20],
      ],
      null,
      color,
      1.2,
    )
  } else {
    dot(0, 0, 5, '#7768b6', color, 2)
    dot(0, 0, 2.2, '#fff7ff')
  }
  c.restore()
}
export function renderReef(c, run, g, options = {}) {
  if (options.background) c.drawImage(options.background, 0, 0, c.canvas.width, c.canvas.height)
  else seascape(c, run.seed)
  space(c)
  const { dot, star, line, light, wash } = brushO(c)
  const f = run.frames[g]
  const center = (i) => 58 + i * (1084 / (sectors - 1))
  for (let i = 0; i < sectors; i++) {
    const x = center(i),
      y = floor(x) + 12
    c.save()
    c.translate(x, y)
    f.glass[i].forEach((id, j) =>
      pane(
        c,
        run.people[id].key,
        g - run.people[id].gen - 1,
        j,
        f.glass[i].length,
        id === options.maker,
      ),
    )
    c.restore()
  }
  const dune = [[0, 720]]
  for (let x = 0; x <= 1200; x += 4) dune.push([x, floor(x) + sin(x * 0.32) * 5])
  dune.push([1200, 720])
  line(dune, wash(0, 498, 0, 720, '#194b52', '#0d2937', '#060e1b'), '#76cddb9e', 1.5)
  const r = diceO(441)
  for (let i = 0; i < 2300; i++) {
    const x = r() * 1200,
      y = floor(x) + r() ** 2 * 67
    const d = 0.4 + r() ** 3 * 2.7
    dot(x, y, d, i % 3 ? '#8df7e05e' : '#ffc99086')
    if (i % 19 === 0) {
      const k = r() * 54 + 7
      line(
        [
          [x, y],
          [x + 3, y - k * 0.5, x + 14, y - k],
        ],
        null,
        '#79ecd992',
        1,
      )
      for (let j = 0; j < 4; j++)
        dot(x + 14 - j * 2, y - k + k * 0.13 * j, 2.2, j === 0 ? '#ffbd86' : '#80cca9')
    }
  }
  const point = (a) => {
    const rng = diceO((a.key % 977929) + 431)
    return [center(a.at) + (rng() - 0.5) * 65, 103 + (floor(center(a.at)) - 165) * (0.18 + 0.79 * rng())]
  }
  const focus = run.people[options.focus]
  for (const id of f.group) {
    const a = run.people[id],
      [x, y] = point(a)
    c.save()
    c.translate(x, y)
    creature(c, a, g)
    c.restore()
  }
  if (focus && focus.gen === g) {
    const [x, y] = point(focus)
    light(x, y, 67, '#ffd6758c')
    dot(x, y, 34, null, '#fffad6', 1.5)
    dot(x, y, 38, null, '#f7cc92c7', 1)
    star(x, y - 36, 8)
  }
  c.restore()
}
