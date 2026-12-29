import { brushO, diceO, blade, frond, treeRing } from './orpheus-art.js'
import { germinate } from './orpheus.js'
import { bellMidi, melodyOf } from './echo-voice.js'

const echoGold = '#ffdc80',
  pearl = '#fffbd0',
  night = '#031426'
const skyTurn = Math.PI * 2
const plumage = ['#1de8e0', '#fed278', '#fc7e60', '#b1efff', '#ffdddd', '#ffd060', '#4ce6ab', '#f998aa']

// A passionflower viewed from the moths' side.
function corona(c, x, y, r, theta) {
  const { line, dot, wash, star, light } = brushO(c)
  c.save()
  c.translate(x, y)
  c.rotate(theta)
  c.scale(r / 100, r / 100)
  light(0, 0, 170, '#ff81398c')
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 10; i++) {
      c.rotate(skyTurn / 10)
      const h = k ? 96 : 116
      line(
        [
          [0, 0],
          [-15, -17, -46, -48, 0, -h],
          [30, -54, 50, -26, 0, 0],
        ],
        wash(0, 0, 0, -h, '#832364', '#fb2441', k ? '#ff983d' : '#ff4956', pearl),
        '#ffa950',
        1.4,
      )
      for (let j = -2; j < 3; j++)
        line(
          [
            [0, -17],
            [j * 13, -51, 0, -h + 6],
          ],
          null,
          '#ffd69e9e',
          1,
        )
    }
    c.rotate(Math.PI / 10)
  }
  for (let i = 0; i < 64; i++) {
    c.rotate(skyTurn / 64)
    const h = i % 2 ? 72 : 55
    line(
      [
        [0, 0],
        [0, -h],
      ],
      null,
      '#7c1e50',
      3.2,
    )
    line(
      [
        [0, -39],
        [0, -h],
      ],
      null,
      pearl,
      2.75,
    )
    dot(0, -h, 1.8, echoGold)
  }
  dot(0, 0, 31, night, echoGold, 2.3)
  for (let i = 0; i < 10; i++) {
    c.rotate(skyTurn / 10)
    dot(0, -20, 6, '#ffba27', pearl, 1.1)
  }
  star(0, 0, 16)
  c.restore()
}

