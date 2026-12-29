import { roomNames } from './amphion.js'
// The landscape and the arcades share a coordinate system with a 1000-unit sky.
// Keep the pen work on a backing canvas. Only the passing light moves each frame.
const { PI, sin, cos, abs, min, max, floor, round, sqrt, hypot, pow } = Math,
  TAU = PI * 2
const bound = (x, a, b) => min(b, max(a, x))
export function dice(n) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
const pigments = ['#ffe48f', '#ff9270', '#57f4cf', '#8cdfff', '#ffd591', '#ff969e', '#66ebfc', '#ffbd5d']
const shades = ['#da6448', '#2d99a1', '#ce4c4c', '#1b8896', '#d49736', '#b63a54', '#14858e', '#c65544']
const dark = '#151732',
  night = '#09162b',
  brass = '#e7a449',
  paper = '#fff5be'
export function atelier(c) {
  function grad(g, colors) {
    colors.forEach((v, j) => g.addColorStop(j / (colors.length - 1), v))
    return g
  }
  const linear = (x, y, u, v, ...colors) => grad(c.createLinearGradient(x, y, u, v), colors)
  const glow = (x, y, r, ...colors) => grad(c.createRadialGradient(x, y, 0, x, y, r), colors)
  function finish(fill, edge, w) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = w
      c.stroke()
    }
  }
  function draw(d, fill, edge, w = 1) {
    c.beginPath()
    for (let i = 0; i < d.length; i++) {
      const p = d[i]
      if (!i) c.moveTo(...p)
      else if (p.length === 2) c.lineTo(...p)
      else if (p.length === 4) c.quadraticCurveTo(...p)
      else c.bezierCurveTo(...p)
    }
    finish(fill, edge, w)
  }
  function oval(x, y, rx, ry, f, s, w = 1) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, TAU)
    finish(f, s, w)
  }
  const disc = (x, y, r, ...paint) => oval(x, y, r, r, ...paint)
  const box = (x, y, w, h, f) => {
    c.fillStyle = f
    c.fillRect(x, y, w, h)
  }
  const line = (x, y, X, Y, s, w = 1) =>
    draw(
      [
        [x, y],
        [X, Y],
      ],
      null,
      s,
      w,
    )
  const halo = (x, y, r, color) => disc(x, y, r, glow(x, y, r, color, color.slice(0, 7) + '00'))
  function star(x, y, r, f) {
    draw(
      [
        [x, y - r],
        [x + r * 0.08, y - r * 0.08, x + r * 0.69, y],
        [x + r * 0.08, y + r * 0.08, x, y + r],
        [x - r * 0.08, y + r * 0.08, x - r * 0.69, y],
        [x - r * 0.08, y - r * 0.08, x, y - r],
      ],
      f,
    )
  }
  function arch(x, y, w, h, f, s, l = 1) {
    draw(
      [
        [x - w, y],
        [x - w, y - h + w],
        [x - w, y - h + 0.32 * w, x - 0.3 * w, y - h + 0.32 * w, x, y - h - 0.27 * w],
        [x + 0.3 * w, y - h + 0.32 * w, x + w, y - h + 0.32 * w, x + w, y - h + w],
        [x + w, y],
        [x - w, y],
      ],
      f,
      s,
      l,
    )
  }
  return { linear, glow, draw, oval, disc, box, line, halo, star, arch }
}

