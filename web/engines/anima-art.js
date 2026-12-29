import { brushO, diceO, frond, treeRing } from './orpheus-art.js'
import { germinate } from './orpheus.js'
import { water, lily, flower } from './nereid-art.js'

const turn = Math.PI * 2
const gold = '#ffdb87',
  cream = '#fff6c8'
const centers = [
  [214, 547],
  [500, 748],
  [786, 547],
]
export const skies = ['#ff9f68', '#69efde', '#d396ff']

// The garden is static. Cache it once at the target resolution.
export function lagoon(c) {
  const { dot, light, line, star, wash } = brushO(c)
  const r = diceO(162)
  water(c, 1000, 1000)
  c.save()
  c.beginPath()
  c.rect(0, 0, 1000, 364)
  c.clip()
  c.fillStyle = wash(0, 0, 0, 365, '#070e2c', '#1b2652', '#565279', '#f69074', '#ffde80')
  c.fillRect(0, 0, 1000, 365)
  for (let j = 0; j < 535; j++) {
    const x = r() * 1000,
      y = r() * 308
    dot(x, y, r() * 1.65, '#ffe7bd')
    if (j % 29 === 0) {
      light(x, y, 25, '#ffc48469')
      star(x, y, 6)
    }
  }
  light(500, 224, 300, '#f89559ea')
  for (let j = 0; j < 95; j++) {
    const a = (j * turn) / 95
    line(
      [
        [500 + 140 * Math.cos(a), 204 + 140 * Math.sin(a)],
        [500 + (150 + 54 * r()) * Math.cos(a), 204 + (150 + 54 * r()) * Math.sin(a)],
      ],
      null,
      '#ffd29a6f',
      0.85,
    )
  }
  for (const r of [107, 113, 131, 137]) dot(500, 204, r, null, '#ffe999b0', 1.4)
  dot(500, 204, 100, wash(500, 88, 500, 306, '#fffacd', '#ffd287', '#ff8756'))
  dot(536, 184, 87, wash(524, 100, 520, 282, '#151431', '#3a2f65', '#9c4853'), gold, 1)
  for (let k = 0; k < 5; k++) {
    const a = [[0, 390]]
    for (let j = 0; j <= 100; j++) {
      const x = j * 10
      a.push([
        x,
        196 +
          36 * k +
          Math.sin(j * 0.24 + k) * 24 +
          Math.sin(j * 0.102 + k) * 23 +
          Math.cos(j * 0.55) * 7 +
          43 * Math.sin((Math.PI * j) / 100) +
          9 * r(),
      ])
    }
    a.push([1000, 390])
    line(a, ['#82405dae', '#53395d', '#2d3157', '#122b44', '#081d2c'][k], '#ffc47287', 1.3)
  }
  c.restore()
  for (let k = 0; k < 62; k++) {
    const x = 500 + (r() - 0.5) * (78 + 3 * k),
      y = 364 + 2.5 * k
    line(
      [
        [x - 25, y],
        [x + 32 * r(), y],
      ],
      null,
      '#ffd27984',
      1.4,
    )
  }
  for (const sign of [-1, 1]) {
    c.save()
    if (sign === -1) {
      c.translate(1000, 0)
      c.scale(-1, 1)
    }
    for (let i = 0; i < 6; i++) frond(c, -20, 130 + i * 42, 0.65 + r() * 0.8, r(), 0.88 + r() * 1.1)
    for (let i = 0; i < 10; i++) frond(c, 22 + r() * 250, 1050, 0.05 + r() * 0.8, r(), 0.52 + r() * 1.17)
    for (let i = 0; i < 7; i++) {
      const x = 44 + r() * 260,
        y = -22 + r() * 208
      line(
        [
          [x, 0],
          [x, y],
        ],
        null,
        '#ffbb6990',
      )
      dot(x, y, 5, gold)
      light(x, y, 22, '#ff9754c0')
    }
    c.restore()
  }
  for (let k = 0; k < 24; k++) {
    const x = k % 2 ? r() * 200 : 1000 - r() * 200
    const y = 635 + 268 * r()
    lily(c, x, y, 39 + r() * 62, r() * turn)
    if (k % 4 === 0) flower(c, x, y, 30 + r() * 19, 1)
  }
  for (const [j, [x, y]] of centers.entries()) {
    light(x, y, 200, skies[j] + '60')
    lily(c, x, y, 120, 0.3 + j * 2)
    for (let i = 0; i < 2; i++) dot(x, y, 127 + i * 5, null, '#ffd77780')
    flower(c, x, y, 93, j === 1 ? 0 : 1)
    dot(x, y, 36, '#071b35', gold, 2)
    star(x, y, 29, skies[j])
  }
}

