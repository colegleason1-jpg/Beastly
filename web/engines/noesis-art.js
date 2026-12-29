// A score in gold and verdigris. All dimensions use the same 1000-unit plate.
// The intricate stationary engraving can be painted once on an offscreen canvas.
import { brushO, diceO } from './orpheus-art.js'
import { probes, gifts } from './noesis.js'

const gold = '#ffc479',
  ivory = '#fff1bb',
  ink = '#0a1530',
  mint = '#90ffe1',
  rose = '#ffa1a8'
const tau = Math.PI * 2
const keys = [220, 500, 780],
  groves = [201, 500, 799]
export const names = ['West', 'Vale', 'East']
export const signs = ['Sun', 'Moon', 'Star']
function ellipse(c, x, y, a, b, f, s, w = 1) {
  c.beginPath()
  c.ellipse(x, y, a, b, 0, 0, tau)
  if (f) {
    c.fillStyle = f
    c.fill()
  }
  if (s) {
    c.strokeStyle = s
    c.lineWidth = w
    c.stroke()
  }
}
function orbit(c, x, y, r, n, paint) {
  c.save()
  c.translate(x, y)
  for (let j = 0; j < n; j++) {
    c.save()
    c.translate(0, -r)
    paint(j)
    c.restore()
    c.rotate(tau / n)
  }
  c.restore()
}