export function panorama(c, W) {
  const { linear, draw, box, line, star, oval, disc, halo } = atelier(c)
  const r = dice(7345)
  box(
    0,
    0,
    W,
    1000,
    linear(0, 0, 0, 385, '#091732', '#23446a', '#884577', '#ed8071', '#ffbd74', '#ffe394'),
  )
  // Windblown streaks catch the last light above the ridge.
  for (let j = 0; j < 80; j++) {
    const x = r() * W,
      y = 115 + 223 * r(),
      w = 18 + r() ** 2 * 330
    for (let k = 0; k < 9; k++)
      oval(
        x + r() * w * 0.72,
        y + r() * 18,
        r() * w * 0.36,
        r() ** 2 * 4 + 0.4,
        r() < 0.64 ? '#ffa5780e' : '#ffdf950e',
      )
  }
  for (let j = 0; j < floor(W * 0.55); j++) {
    const x = r() * W,
      y = r() * 280
    disc(x, y, 0.25 + r() ** 3 * 1.65, '#fff9d989')
    if (j % 29 === 0) star(x, y, 3 + r() * 6, paper)
  }
  const sun = W * 0.695,
    Y = 228,
    R = min(86, W * 0.071)
  halo(sun, Y, 247, '#ffab4aa1')
  for (let j = 0; j < 4; j++)
    disc(sun, Y, R * (1.13 + j * 0.32), null, j ? '#ffefba56' : '#ffedafbf', 1.2)
  for (let j = 0; j < 120; j++) {
    const a = (TAU * j) / 120,
      b = R * (j % 10 ? 0.1 : 1) + 1.14 * R
    line(
      sun + R * 1.13 * cos(a),
      Y + R * 1.13 * sin(a),
      sun + b * cos(a),
      Y + b * sin(a),
      '#fff2bc69',
      j % 5 ? 0.9 : 1.8,
    )
  }
  disc(sun, Y, R, linear(0, Y - R, 0, Y + R, '#ffffd6', '#ffdb76', '#ffa358'))
  for (let j = 0; j < 14; j++) {
    const y = (j * R) / 14,
      w = sqrt(R * R - y * y)
    line(sun - w, Y + y, sun + w, Y + y, '#f5826382', 1.2 + j * 0.17)
  }
  const sea = 405
  for (let k = 0; k < 5; k++) {
    let n = 0
    const color = ['#bb677477', '#af5464a6', '#75416ee0', '#463661', '#262449'][k]
    let ridge = [[0, sea]]
    for (let x = 0; x < W + 4; x += 4) {
      n = n * 0.93 + (r() - 0.5) * 10
      const t = x / W
      const y =
        sea -
        (0.22 + abs(t - 0.62)) *
          (233 - 30 * k + 55 * cos(x * 0.011 + 4 * k) + 22 * cos(x * 0.024 + 2 * k) + n + 8 * r())
      ridge.push([x, y])
      if (k > 1 && r() < 0.105) {
        const height = 12 + r() ** 3 * 65
        box(x, y - height, 7, height + 8, color)
        draw(
          [
            [x, y - height],
            [x + 3.5, y - height - 16],
            [x + 7, y - height],
          ],
          color,
        )
        line(x + 3, y - height - 20, x + 3, y - height, color)
      }
    }
    draw([...ridge, [W, sea]], color)
  }
  for (let i = 0; i < 320; i++) {
    const x = W * r(),
      w = 2 + r() * 12,
      h = 3 + r() ** 3 * 44
    box(x, sea - h, w, h, '#261d40')
    if (r() < 0.34) box(x + 1, sea - h + 4, 2, 3, '#ffcc69')
  }
  box(
    0,
    sea,
    W,
    1000 - sea,
    linear(0, sea, 0, 1000, '#b16270', '#474273', '#184667', '#096076', '#16426a', '#051933'),
  )
  halo(sun, 405, 312, '#fdbc633f')
  for (let i = 0; i < W * 2.9; i++) {
    const x = r() * W,
      y = sea + r() * 597,
      D = (y - sea) / 600
    const shine = abs(sun - x) < 38 + r() ** 2 * 140
    oval(
      x,
      y,
      (1 + r() ** 2 * 38) * (D + 0.25),
      0.3 + (D + 0.26) * r() * 1.6,
      shine ? (r() < 0.55 ? '#ffcf794e' : '#ffc16a93') : r() < 0.56 ? '#89f9ec29' : '#19113864',
    )
  }
  for (let k = 0; k < 9; k++) {
    const x = W * (0.13 + 0.018 * k),
      y = 221 - 32 * sin(k * 0.86) - k * 5,
      ss = 3 + 5 * r()
    draw(
      [
        [x - ss, y - ss * 0.4],
        [x - ss * 0.25, y - ss * 0.4, x, y],
        [x + ss * 0.35, y - ss * 0.74, x + ss, y - ss * 0.73],
        [x + ss * 0.12, y, x, y + ss * 0.37],
      ],
      '#38203c',
    )
  }
}