export function lantern(c, hue, t, fold = 0) {
  const { dot, line, wash, light } = brushO(c)
  const dye = (deg, l) => 'hsl(' + ((hue + deg + 360) % 360) + ' 86% ' + l + '%)'
  const dark = '#102039'
  c.save()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * (0.8 + 0.18 * Math.cos(10 * t) - 0.53 * fold), 1)
    line(
      [
        [0, 5],
        [26, -9, 58, 4, 49, 33],
        [46, 52, 25, 42, 44, 78],
        [20, 68, 4, 47, 0, 5],
      ],
      wash(0, 0, 18, 76, dye(15, 65), dye(74, 42), dark),
      gold,
      1.6,
    )
    line(
      [
        [0, 1],
        [16, -32, 38, -57, 82, -54],
        [71, -39, 75, -14, 55, -3],
        [42, 5, 24, 7, 1, 17],
      ],
      wash(0, 7, 64, -45, dark, dye(14, 45), dye(0, 68), cream),
      gold,
      1.5,
    )
    for (let j = 0; j < 8; j++) {
      line(
        [
          [5, 5],
          [22, 2 - j * 4, 23 + 6 * j, -48 + j * j * 0.65],
        ],
        null,
        '#fffac4b9',
        0.9,
      )
      line(
        [
          [5, 12],
          [18 + j * 2, 30, 23 + j * 3, 55 - j * 2],
        ],
        null,
        '#fffac499',
        0.8,
      )
    }
    line(
      [
        [13, -8],
        [33, -42, 47, -44, 74, -46],
        [57, -31, 38, -22, 13, -8],
      ],
      dye(40, 39),
      gold,
      1.3,
    )
    for (const [x, y, r] of [
      [50, -32, 10],
      [29, 23, 12],
    ]) {
      dot(x, y, r, dark, cream, 1.3)
      dot(x, y, r * 0.61, dye(180, 65), gold, 0.9)
      dot(x - 1, y, r * 0.37, dark)
      dot(x + 2, y - 2, 1.7, cream)
    }
    for (let j = 0; j < 5; j++) dot(20 + j * 10, 5 - 3 * j, 2.6, cream)
    c.restore()
    line(
      [
        [0, -12],
        [14 * side, -36, 25 * side, -29],
      ],
      null,
      gold,
      1.6,
    )
    dot(25 * side, -29, 2.9, cream)
  }
  for (let j = 5; j >= 0; j--) dot(0, -8 + j * 7, 7 - j * 0.67, dark, gold, 1.5)
  light(0, 26, 27, '#ffe56fb0')
  dot(0, 26, 4, cream)
  c.restore()
}

export function procession(c, w, t, fraction, solo = -1) {
  const { light, dot, star } = brushO(c)
  light(524, 181, 92, skies[w.season] + '90')
  star(524, 181, 24, skies[w.season])
  for (const [j, [x, y]] of centers.entries()) {
    const supply = w.food[j]
    light(x, y, 30 + 86 * supply, skies[j] + '87')
    for (let n = 0; n < Math.round(24 * supply); n++) {
      const a = (n * turn) / 24
      dot(x + 143 * Math.cos(a), y + 143 * Math.sin(a), 4, skies[j], cream, 0.5)
    }
  }
  function position(site, i) {
    const a = (turn * i) / 8 + site * 0.3 + t * 0.14
    return [centers[site][0] + 153 * Math.sin(a), centers[site][1] + 146 * Math.cos(a)]
  }
  const f = fraction * fraction * (3 - 2 * fraction)
  w.moths.forEach((m, i) => {
    const [x, y] = position(m.asleep ? m.action : m.previous, i),
      [X, Y] = position(m.action, i)
    c.save()
    c.translate(
      x + (X - x) * f + 6 * Math.sin(t * 2 + i),
      y +
        (Y - y) * f -
        118 * Math.sin(Math.PI * f) * Math.min(1, Math.abs(x - X) / 240) +
        7 * Math.cos(t * 3 + i),
    )
    if (solo === i) {
      dot(0, 0, 76, null, cream, 1.6)
      light(0, 0, 76, '#ffcf7850')
    }
    if (solo !== -1 && solo !== i) c.globalAlpha = 0.42
    c.rotate(Math.sin(t * 0.86 + i) * 0.39)
    const size = 0.59 + 0.21 * m.energy
    c.scale(size, size)
    lantern(c, m.genes.hue, t + i, m.asleep ? 1 : 0)
    c.restore()
  })
}

// The outer two rings use Orpheus' exact geometry, preserving the melody
// and the graph of its answer independently of the insects in the center.
export function portrait(c, w, song, size = 1200) {
  treeRing(c, germinate(song), size)
  c.save()
  c.scale(size / 1000, size / 1000)
  c.translate(500, 500)
  c.beginPath()
  c.arc(0, 0, 356, 0, turn)
  c.clip()
  const { dot, star, aura } = brushO(c)
  dot(0, 0, 357, aura(0, 0, 357, '#228989', '#12354e', '#07152e'))
  const r = diceO(w.generation)
  for (let i = 0; i < 550; i++) star(r() * 710 - 355, r() * 710 - 355, r() * 4)
  for (let i = 0; i < 8; i++) {
    c.rotate(turn / 8)
    c.save()
    c.translate(0, -236)
    c.scale(1.19, 1.19)
    lantern(c, w.moths[i].genes.hue, 0.628)
    c.restore()
  }
  for (let j = 0; j < 3; j++) dot(0, 0, 124 + 6 * j, null, gold, 1.2)
  flower(c, 0, 0, 112, 1)
  c.restore()
}