export function backdrop(c, seed = 417) {
  const { line, dot, light, star, wash, aura } = brushO(c),
    dice = diceO(seed)
  c.save()
  c.fillStyle = wash(
    0,
    0,
    0,
    1000,
    '#08132a',
    '#17204a',
    '#4b3460',
    '#b94e6b',
    '#f39b72',
    '#16526a',
    '#051329',
  )
  c.fillRect(0, 0, 1000, 1000)
  light(500, 660, 516, '#ff995977')
  for (let i = 0; i < 2100; i++) {
    const x = dice() * 1000,
      y = dice() * 770,
      r = dice()
    if (r > 0.971) star(x, y, 3 + 8 * dice())
    else dot(x, y, 0.4 + 1.7 * dice(), dice() > 0.5 ? '#ffe5af9e' : '#a5ffeb8e')
  }
  // The nested mountains sit behind the rain.
  for (let layer = 0; layer < 5; layer++) {
    const p = [[0, 820]]
    let crag = 0
    for (let x = 0; x <= 1000; x += 5) {
      crag = 0.83 * crag + 15 * (dice() - 0.5)
      p.push([
        x,
        607 + 28 * layer + 75 * Math.sin(x * 0.003) - 45 * Math.cos(x * 0.016 + layer * 1.2) + crag,
      ])
    }
    line([...p, [1000, 820]], ['#773a6080', '#5a3056bb', '#31274c', '#192749', '#10354c'][layer])
    line(p, null, '#ffca8b99')
  }
  c.fillStyle = wash(500, 760, 500, 1000, '#16526a', '#0a2442', '#070e23')
  c.fillRect(0, 760, 1000, 240)
  for (let i = 0; i < 850; i++) {
    const x = dice() * 1000,
      y = 760 + dice() * 240
    line(
      [
        [x, y],
        [x + dice() * 60, y],
      ],
      null,
      dice() > 0.86 ? '#ffd38f51' : '#75e8ff31',
      0.5 + 2 * dice(),
    )
  }
  for (const size of [17, 25, 40]) {
    c.beginPath()
    c.roundRect(size, size, 1000 - 2 * size, 1000 - 2 * size, [160, 160, 58, 58])
    c.strokeStyle = size === 25 ? gold : '#ffc77c99'
    c.lineWidth = size === 25 ? 2 : 1
    c.stroke()
  }
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) {
      c.translate(1000, 0)
      c.scale(-1, 1)
    }
    line(
      [
        [40, 430],
        [40, 128, 224, 76, 500, 76],
      ],
      null,
      gold,
      1.6,
    )
    for (let k = 0; k < 7; k++) {
      star(67 + k * 12, 67 + k * 13, k === 3 ? 15 : 4, ivory)
      star(65 + k * 12, 935 - k * 6, k === 3 ? 12 : 4, gold)
    }
    c.restore()
  }
  for (const r of [148, 154, 184, 228, 236, 247, 290]) dot(500, 421, r, null, '#ffdc9194', 1.4)
  orbit(c, 500, 421, 236, 144, (k) => {
    line(
      [
        [0, -7],
        [0, k % 6 === 0 ? 24 : 4],
      ],
      null,
      '#ffe593ac',
      k % 6 === 0 ? 2 : 1,
    )
    if (k % 12 === 0) star(0, -19, 10)
  })
  // Paired wings. Each feather has its own veins and an enamel eye.
  for (const side of [-1, 1]) {
    c.save()
    c.translate(500, 421)
    c.scale(side, 1)
    for (let k = 0; k < 16; k++) {
      c.save()
      c.rotate(0.98 - 0.11 * k)
      const r = 212 + 65 * Math.cos(k * 0.48) + k * 10,
        b = 28 + r / 30
      const dye = k < 5 ? '#ed6478' : k < 10 ? '#407db4' : '#39c9ba'
      line(
        [
          [34, 0],
          [104, -b, r * 0.77, -b * 1.6, r, 0],
          [r * 0.76, b * 1.44, 94, b, 34, 0],
        ],
        wash(20, 0, r, 0, ink, '#2f2858', dye, ink),
        gold,
        2.7,
      )
      line(
        [
          [35, 0],
          [r, 0],
        ],
        null,
        ivory,
        1.5,
      )
      for (let v = 0; v < 21; v++) {
        const x = 60 + ((r - 86) * v) / 21,
          w = b * 0.67 * Math.sin((Math.PI * (v + 4)) / 25)
        for (const j of [1, -1])
          line(
            [
              [x, 0],
              [x + 12, j * w * 0.61, x + 30, j * w],
            ],
            null,
            '#c5fff6a3',
            1,
          )
      }
      const a = r * 0.796
      ellipse(c, a, 0, r * 0.13, 15, ink, gold, 1.8)
      ellipse(c, a + 1, 0, r * 0.086, 9, dye, ivory)
      dot(a + 2, 0, 5, ink)
      star(a + 4, -2, 4)
      c.restore()
    }
    c.restore()
  }
  for (const r of [144, 131, 120])
    dot(500, 421, r, r === 144 ? aura(500, 421, 145, '#e76d58', '#47275a', ink) : null, gold, 2)
  orbit(c, 500, 421, 131, 48, (i) => {
    line(
      [
        [-7, 0],
        [0, i % 2 ? -32 : -60],
        [7, 0],
        [0, 14],
        [-7, 0],
      ],
      i % 2 ? '#412655' : '#19264d',
      gold,
      1.45,
    )
    dot(0, 0, 3, ivory)
  })
  // Sclera, lids, and tiny striations.
  for (const b of [176, 151, 123]) {
    line(
      [
        [290, 421],
        [500, 421 - b, 710, 421],
        [500, 421 + b, 290, 421],
      ],
      b === 123 ? wash(0, 354, 0, 484, '#f77d72', ivory, '#ffaf74') : b === 151 ? ink : '#af495b',
      gold,
      3,
    )
  }
  for (const x of groves) {
    light(x, 765, 169, '#ffdf8370')
    for (let j = 0; j < 6; j++)
      ellipse(c, x, 837 + 7 * j, 73 + j * 12, 14 + j * 3, null, '#83efe3a8', 1.2)
    line(
      [
        [67 + x, 786],
        [83 + x, 828, x + 20, 847, x, 865],
        [x - 20, 847, x - 83, 828, x - 67, 786],
      ],
      ink,
      gold,
      3,
    )
    for (let i = -5; i <= 5; i++)
      line(
        [
          [x + 11 * i, 791],
          [x + 10 * i, 830, x, 863],
        ],
        null,
        gold,
        1.6,
      )
    // Tiny gardens, illustrated independently from the ecological outcome.
    for (let j = 0; j < 75; j++) {
      const a = (dice() - 0.5) * 204,
        b = 783 - 14 * Math.cos(a * 0.03)
      const h = (15 + 64 * dice()) * (1.3 - Math.abs(a) / 180)
      const t = x + a + (dice() - 0.5) * 38
      line(
        [
          [x + a, b],
          [t, b - h * 0.7, t, b - h],
        ],
        null,
        '#7dd099',
        2,
      )
      for (let k = 1; k < 5; k++) {
        const u = x + a + ((t - x - a) * k) / 6,
          y = b - (h * k) / 6,
          d = k % 2 ? 13 : -13
        line(
          [
            [u, y],
            [u, y - 11, u + d * 1.5, y - 14],
            [u + d, y - 1, u, y],
          ],
          dice() > 0.5 ? '#55d29e' : '#167b7c',
          '#9cfdba',
          0.55,
        )
      }
      const r = dice() * 5 + 2
      dot(t, b - h, r, ['#ff7b56', '#fff4a6', '#ff7894', '#cffffb'][j % 4])
      if (j % 3 === 0) star(t, b - h, r + 3)
    }
    ellipse(c, x, 789, 112, 22, ink, ivory, 3)
    ellipse(c, x, 789, 102, 16, '#154a64', mint, 2)
  }
  for (const [j, x] of keys.entries()) {
    light(x, 137, 131, '#e8ac4566')
    dot(x, 137, 72, ink, gold, 2)
    dot(x, 137, 60, null, gold, 1)
    orbit(c, x, 137, 66, 36, (i) => dot(0, 0, i % 3 ? 1.7 : 3, gold))
    if (j === 0) {
      orbit(c, x, 137, 37, 16, (i) =>
        line(
          [
            [-3, 7],
            [0, i % 2 ? -5 : -16],
            [3, 7],
          ],
          gold,
        ),
      )
      dot(x, 137, 25, gold, ivory, 2)
    } else if (j === 1) {
      dot(x, 137, 38, ivory)
      dot(x + 15, 125, 33, ink)
      star(x + 16, 125, 16, gold)
    } else {
      orbit(c, x, 137, 0, 8, (i) =>
        line(
          [
            [0, -(i % 2 ? 34 : 50)],
            [-10, 0],
            [10, 0],
          ],
          ivory,
        ),
      )
      dot(x, 137, 10, ink, gold, 2)
    }
  }
  c.restore()
}