export function tower(c, id, height, importance) {
  const { draw, oval, disc, star, arch, line, box, linear, halo } = atelier(c)
  const r = dice(922 + id * 19)
  const stone = linear(-48, 0, 49, 0, '#25305a', '#49305c', '#a05457', '#f0a054', '#ffdc8c')
  const slate = linear(-43, 0, 40, 0, '#0e1b39', '#164562', '#289497', '#65c8b0')
  const trim = linear(-60, 0, 53, 0, '#693451', '#c37953', '#ffeaa0')
  const roof = shades[id]
  // A rough plinth, stepped quays and cypress gardens.
  const rock = []
  for (let j = 0; j <= 35; j++) {
    const t = (PI * j) / 35
    rock.push([(91 + 10 * r()) * cos(t), 38 + (53 + 14 * r()) * sin(t)])
  }
  draw(rock, linear(-65, 0, 60, 0, '#101630', '#402143', '#76516b'))
  for (let j = 0; j < 54; j++) {
    const x = -86 + r() * 172,
      y = 46 + sqrt(1 - (x / 93) ** 2) * 49 * r()
    draw(
      [
        [x, y],
        [x + 4, y - 10 - r() * 16],
        [x + 5 + r() * 10, y - 10],
        [x + 9, y - 1],
      ],
      r() < 0.5 ? '#211c3bb3' : '#d7806733',
    )
  }
  function rim(y, w, h, color = stone) {
    box(-w, y, 2 * w, h, color)
    oval(0, y + h, w, w * 0.14, color)
    oval(0, y, w, w * 0.14, trim, dark, 0.8)
    oval(0, y, w - 3, w * 0.127, '#51304b')
  }
  function arcade(base, width, h, n, fill = stone, open = false) {
    rim(base, width + 5, 7)
    if (!open) rim(base - h, width, h, fill)
    for (let j = 0; j < n; j++) {
      const a = (PI * (j + 0.5)) / n,
        dx = ((Math.sin(a) * width * PI) / n) * 0.4
      const x = -cos(a) * width,
        y = base + width * 0.14 * sin(a)
      arch(x, y, dx, h - 4, open ? '#302346' : '#0e193a', j >= n * 0.5 ? '#ffe3a0' : '#cc8262', 1.5)
      arch(x, y - 1, dx * 0.66, (h - 5) * 0.81, linear(x, y - h, x, y, '#621e4b', '#ff8149', '#ffe77e'))
      line(x, y - h * 0.68, x, y, '#9f4942', 1)
      line(x - dx * 0.7, y - h * 0.4, x + dx * 0.7, y - h * 0.4, '#a2424e', 0.9)
      if (j % 3 === 0) halo(x, y - h * 0.36, dx * 3, '#ff9c533d')
      const X = -cos((PI * j) / n) * width,
        Y = base + width * 0.14 * sin((PI * j) / n)
      line(X, Y, X, Y - h + 3, j < n * 0.5 ? '#896176' : '#ffebac', 3)
      box(X - 3, Y - h + 1, 6, 3, '#ffc775')
    }
    rim(base - h - 3, width + 7, 5, trim)
    rim(base - h - 8, width + 4, 3, fill)
  }
  function cupola(x, y, w, h, tint, main) {
    const paint = linear(x - w, 0, x + w, 0, '#182443', tint, tint, '#ffd36c')
    const p = [
      [x - w, y],
      [x - w * 1.18, y - h * 0.61, x - w * 0.26, y - h * 0.5, x, y - h],
      [x + w * 0.26, y - h * 0.5, x + w * 1.18, y - h * 0.61, x + w, y],
      [x, y + w * 0.28, x - w, y],
    ]
    draw(p, paint, dark, 2)
    for (let i = -4; i <= 4; i++) {
      const j = i * 0.21,
        s = x + w * j
      draw(
        [
          [s, y + w * (1 - j * j) * 0.13],
          [x + 1.17 * w * j, y - h * 0.51, x + 0.27 * w * j, y - h * 0.51, x, y - h],
        ],
        null,
        i < 0 ? '#17163485' : '#ffe19f99',
        main ? 1.8 : 1,
      )
    }
    oval(x, y, w, w * 0.135, null, '#ffca63', 2)
    if (main)
      for (let i = -3; i <= 3; i++) {
        const xx = x + i * w * 0.24
        draw(
          [
            [xx, y - 2],
            [xx - 4, y - 10],
            [xx, y - 20],
            [xx + 4, y - 10],
            [xx, y - 2],
          ],
          i >= 0 ? '#ffe190' : '#267e8b',
          '#ffc252',
          0.7,
        )
      }
    const top = y - h
    line(x, top + 3, x, top - (main ? 33 : 15), brass, 1.7)
    disc(x, top, main ? 5 : 3, paper, brass)
    if (main) disc(x, top - 12, 3, paper)
  }
  rim(44, 85, 15, slate)
  arcade(44, 77, 34, 13)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * (48 + r() * 42),
        y = 5 + r() * 24
      const h = 24 + r() ** 2 * 76
      draw(
        [
          [x - 6, y],
          [x - 14, y - h * 0.33, x, y - h],
          [x + 14, y - h * 0.33, x + 6, y],
        ],
        '#082b3b',
      )
      draw(
        [
          [x, y],
          [x, y - h],
          [x + 13, y - h * 0.22, x + 4, y],
        ],
        '#18615d',
      )
    }
    const x = side * 62,
      y = -17 - r() * 16
    box(x - 12, y, 24, 32 - y, side === 1 ? stone : '#482850')
    for (let i = -1; i <= 1; i++) arch(x + i * 7, y + 25, 2.4, 17, '#ffba61')
    cupola(x, y, 16, 21 + r() * 20, id % 2 ? '#c14348' : '#108387', false)
    line(x - 14, y + 3, x + 14, y + 3, brass, 2)
  }
  // A bell chamber for each incoming connection, a spire in register with pitch.
  const top = -height
  const extra = height - 81
  arcade(17, 49, 51, 9)
  rim(-43, 49, 4, trim)
  if (extra > 0) {
    arcade(-43, 36, extra, 6, slate)
    for (let j = 0; j < importance; j++) rim(-48 - j * 4, 41, 2, trim)
  }
  arcade(-43 - extra, 39, 31, 7, stone, true)
  cupola(0, top - 2, 44, 53 + 9 * (id % 3), roof, true)
  // Front gate.
  arch(0, 26, 18, 51, dark, '#f2bc64', 3)
  arch(0, 26, 13, 43, linear(0, -18, 0, 27, '#482050', '#f36736', '#ffdf76'), '#d58250', 1.8)
  line(0, -14, 0, 26, '#983047', 1.8)
  for (let j = 0; j < 7; j++) {
    const w = 14 + j * 2,
      y = 27 + j * 4
    box(-w, y, 2 * w, 4, j % 2 ? '#9f5760' : '#884657')
    line(-w, y, w, y, '#ffcb86', 1.4)
  }
  for (const x of [-26, 26]) {
    line(x, 30, x, 7, brass, 1.5)
    disc(x, 6, 4, paper)
    halo(x, 6, 17, '#ffd36fa1')
  }
  return top - 35 - 53 - 9 * (id % 3)
}