export function cloudForest(c, w, h) {
  const { line, dot, light, wash, star } = brushO(c)
  const random = diceO(289)
  const top = -h / 2,
    base = h / 2
  c.save()
  c.fillStyle = wash(
    0,
    Math.min(-340, top * 0.84),
    0,
    base,
    '#03152d',
    '#063764',
    '#186788',
    '#ffaf67',
    '#ee7354',
    '#055672',
    '#042c42',
    '#001728',
  )
  c.fillRect(-w / 2, top, w, h)
  light(-110, -58, 450, '#ffd566df')
  for (let j = 0; j < 630; j++) {
    const x = w * (random() - 0.5),
      y = top + random() * (80 - top)
    const r = random() * 1.6
    dot(x, y, 0.3 + r, j % 3 ? '#c5ffffbd' : echoGold)
    if (j % 23 === 0) {
      light(x, y, 25, '#ffa040ac')
      star(x, y, 4 + random() * 5)
    }
  }
  // A gilded solar dial, small fixed marks for the 48 usable notes.
  c.save()
  c.translate(-94, -50)
  dot(0, 0, 183, wash(20, -180, 0, 180, '#fffac3', '#ffbf54', '#fb6441'), pearl, 2)
  for (let j = 0; j < 49; j++) {
    const y = 7 + j * 3.5,
      dx = Math.sqrt(183 ** 2 - y ** 2)
    line(
      [
        [-dx, y],
        [dx, y],
      ],
      null,
      '#ffeda0ae',
      1.3,
    )
  }
  for (const r of [194, 204, 241, 246]) dot(0, 0, r, null, echoGold, 1.1)
  for (let j = 0; j < 96; j++) {
    c.rotate(skyTurn / 96)
    line(
      [
        [0, -204],
        [0, j % 2 ? -215 : -232],
      ],
      null,
      pearl,
      1.15,
    )
    if (j % 4 === 0) star(0, -241, 7)
    if (j % 8 === 0) dot(0, -241, 11, null, pearl, 0.95)
  }
  c.restore()
  for (let j = 0; j < 4; j++) {
    const color = ['#615080', '#3a5071', '#0b425d', '#02354a'][j]
    const ridge = [[-w / 2, base]]
    for (let x = -w / 2; x < w / 2 + 12; x += 10) {
      const y =
        144 +
        52 * j +
        42 * Math.cos(0.018 * x + j) +
        25 * Math.sin(0.037 * x + j * 5) -
        Math.abs(x) * 0.25
      ridge.push([x, y + random() * 13])
    }
    ridge.push([w / 2 + 12, base])
    line(ridge, color, '#ffb68d85', 2.1)
  }
  for (const [x, y, r] of [
    [-329, 130, 61],
    [290, 162, 39],
    [331, 174, 23],
    [-170, 217, 29],
  ]) {
    for (let i = 0; i < 48; i++) {
      const u = x + r * (random() - 0.5),
        b = y + random() * 11
      line(
        [
          [u, b],
          [u + 8, b + 25, u - 3, b + 50, u + 2, base + 40],
        ],
        null,
        wash(0, b, 0, base + 10, '#93fff24a', '#34aeb645', '#13bdd500'),
        1 + 2.5 * random(),
      )
    }
    light(x, y, r, '#9bfbe07e')
  }
  for (let j = 0; j < 75; j++) {
    const x = w * (random() - 0.5),
      y = 180 + (base - 140) * random()
    light(x, y, 110 * random() + 10, j % 2 ? '#6deacc26' : '#01152967')
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 25; j++) {
      const x = (w / 2 - random() * 240) * sign
      const y = base + random() * 50
      frond(c, x, y, -sign * (0.2 + random()), random(), 0.58 + random() * 1.22)
    }
    for (let j = 0; j < 25; j++) {
      const x = (w / 2 + 12) * sign,
        y = top + h * 0.55 * random()
      blade(
        c,
        x,
        y,
        -sign * (0.75 + random() * 1.6),
        40 + random() * 204,
        10 + random() * 30,
        '#042139',
        '#055563',
        '#51bba7',
      )
    }
    for (let j = 0; j < 9; j++) {
      const x = sign * (w / 2 - random() * 205),
        y = top + random() * 104
      line(
        [
          [x, top],
          [x + 5, y, x - 16, y + 71],
        ],
        null,
        '#c1a759',
        1.4,
      )
      for (let t = top + 13; t < y + 72; t += 18) {
        blade(
          c,
          x - (13 * (t - top)) / (y + 72 - top),
          t,
          2.2 * sign,
          33,
          8,
          '#075669',
          '#25826b',
          '#86c096',
        )
      }
      dot(x - 16, y + 71, 4, echoGold)
    }
  }
  for (let j = 0; j < 20; j++) {
    const t = random()
    blade(
      c,
      -355 + 46 * t,
      234 - 165 * t,
      random() * 2.1 - 1.35,
      60 + random() * 152,
      14 + random() * 31,
      '#003c40',
      '#078660',
      '#d2ce6e',
    )
  }
  line(
    [
      [-370, base],
      [-360, 152, -336, 47, -273, -5],
    ],
    null,
    '#947437',
    8,
  )
  corona(c, -344, 139, 62, 0.31)
  corona(c, -252, 158, 39, 0.73)
  corona(c, -290, 27, 101, 0.1)
  for (let i = 0; i < 2000; i++) {
    c.fillStyle = i % 2 ? '#05152838' : '#fff5c02d'
    c.fillRect((random() - 0.5) * w, (random() - 0.5) * h, 1.4, 1.4)
  }
  c.restore()
}