// step counts observed events, starting at one. Pass a backdrop painted at
// any resolution for animation. Hues are paired with text in the interface.
export function render(c, run, step = probes + gifts, phase = 1, cache) {
  const { line, dot, light, star, wash, aura } = brushO(c)
  const a = run.linked.log[step - 1],
    b = run.echo.log[step - 1]
  c.save()
  if (cache) c.drawImage(cache, 0, 0, 1000, 1000)
  else backdrop(c, run.seed)
  const wave = Math.sin(phase * Math.PI)
  const t = Math.min(1, phase * 1.25)
  for (const [event, color, side] of [
    [b, rose, 1],
    [a, mint, -1],
  ]) {
    const x = keys[event.key],
      y = groves[event.site],
      offset = side * 10
    const start = x + offset,
      end = y + offset
    dot(x, 137, side > 0 ? 85 : 78, null, color, 4)
    light(x, 137, 112 + 18 * wave, color + '73')
    for (const width of [14, 6, 2.5]) {
      const stroke = color + (width === 14 ? '21' : width === 6 ? '87' : '')
      line(
        [
          [start, 215],
          [start, 275, 500 + offset, 257, 500 + offset, 327],
        ],
        null,
        stroke,
        width,
      )
      line(
        [
          [500 + offset, 510],
          [500 + offset, 607, end, 593, end, 777],
        ],
        null,
        stroke,
        width,
      )
    }
    const z = t < 0.33 ? t / 0.33 : (t - 0.33) / 0.67
    const p = z * z * (3 - 2 * z)
    const left = t < 0.33 ? start + (500 - x) * p : 500 + offset + (y - 500) * p
    const top = t < 0.33 ? 215 + 115 * z : 510 + 267 * z * z
    light(left, top, 64, color)
    star(left, top, 16 + wave * 8, ivory)
    dot(left, top, 5, 'white')
  }
  const x = 500 + 26 * (a.site - 1) * wave
  dot(x, 421, 75, ink, gold, 4)
  dot(x, 421, 66, aura(x, 421, 65, '#08142b', '#0e6e79', mint, '#146987'), ivory, 2)
  orbit(c, x, 421, 59, 96, (i) =>
    line(
      [
        [0, 0],
        [1, 13 + 15 * Math.sin(i * 1.1)],
      ],
      null,
      i % 4 ? ink : '#ffefb5',
      1.25,
    ),
  )
  dot(x, 421, 39 - 10 * a.model.agency, ink, ivory, 3)
  star(x - 10, 404, 17)
  dot(x + 16, 433, 4, mint)
  groves.forEach((g, j) => {
    if (j === run.goal) {
      ellipse(c, g, 789, 123, 32, null, ivory, 3)
      light(g, 716, 90, '#ffd55d90')
      star(g, 667, 23)
      for (let i = -1; i <= 1; i += 2) star(g + 42 * i, 681, 8)
    }
    ellipse(c, g, 789, 22 + (77 * a.water[j]) / gifts, 11, wash(g, 781, g, 803, mint, '#0da5af'))
    const active = a.site === j
    if (active) {
      ellipse(c, g, 790, 80 + 50 * t, 20 + 22 * t, null, mint, 4)
      light(g, 780, 109, '#8bffdc8a')
    }
    c.textAlign = 'center'
    c.font = '36px Georgia, serif'
    c.fillStyle = j === run.goal ? ivory : '#d4e3f4'
    c.fillText(names[j], g, 933)
    if (j === run.goal)
      line(
        [
          [g - 42, 947],
          [g + 42, 947],
        ],
        null,
        gold,
        2.5,
      )
  })
  c.restore()
}