// Layout stays legible from a tall phone to a wide stage.
export function survey(W, score) {
  const S = min(1.24, W / 1180)
  const wide = min(W * 0.422, 790)
  const locations = [
    [0, 817],
    [-0.617, 718],
    [-0.96, 559],
    [-0.578, 473],
    [0, 392],
    [0.578, 473],
    [0.96, 559],
    [0.617, 718],
  ]
  const rooms = locations.map(([u, y], i) => {
    const degree = score.edges.filter((e) => e[1] === i).length
    const s = S * (0.75 + (y - 390) / 1710)
    const x = W * 0.5 + wide * u
    const h = [81, 122, 161, 138, 199, 140, 157, 113][i] + degree * 4
    const peak = y - s * (h + 88 + 9 * (i % 3))
    return { i, x, y, h, s, degree, peak }
  })
  const paths = score.edges.map(([a, b, n, stroke], index) => {
    const A = rooms[a],
      B = rooms[b],
      dx = B.x - A.x,
      dy = B.y - A.y
    const arc = a === b,
      paired = !arc && score.edges.some((e) => e[0] === b && e[1] === a)
    const len = max(1, hypot(dx, dy)),
      bend = paired ? 53 * S : 0
    function at(t) {
      if (arc) return [A.x + sin(TAU * t) * 106 * S, A.y + 67 * S * (1 - cos(TAU * t))]
      const o = sin(t * PI)
      const bow =
        abs(dx) < 105 * S
          ? (paired ? Math.sign(dy) : A.x <= W / 2 ? 1 : -1) * min(215 * S, abs(dy) * 0.68)
          : 0
      return [
        A.x + dx * t + (bow || (-dy / len) * bend) * o,
        A.y + dy * t + (dx / len) * bend * o - 22 * S * o,
      ]
    }
    return { a, b, n, index, at }
  })
  return { rooms, paths, S }
}
export function buildBridge(c, route, S) {
  const { at, n } = route,
    { line, draw, disc, linear } = atelier(c)
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i / n),
      [u, v] = at((i + 1) / n)
    const w = hypot(u - x, v - y),
      h = 100 * S
    const pier = bound((6 * S) / w, 0.07, 0.22)
    const stone = linear(0, min(y, v), 0, max(y, v) + h, '#e29966', '#782f53', '#382247', '#171b40')
    function p(t, z) {
      return [x + (u - x) * t, y + (v - y) * t + z * S]
    }
    const d = [
      p(0, -2),
      p(0, 92),
      p(pier, 92),
      p(pier, 53),
      [...p(pier, 7), ...p(1 - pier, 7), ...p(1 - pier, 53)],
      p(1 - pier, 92),
      p(1, 92),
      p(1, -2),
    ]
    draw(d, stone, '#2a183d', 1.6 * S)
    draw(
      [
        p(pier, 86),
        p(pier, 53),
        [...p(pier, 7), ...p(1 - pier, 7), ...p(1 - pier, 53)],
        p(1 - pier, 85),
      ],
      null,
      '#ffb768',
      2 * S,
    )
    draw([p(0.01, 51), [...p(0.08, -6), ...p(0.92, -6), ...p(0.99, 51)]], null, '#fed0829e', 1.4 * S)
    for (let j = 1; j < 9; j++)
      line(...p(j / 9, 5), ...p(j / 9, 10 + 28 * (j / 4.5 - 1) ** 2), '#78353b', 1.1 * S)
    line(...p(0, -4), ...p(1, -4), '#241533', 12 * S)
    line(...p(0, -5), ...p(1, -5), '#bc754e', 8 * S)
    line(...p(0, -6), ...p(1, -6), '#ffe397', 2 * S)
    line(...p(0, 2), ...p(1, 2), '#ffb375', 2 * S)
    for (let j = 0; j < 2; j++) {
      line(...p(j, 1), ...p(j, -14), '#874650', 6 * S)
      disc(...p(j, -16), 3 * S, paper)
    }
  }
}
export function island(c, room) {
  const { x, y, s, h, i, degree } = room
  const { oval, line } = atelier(c),
    r = dice(444 + i)
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  oval(0, 82, 128, 21, '#050e3044')
  for (let j = 0; j < 6; j++)
    oval(0, 77, 85 + j * 10, 12 + j * 3, null, j % 2 ? '#5bd9bb5c' : '#ffc6666e', 1.4)
  for (let j = 0; j < 150; j++) {
    const d = r() * 121,
      xx = (r() + r() - 1) * (65 + d * 0.21)
    line(
      xx,
      87 + d,
      xx + 1 + r() * 24,
      87 + d,
      r() < 0.21 ? '#ffe17a80' : r() < 0.4 ? '#ef716170' : '#09183862',
      r() ** 2 * 4 + 0.4,
    )
  }
  tower(c, i, h, degree)
  c.restore()
}
export function cityPainting(c, W, plan) {
  const { S, rooms, paths } = plan
  panorama(c, W)
  const { line, star, halo, disc } = atelier(c)
  const order = rooms.slice().sort((a, b) => a.y - b.y)
  const depth = (p) => rooms[p.a].y + rooms[p.b].y
  for (const p of paths.slice().sort((a, b) => depth(a) - depth(b))) buildBridge(c, p, S)
  for (const r of order) island(c, r)
  for (const { x, peak, s } of rooms) {
    star(x, peak, 8 * s, paper)
    halo(x, peak, 19 * s, '#ffcf5893')
  }
  // Tiny sailing boats occupy the quiet spaces.
  for (const [X, y, k] of [
    [0.28, 904, 0.83],
    [0.76, 866, 0.61],
    [0.58, 598, 0.57],
    [0.36, 644, 0.37],
    [0.1, 770, 0.45],
    [0.9, 783, 0.22],
  ]) {
    c.save()
    c.translate(W * X, y)
    c.scale(S * k, S * k)
    const { draw } = atelier(c)
    draw(
      [
        [-41, -6],
        [28, -5],
        [15, 4],
        [-25, 4],
      ],
      '#241637',
      brass,
    )
    line(-4, 0, -4, -61, paper, 1.3)
    draw(
      [
        [-6, -57],
        [-17, -27, -35, -14],
        [-23, -10, -6, -9],
      ],
      '#ffb177',
      brass,
    )
    draw(
      [
        [0, -47],
        [18, -28, 17, -9],
        [1, -12],
      ],
      '#d64549',
      brass,
    )
    disc(13, -5, 3, paper)
    halo(13, -5, 16, '#ffb550a9')
    for (let j = 0; j < 8; j++)
      line(-16 + sin(j) * 10, 8 + j * 3, 17 + cos(j) * 10, 8 + j * 3, '#ffb2749c', 1.2)
    c.restore()
  }
  const r = dice(193)
  for (let i = 0; i < W * 21; i++) {
    c.fillStyle = r() < 0.5 ? '#fff3b514' : '#11102014'
    c.fillRect(r() * W, r() * 1000, 1.25, 1.25)
  }
}