function quill(c, x, y, a, length, r, shades, eye = false) {
  const { line, dot, wash, star } = brushO(c)
  c.save()
  c.translate(x, y)
  c.rotate(a)
  const n = length
  line(
    [
      [0, 0],
      [-r * 0.53, -n * 0.14, -r * 1.7, -0.74 * n, 0, -n],
      [r * 1.4, -0.67 * n, r * 0.66, -0.45 * n, 0, 0],
    ],
    wash(0, 0, 0, -n, ...shades),
    echoGold,
    1.1,
  )
  line(
    [
      [0, 0],
      [-r * 0.31, -n * 0.52, 0, -n],
    ],
    null,
    '#fcf5ae',
    1,
  )
  for (let i = 1; i < 19; i++) {
    const s = i / 20,
      off = r * 0.65 * Math.sin(s * Math.PI)
    line(
      [
        [0, -n * s],
        [-off, -n * s - n * 0.06],
      ],
      null,
      '#c4ffff66',
      0.9,
    )
    line(
      [
        [0, -n * s],
        [off, -n * s - n * 0.06],
      ],
      null,
      '#0c206975',
      1,
    )
  }
  if (eye) {
    const b = -n * 0.78
    dot(0, b, r * 0.61, '#031b3a', echoGold, 1.6)
    dot(0, b, r * 0.38, '#17e7b2')
    star(0, b, r * 0.32)
  }
  c.restore()
}

function wing(c, beat, back) {
  // Humerus rotates the elbow. The leading edge extends on the downstroke.
  c.save()
  c.translate(40, -4)
  c.rotate((back ? -0.27 : 0.27) + beat * 0.44)
  c.scale(back ? 0.81 : 1, 1)
  const shades = back
    ? ['#172455', '#2f5d88', '#4466ac', '#a3fada']
    : ['#671c55', '#282e70', '#0b6b9c', '#4af7e1', '#fff3a8']
  for (let j = 12; j >= 0; j--) {
    const t = j / 12
    quill(c, 61 - 42 * t, -63 * (1 - t), 0.16 + t * 1.59, 293 - 135 * t - 24 * beat, 26 - 5 * t, shades)
  }
  for (let j = 0; j < 10; j++) {
    const t = j / 9
    quill(c, 20, -7, 0.18 + t * 1.72, 176 - 59 * t, 23, ['#031d49', '#008586', '#79f7d7', '#ffdb56'])
  }
  for (let j = 0; j < 8; j++) quill(c, 0, -4, j * 0.264, 87, 16, ['#12315d', '#17acac', '#83e36f'])
  c.restore()
}