export function illuminate(c, W, plan, t, pulses, ring, selected, start, still) {
  const { line, halo, star, disc, oval, draw } = atelier(c)
  const { paths, rooms, S } = plan
  const path = paths[selected]
  if (path) {
    const track = Array.from({ length: 65 }, (_, i) => path.at(i / 64))
    draw(track, null, '#ffdc802a', 12 * S)
    c.setLineDash([4 * S, 7 * S])
    draw(track, null, '#fff3ac', 2.3 * S)
    c.setLineDash([])
    const mid = path.at(0.5),
      [x, y] = path.at(0.52)
    c.save()
    c.translate(...mid)
    c.rotate(Math.atan2(y - mid[1], x - mid[0]))
    draw(
      [
        [-8 * S, -7 * S],
        [10 * S, 0],
        [-8 * S, 7 * S],
        [-5 * S, 0],
      ],
      paper,
      night,
      1,
    )
    c.restore()
  }
  for (const { index, phase } of pulses) {
    const [x, y] = paths[index].at(phase)
    halo(x, y - 7 * S, 29 * S, '#ffb64ddb')
    disc(x, y - 7 * S, 4 * S, paper)
    star(x, y - 7 * S, 11 * S, 'white')
  }
  for (let j = 0; j < 65; j++) {
    const x = W * (0.5 + 0.48 * sin(j * 239.616 + t * 0.009)),
      y = 465 + 525 * ((j * 0.61803) % 1) + sin(j * 5 + t) * 7
    c.globalAlpha = 0.4 + 0.4 * sin(j + t)
    oval(x, y, 2 + 11 * pow(0.5 + 0.5 * sin(j * 3 + t), 3), 1.05, '#ffd388')
  }
  c.globalAlpha = 1
  for (const { x, y, s, i, peak } of rooms) {
    const on = bound(1 - ring[i] / 2.5, 0, 1),
      r = max(12, 16 * S)
    if (on) {
      c.globalAlpha = on
      halo(x, peak, 103 * s, pigments[i] + 'cc')
      star(x, peak, 28 * s, '#fffbd7')
      oval(
        x,
        y + 65 * s,
        100 * s + (1 - on) * 80 * s,
        23 * s + (1 - on) * 20 * s,
        null,
        pigments[i],
        3 * s,
      )
      c.globalAlpha = 1
    }
    if (i === start || i === path?.a || i === path?.b) {
      const Y = y + 8 * s
      disc(x, Y, r + 2, night, pigments[i], 2)
      disc(x, Y, r - 1, null, '#f1bb7677')
      c.fillStyle = paper
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold ' + round(1.03 * r) + 'px Georgia,serif'
      c.fillText(roomNames[i], x, Y + 1)
    }
  }
}

// A perspective cut through the selected passage. A bay is the distance
// between consecutive transverse arches. The camera moves one bay per tick.
export function arcadeView(c, W, span, distance, t) {
  const { draw, star, line, oval, disc, arch, linear, halo, box } = atelier(c)
  const lens = min(W * 0.55, 610),
    V = 536
  const tint = pigments[span.b],
    red = shades[span.a]
  const z0 = 0.86 - 0.86 * distance,
    scale = (i) => lens / max(0.105, z0 + 0.86 * i)
  const point = (i, x, y) => [x * scale(i), y * scale(i)]
  c.save()
  c.translate(W / 2, V)
  // The entrance to the far tower.
  c.save()
  const end = scale(span.n + 0.66)
  c.scale(end, end)
  box(-1.7, -2.5, 3.4, 3.8, linear(-1.6, 0, 2, 0, '#402039', '#b95d48', '#633550'))
  arch(0, 1.2, 1.2, 3, '#142347', brass, 0.075)
  arch(0, 1.2, 1, 2.86, linear(0, -1.6, 0, 1.2, '#240e41', red, tint), paper, 0.036)
  for (let j = -3; j <= 3; j++) line(j * 0.23, -1.43 + abs(j) * 0.096, j * 0.23, 1.2, '#27163884', 0.025)
  halo(0, -0.32, 1.74, tint + '99')
  disc(0, -0.32, 0.65, night, brass, 0.055)
  disc(0, -0.32, 0.55, null, tint, 0.018)
  for (let j = 0; j < 24; j++)
    star(0.61 * cos((j * PI) / 12), -0.32 + 0.61 * sin((j * PI) / 12), 0.041, paper)
  c.fillStyle = paper
  c.font = 'bold 0.45px Georgia'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(roomNames[span.b], 0, -0.31)
  c.restore()
  // Mosaic pavement and a painted vault. Clip the nearest bay at the eye.
  const face = (i, u, v, x, y, color, edge, weight) =>
    draw(
      [point(i, u, v), point(i + 1, u, v), point(i + 1, x, y), point(i, x, y), point(i, u, v)],
      color,
      edge,
      weight,
    )
  for (let i = span.n; i >= -1; i--) {
    if (z0 + (i + 1) * 0.86 <= 0.105) continue
    const k = scale(i),
      l = scale(i + 1)
    face(i, -1.48, 1, 1.48, 1, '#252c4e')
    face(i, -1.48, -1.62, 1.48, -1.62, '#121934')
    for (let j = -4; j < 4; j++) {
      const x = j * 0.25
      for (let m = 0; m < 2; m++) {
        const a = i + 0.5 * m,
          b = a + 0.5
        const A = point(a, x, 1),
          B = point(b, x, 1),
          C = point(b, x + 0.25, 1),
          D = point(a, x + 0.25, 1)
        const mix = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        const even = (j + m) % 2 === 0
        draw([A, B, C, D, A], even ? '#304876' : '#15284c', '#8f7c76', 0.6)
        draw(
          [mix(A, B), mix(B, C), mix(C, D), mix(A, D), mix(A, B)],
          even ? '#236477' : '#422e50',
          '#c99559',
          0.8,
        )
      }
    }
    for (const side of [-1, 1]) {
      for (const [x, u, f] of [
        [0.97, 1.22, '#b67b45'],
        [0.98, 1.16, '#6c3042'],
        [0.999, 1.14, red],
        [0.48, 0.5, brass],
        [0.42, 0.44, '#b66f45'],
      ]) {
        face(i, side * x, 1, side * u, 1, f)
      }
      // Cornice, parapet, window and the ribs that join one bay to the next.
      face(i, side, 1, side, 0.63, '#442c48')
      face(i, side, 0.63, side, 0.55, brass)
      face(i, side, 0.615, side, 0.59, '#fee195')
      for (let j = 0; j < 6; j++) {
        const d = i + j / 6
        draw(
          [
            point(d, side, 0.68),
            point(d + 0.115, side, 0.68),
            point(d + 0.115, side, 0.94),
            point(d, side, 0.94),
          ],
          '#142744',
          brass,
          1,
        )
      }
      const X = side
      draw(
        [
          point(i, X, -0.02),
          [...point(i + 0.18, X, -0.99), ...point(i + 0.85, X, -0.99), ...point(i + 1, X, -0.02)],
          point(i + 1, X, -1.7),
          point(i, X, -1.7),
        ],
        side < 0 ? '#1c2344' : '#39203c',
        '#ffca7b',
        max(1, 0.014 * l),
      )
      face(i, side, -0.52, 0, -1.62, side < 0 ? '#17335a' : '#1b2c51')
      for (let j = 0; j < 6; j++) {
        const f = j / 6
        face(
          i,
          side * f,
          -1.62 + f * 1.1,
          side * (f + 0.014),
          -1.62 + (f + 0.014) * 1.1,
          j === 0 ? '#f8c573' : '#437794',
        )
      }
    }
    // Harsh bands of sunset across the polished floor.
    draw(
      [point(i, -1, 1), point(i + 0.36, -1, 1), point(i + 0.9, 1, 1), point(i + 0.54, 1, 1)],
      '#ffbb6d33',
    )
    if (i < 0 || z0 + i * 0.86 < 0.11) continue
    c.save()
    c.scale(k, k)
    const stone = linear(-1.32, 0, 1.32, 0, '#391e40', '#ce7955', '#ffe29d', '#5b3859', '#291737')
    const vault = [
      [-1, -0.27],
      [-0.95, -0.96, -0.31, -0.96, 0, -1.37],
      [0.31, -0.96, 0.95, -0.96, 1, -0.27],
    ]
    draw([...vault, [1.38, -0.27], [1.38, -1.96], [-1.38, -1.96], [-1.38, -0.27]], '#161e42')
    for (const [w, color] of [
      [0.32, '#592047'],
      [0.295, brass],
      [0.27, '#122740'],
      [0.225, '#23747a'],
      [0.195, '#e5b464'],
      [0.17, '#481d39'],
      [0.14, red],
      [0.104, '#f5b969'],
      [0.067, stone],
      [0.022, paper],
    ])
      draw(vault, null, color, w)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      const paint = linear(0.89, 0, 1.13, 0, '#fff1b4', '#c77f60', '#754157', '#382044')
      box(0.895, -0.25, 0.23, 1.25, paint)
      for (let j = 0; j < 6; j++)
        line(0.92 + j * 0.035, -0.23, 0.92 + j * 0.035, 0.91, '#652c4c88', 0.01)
      for (const [y, w, h, f] of [
        [0.81, 0.27, 0.08, brass],
        [0.87, 0.34, 0.115, paint],
        [0.958, 0.4, 0.055, '#3c2140'],
        [-0.32, 0.33, 0.1, paint],
        [-0.34, 0.44, 0.045, brass],
        [-0.27, 0.34, 0.025, paper],
        [-0.23, 0.3, 0.023, '#d36937'],
      ])
        box(1 - w / 2, y, w, h, f)
      for (let j = 0; j < 20; j++) {
        const u = j / 20,
          d = 1 - u
        const x = d ** 3 + 3 * d * d * u * 0.95 + 3 * d * u * u * 0.31
        const y = -0.27 * d ** 3 - 2.88 * d * u - 1.37 * u ** 3
        star(x, y, 0.037, j % 2 ? tint : paper)
      }
      // Suspended pierced lamps.
      const x = 0.765,
        y = -0.074 + 0.05 * sin(i + span.b)
      line(x, -0.744, x, y, brass, 0.008)
      draw(
        [
          [x, y - 0.08],
          [x - 0.069, y + 0.04],
          [x - 0.03, y + 0.142],
          [x + 0.03, y + 0.142],
          [x + 0.069, y + 0.04],
          [x, y - 0.08],
        ],
        '#ffab36',
        paper,
        0.009,
      )
      halo(x, y + 0.06, 0.29, '#ffac3699')
      star(x, y + 0.04, 0.103, paper)
      c.restore()
    }
    disc(0, -1.31, 0.112, night, brass, 0.016)
    star(0, -1.31, 0.101, tint)
    c.restore()
  }
  const progress = distance % 1
  const light = scale(distance + 0.85)
  const x = 0.11 * sin(t * 2) * light,
    y = 0.09 * cos(t * 1.7) * light
  c.globalAlpha = 0.67
  halo(x, y, 0.255 * light, tint + '9c')
  c.globalAlpha = 1
  star(x, y, light * (0.048 + 0.04 * progress), paper)
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4 + t * 0.98,
      r = light * (0.03 + 0.12 * (i / 23))
    disc(x + r * cos(a), y + r * sin(a), 1 + 1.4 * sin(i) ** 2, tint)
  }
  c.restore()
}