export function sunbird(c, t, power = 0, altitude = 0) {
  const { dot, line, light, star, wash } = brushO(c)
  const S = Math.sin,
    C = Math.cos
  const beat = S(t * 11.8 + 0.18 * S(t * 3))
  c.save()
  c.translate(99 + 8 * C(t * 1.1), 19 + 9 * S(t * 2) - altitude * 66)
  c.rotate(-0.042 + 0.027 * S(t * 1.9))
  const tail = ['#0d3942', '#07558e', '#1462ab', '#75ede7', '#fcdf61']
  for (let i = 0; i < 8; i++) {
    const a = 2.15 + i * 0.118 + 0.06 * S(t * 2 + i * 0.3)
    quill(
      c,
      75,
      72,
      a,
      185 + 23 * Math.cos(i) + (65 * Math.abs(i - 3.5)) / 3.5,
      20,
      tail,
      i === 0 || i === 7,
    )
  }
  wing(c, -beat, true)
  // Body, throat and belly are covered in overlapping iridescent feathers.
  const shape = [
    [139, 133],
    [44, 112, -35, 87, -69, 36],
    [-109, -14, -82, -92, -22, -78],
    [60, -76, 66, 29, 139, 133],
  ]
  line(shape, wash(-40, 60, 73, -15, '#ffe985', '#159980', '#006382', '#002c58'), echoGold, 2.4)
  c.save()
  c.clip()
  for (let j = 13; j >= 0; j--) {
    for (let k = -4; k <= 6; k++) {
      const x = k * 16 + j * 7,
        y = j * 14 - k * 5 - 27
      const color =
        k <= -2
          ? ['#f82b49', '#f0731f', '#fdad2e']
          : k <= 0
            ? ['#f6bb36', '#79dc68', '#5ed49a']
            : ['#29b4b8', '#19ded2', '#01768b']
      line(
        [
          [x - 13, y - 6],
          [x + 11, y - 24, x + 10, y + 6],
          [x + 4, y + 22, x - 13, y - 6],
        ],
        color[(j + k + 9) % 3],
        '#102e51',
        1.32,
      )
      line(
        [
          [x - 7, y - 3],
          [x + 5, y + 9],
        ],
        null,
        pearl,
        1.05,
      )
    }
  }
  c.restore()
  wing(c, beat, false)
  line(
    [
      [-94, -39],
      [-71, -111, -7, -100, 34, -36],
      [46, 5, -32, 35, -75, 30],
      [-88, 8, -91, -19, -94, -39],
    ],
    wash(-18, -85, -18, 12, '#ffcf3d', '#31d582', '#016957', '#042c43'),
    echoGold,
    2,
  )
  for (let j = 0; j < 6; j++) {
    quill(c, -26, -57, 1.05 + 0.26 * j, 67 - 6 * j, 11, ['#075379', '#09a17d', '#d2ee66'])
  }
  for (let j = 0; j < 9; j++) {
    quill(c, -77 + j * 8, -9, 2.65 - j * 0.096, 38 + 23 * C((j - 3) * 0.4), 11, [
      '#51094b',
      '#ee1946',
      '#f46944',
      '#fff07f',
    ])
  }
  line(
    [
      [-94, -39],
      [-52, -58, -33, -36, 20, -29],
      [-3, -21, -51, -1, -89, -17],
    ],
    '#062036',
    pearl,
    1.6,
  )
  // The beak opens by a few degrees with the voice.
  line(
    [
      [-85, -40],
      [-153, -37, -225, -23, -292, 11],
      [-200, -16, -151, -21, -84, -24],
    ],
    night,
    echoGold,
    1.65,
  )
  line(
    [
      [-86, -27],
      [-200, -13, -292, 11 + power * 10],
      [-204, -10, -89, -19],
    ],
    '#cb5733',
    echoGold,
    1.2,
  )
  dot(-58, -36, 15, night, pearl, 2.1)
  dot(-58, -36, 9, '#814221', echoGold, 1.3)
  dot(-56, -36, 7, '#001229')
  dot(-59, -40, 3.8, '#ffffff')
  star(-39, -17, 5)
  if (power > 0.01) {
    light(-289, 11, 85, '#ffb43cca')
    star(-289, 11, 7 + power * 10)
    light(-46, 22, 70, '#ffb14090')
  }
  c.restore()
}

export function songStars(c, song, t, progress = -1) {
  const { star, line, dot, light } = brushO(c)
  const notes = melodyOf(song)
  const end = Math.max(9, notes.at(-1)?.t || 0)
  const p = notes.map(({ pitch, t }) => [-295 + (590 * t) / end, 336 - (bellMidi[pitch] - 50) * 2.8])
  if (p.length > 1) line(p, null, '#ffe197af', 2.2)
  p.forEach(([x, y], j) => {
    const lit = progress >= notes[j].t && progress < (notes[j + 1]?.t ?? end + 3)
    const dye = plumage[notes[j].pitch]
    light(x, y, lit ? 45 : 21, dye + 'c2')
    dot(x, y, lit ? 10 : 6, dye, pearl, 1.6)
    star(x, y, lit ? 21 : 7 + Math.sin(t * 3 + j))
  })
}

export function birdCard(c, song, size) {
  treeRing(c, germinate(song), size)
  c.save()
  c.scale(size / 1000, size / 1000)
  c.translate(500, 500)
  c.beginPath()
  c.arc(0, 0, 353, 0, skyTurn)
  c.clip()
  c.scale(0.79, 0.79)
  cloudForest(c, 940, 940)
  sunbird(c, 0.26, 0.9)
  songStars(c, song, 0)
  c.restore()
}
