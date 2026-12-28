// Shared by the editor, the standalone instrument and the vector press.
// Screen coordinates are positive downwards. The soil line is y = 0.
const { sin, cos, PI, atan2, hypot, min, max, abs, round, exp } = Math
const clamp = (x, lo, hi) => max(lo, min(x, hi))
function generator(seed) {
  let n = seed % 2147483647 || 1
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}

export function seedFrom(points) {
  // Sample by distance. A pause, a fast display or a coalesced pointer event
  // should not by itself change the weight given to a section of the stroke.
  const clean = [],
    distances = []
  let length = 0
  for (const [x, y] of points) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    const last = clean.at(-1)
    if (last) {
      const d = hypot(x - last[0], y - last[1])
      if (!d) continue
      length += d
    }
    clean.push([x, y])
    distances.push(length)
  }
  if (!length) return
  const samples = []
  for (let j = 0, i = 1; j <= 24; j++) {
    const d = (j * length) / 24
    while (i < clean.length - 1 && d > distances[i]) i++
    const f = (d - distances[i - 1]) / (distances[i] - distances[i - 1])
    samples.push(clean[i - 1].map((v, k) => v + (clean[i][k] - v) * f))
  }
  const x = samples.map((p) => p[0]),
    y = samples.map((p) => p[1])
  const X = (max(...x) + min(...x)) / 2,
    Y = (max(...y) + min(...y)) / 2
  const scale = max(max(...x) - min(...x), max(...y) - min(...y))
  if (!scale) return
  return {
    mark: samples.map(([a, b]) => [round((1000 * (a - X)) / scale), round((1000 * (b - Y)) / scale)]),
    age: 0,
    bias: 0,
  }
}
export const founder = seedFrom([
  [10, 600],
  [56, 519],
  [57, 460],
  [23, 407],
  [-54, 335],
  [-65, 302],
  [-49, 249],
  [48, 153],
  [62, 111],
  [58, 61],
  [31, 0],
])

export function readSeed(data) {
  if (
    !Array.isArray(data?.mark) ||
    data.mark.length !== 25 ||
    !Number.isSafeInteger(data.age) ||
    data.age < 0 ||
    data.age > 1e12 ||
    !Number.isFinite(data.bias) ||
    abs(data.bias) > 1
  )
    return
  const mark = []
  for (const p of data.mark) {
    if (
      !Array.isArray(p) ||
      p.length !== 2 ||
      !Number.isInteger(p[0]) ||
      !Number.isInteger(p[1]) ||
      abs(p[0]) > 500 ||
      abs(p[1]) > 500
    )
      return
    mark.push([p[0], p[1]])
  }
  if (!mark.some(([x, y]) => x !== mark[0][0] || y !== mark[0][1])) return
  return { mark, age: data.age, bias: data.bias }
}
export function seededCopy(html, data) {
  const marker = '<script type="application/json" id="physis-seed">'
  const seed = readSeed(data),
    at = html.indexOf(marker)
  if (!seed || at < 0) return
  const end = html.indexOf('</script>', at + marker.length)
  if (end < 0) return
  return html.slice(0, at + marker.length) + JSON.stringify(seed) + html.slice(end)
}

function signature(mark) {
  const [x, y] = mark[0],
    [u, v] = mark.at(-1)
  let [dx, dy] = [u - x, v - y]
  // Closed shapes borrow a direction from the point farthest from the start.
  if (hypot(dx, dy) < 140)
    for (const [a, b] of mark) {
      if (hypot(a - x, b - y) > hypot(dx, dy)) {
        dx = a - x
        dy = b - y
      }
    }
  const length = hypot(dx, dy)
  const wave = mark.map(
    ([a, b], i) => ((b - y - ((v - y) * i) / 24) * dx - (a - x - ((u - x) * i) / 24) * dy) / length,
  )
  const extent = max(270, ...wave.map(abs))
  const bend = wave.map((x) => x / extent)
  const variation = bend.slice(1).reduce((s, n, i) => s + abs(n - bend[i]), 0)
  const key = mark.flat().reduce((n, v) => (n * 997 + v + 501) % 2147483647, 7)
  return { key, bend, spread: clamp(variation * 0.052, 0, 0.32), lean: atan2(u - x, y - v) }
}

export function grow(seed) {
  const { key, bend, spread, lean } = signature(seed.mark)
  const { age, bias } = seed
  // The environment changes more slowly than the new shoots. A deficit
  // measured this season is still useful information next season.
  const light = sin(age * 0.165 + 0.95) * 306,
    water = sin(age * 0.233 - 0.67) * 332
  const phase = age * 2.39996323 + key * 0.0001
  function half(root) {
    const rand = generator(key)
    const sign = root ? -1 : 1
    const target = root ? water : light
    const branches = []
    let total = 0,
      tips = 0
    function growBranch(x, y, angle, len, depth) {
      const id = branches.length
      // Every twig carries the same signed offsets, reduced at finer scales.
      const nx = cos(angle),
        ny = sin(angle)
      const points = []
      for (let j = 0; j <= 24; j++) {
        const along = (len * j) / 24
        const off = sign * len * bend[j] * (depth === 0 ? 0.32 : 0.14)
        points.push([x + sign * ny * along + nx * off, y - sign * nx * along + ny * off])
      }
      const [X, Y] = points[24]
      const branch = { points, angle, depth, len, id }
      branches.push(branch)
      if (depth === 4) {
        const resource = exp(-(((X - target) / 378) ** 2)) * clamp(abs(Y) / 471, 0.14, 1)
        branch.resource = resource
        total += resource
        tips++
        return
      }
      const fan = [1.08, 0.85, 0.67, 0.62][depth] + spread * 0.42 + (root ? 0.095 : 0)
      const offsets = depth === 3 ? [-0.73, 0.73] : [-1, 0, 1]
      for (const offset of offsets) {
        const j = offset === 0 ? 24 : depth === 3 ? 24 : round(13 + rand() * 10)
        const [a, b] = points[j]
        const heading =
          angle * 0.74 +
          offset * fan +
          sign * (target - a) * 0.00031 +
          (rand() - 0.5) * 0.37 +
          0.195 * sin(phase + id * 8.32 + j) +
          0.18 * bend[j]
        const length =
          len * (depth === 0 ? 0.858 : 0.74) * (0.89 + rand() * 0.2) * (offset === 0 ? 0.88 : 1)
        growBranch(a, b, clamp(heading, -1.9, 1.9), length, depth + 1)
      }
    }
    growBranch(
      0,
      0,
      sign * (0.097 * sin(lean) + 0.052 * sin(phase)) + sign * target * 0.00018,
      (root ? 218 : 224) * (1 + sign * bias * 0.24),
      0,
    )
    return { branches, resource: total / tips }
  }
  const crown = half(false),
    roots = half(true)
  return { seed, key, phase, bend, light, water, crown, roots }
}
export function successor(tree) {
  // A deficit directs more of the next season's growth to that side.
  const { mark, age, bias } = tree.seed
  const allocation = clamp(0.5 * bias + 1.15 * (tree.roots.resource - tree.crown.resource), -1, 1)
  return { mark, age: age + 1, bias: round(allocation * 10000) / 10000 }
}

// Three voices leave the seed. Curvature sets the delays, while the
// balance between light and water changes the timing of the return paths.
export function bloomScore(tree) {
  const { bend, seed, roots, crown } = tree
  const paths = [
    [0, 1],
    [0, 4],
    [0, 6],
    [1, 2],
    [2, 1],
    [4, 3],
    [3, 4],
    [6, 5],
    [5, 7],
    [7, 6],
  ]
  const stars = [
    [0.07, 0.58],
    [0.145, 0.235],
    [0.35, 0.09],
    [0.594, 0.095],
    [0.84, 0.235],
    [0.93, 0.57],
    [0.731, 0.835],
    [0.277, 0.87],
  ]
  const edges = paths.map(([a, b], i) => {
    const [x, y] = stars[a],
      [u, v] = stars[b],
      shade = i % 2 ? roots.resource : crown.resource
    const duration = clamp(
      round(3.2 + 2.8 * bend[(i * 5 + 3) % 25] + 3 * (1 - shade) + (i % 2 ? -2 : 2) * seed.bias),
      1,
      11,
    )
    const points = []
    for (let j = 2; j < 24; j += 2) {
      const f = j / 24,
        h = 0.236 * sin(f * PI) + 0.25 * bend[j]
      points.push(
        [x + (u - x) * f + (v - y) * h, y + (v - y) * f - (u - x) * h].map(
          (n) => round(clamp(n, 0.025, 0.975) * 1000) / 1000,
        ),
      )
    }
    return [a, b, duration, points]
  })
  return { start: 0, edges }
}

// The same vector drawing is used for screen, print and film. It has no
// external assets, foreign markup, text supplied by the page or scripts.
const q = (x) => round(10 * x) / 10
const seq = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('')
const pt = ([x, y]) => q(x) + ' ' + q(y)
const disk = (x, y, r, color, o = 1) =>
  '<circle cx="' +
  q(x) +
  '" cy="' +
  q(y) +
  '" r="' +
  q(r) +
  '" fill="' +
  color +
  '" opacity="' +
  o +
  '"/>'
const path = (d, color, width = 1, fill = 'none', attrs = '') =>
  '<path d="' +
  d +
  '" fill="' +
  fill +
  '" stroke="' +
  color +
  '" stroke-width="' +
  width +
  '" ' +
  attrs +
  '/>'
const ring = (x, y, r, col, width = 1, attrs = '') =>
  '<circle cx="' +
  q(x) +
  '" cy="' +
  q(y) +
  '" r="' +
  q(r) +
  '" fill="none" stroke="' +
  col +
  '" stroke-width="' +
  width +
  '" ' +
  attrs +
  '/>'
const use = (name, x, y, a = 0, s = 1, sy = s) =>
  '<use href="#' +
  name +
  '" transform="translate(' +
  pt([x, y]) +
  ') rotate(' +
  q(a) +
  ') scale(' +
  s.toFixed(3) +
  ' ' +
  sy.toFixed(3) +
  ')"/>'
const group = (s, attrs) => '<g ' + attrs + '>' + s + '</g>'
const stroke = (points) => 'M' + points.map(pt).join('L')
const radial = (id, a, b) =>
  '<radialGradient id="' +
  id +
  '"><stop stop-color="' +
  a +
  '"/><stop offset="1" stop-color="' +
  b +
  '" stop-opacity="0"/></radialGradient>'
const linear = (id, a, b) =>
  '<linearGradient id="' +
  id +
  '" x2="0%" y2="100%"><stop stop-color="' +
  a +
  '"/><stop offset="100%" stop-color="' +
  b +
  '"/></linearGradient>'
function engraving() {
  const rand = generator(7783)
  let defs =
    linear('sky', '#efe2c4', '#fff4d6') +
    linear('deep', '#102f38', '#041321') +
    radial('halo', '#ffd67c', '#ffd67c') +
    radial('aqua', '#65fbde', '#65fbde') +
    radial('shine', '#ffce62', '#ffba64') +
    radial('wash', '#c6e3d0', '#ebd3b2')
  defs +=
    '<pattern id="grain" width="120" height="111" patternUnits="userSpaceOnUse">' +
    seq(490, () =>
      disk(rand() * 120, rand() * 111, rand() * 0.8 + 0.09, rand() > 0.45 ? '#613719' : '#ffe8c4', 0.25),
    ) +
    '</pattern>'
  defs +=
    '<g id="star"><path d="M0 -8Q.8 -.5 6 0Q.5 1 0 8Q-.3 1 -6 0Q-.5 -.5 0 -8" fill="currentColor"/></g>'
  const leaves = [
    ['#203f3c', '#406351', '#b2b46b'],
    ['#12484b', '#31766b', '#c8bb68'],
    ['#43684e', '#708653', '#cfce76'],
    ['#304f45', '#586847', '#daa153'],
    ['#075057', '#2c675e', '#b0c878'],
    ['#9c4e2d', '#c77832', '#f3c365'],
  ]
  leaves.forEach(([shade, lit, vein], j) => {
    const bend = j % 3 === 0 ? 23 : -7
    const edge = 'M0 0 Q-28 -36 ' + bend + ' -100 Q39 -51 0 0'
    let ink = path(edge, '#243f32', 0.8, shade)
    ink += path('M0 0 Q2 -58 ' + bend + ' -100 Q39 -51 0 0', lit, 0.3, lit)
    ink += path('M0 5 Q2 -58 ' + bend + ' -100', vein, 1.35)
    for (let k = 1; k < 13; k++) {
      const t = k / 15
      const x = t * t * bend + 4 * t * (1 - t)
      ink += path(
        'M' +
          pt([x, -t * 100]) +
          'q-6 -5 ' +
          pt([-12 * sin(PI * t), -17 + 7 * t]) +
          ' M' +
          pt([x, -t * 100]) +
          'q7 -4 ' +
          pt([16 * sin(PI * t), -10]),
        vein,
        0.62,
        'none',
        'opacity=".84"',
      )
    }
    defs += group(ink, 'id="leaf' + j + '"')
  })
  // Individual petals have a shaded fold, a bright rim and fine radial veins.
  const flowers = [
    ['#821e22', '#db4024', '#ff8c40', '#ffc375'],
    ['#a4372e', '#f08866', '#ffa88b', '#ffdda5'],
    ['#a24915', '#e89a1a', '#ffcb3f', '#fff1aa'],
    ['#87273f', '#bc3351', '#ea6c70', '#ffcaab'],
    ['#ae642a', '#ffca8d', '#ffebc5', '#fff7da'],
  ]
  flowers.forEach(([dark, base, light, rim], j) => {
    defs += linear('fold' + j, light, dark)
    let petal = path(
      'M0 0C-10 -11 -24 -41 -12 -49Q-8 -52 -3 -48Q2 -54 7 -51Q23 -51 14 -27Q9 -9 0 0',
      dark,
      0.62,
      'url(#fold' + j + ')',
    )
    petal += path('M0 -4Q-11 -36 -5 -46Q-11 -48 -14 -43Q-16 -30 0 -4', base, 0.45, base)
    petal += path('M-13 -47 Q-8 -52 -3 -48 Q2 -54 7 -51 Q12 -51 15 -45', rim, 1.4)
    petal += seq(6, (i) =>
      path(
        'M0 -6 Q' + pt([i * 5 - 13, -34]) + ' ' + pt([i * 5 - 12, -43 + sin(i) * 3]),
        rim,
        0.55,
        'none',
        'opacity=".58"',
      ),
    )
    defs += group(petal, 'id="petal' + j + '"')
    let flower = disk(0, 0, 38, dark)
    for (let tier = 0; tier < 2; tier++) {
      const n = (tier ? 9 : 13) + (j % 3)
      flower += seq(n, (i) =>
        use(
          'petal' + j,
          0,
          0,
          (360 * i) / n + 22 * tier + 4 * rand(),
          tier ? 0.76 : 1,
          (tier ? 0.73 : 1) * (0.91 + 0.19 * rand()),
        ),
      )
    }
    flower += disk(0, 0, 15, '#5a2822') + ring(0, 0, 16, '#af5626', 1.1)
    flower += seq(35, (i) => {
      const a = i * 2.39996,
        r = Math.sqrt(i / 35) * 16
      return disk(cos(a) * r, sin(a) * r, 1 + rand() * 1.45, i % 3 ? '#ffbd33' : '#ffef94')
    })
    defs += group(flower, 'id="bloom' + j + '"')
  })
  const bee =
    path(
      'M0 2 C-32 -3 -38 -40 -15 -27 Q1 -17 0 2 M0 2 C33 -8 32 -39 14 -26 Q1 -14 0 2',
      '#604529',
      1.3,
      '#fffaeb',
      'fill-opacity=".83"',
    ) +
    path('M-2 -1 Q-8 -13 -22 -24 M3 0L20 -24 M-6 -8l-4 -15M6 -9l4 -13', '#ac895d', 1) +
    '<ellipse rx="7" ry="13" fill="#d38b18" stroke="#332e22" stroke-width="2"/>' +
    path('M-6 0h12M-6 6h12', '#332e22', 3.6) +
    disk(0, -9, 6, '#332e22') +
    path('M-2 -9q1 -10 -9 -11 M3 -9q-1 -10 8 -11', '#443824', 1.1)
  defs += group(bee, 'id="bee"')
  return '<defs>' + defs + '</defs>'
}
function firmament(width, light, water) {
  const r = generator(18541),
    edge = width / 2
  let paper =
    '<path d="M-' +
    edge +
    ' -660h' +
    width +
    'v660H-' +
    edge +
    'z" fill="url(#sky)"/>' +
    '<path d="M-' +
    edge +
    ' 0h' +
    width +
    'v340H-' +
    edge +
    'z" fill="url(#deep)"/>'
  paper += disk(0, -304, 628, 'url(#wash)', 0.71)
  paper += disk(light, -421, 235, 'url(#halo)', 0.53)
  paper +=
    disk(light, -421, 98, '#edb03e', 0.76) +
    ring(light, -421, 104, '#c17c1e', 1.2) +
    ring(light, -421, 111, '#b68737', 0.9, 'stroke-dasharray="1 4"')
  paper += group(
    seq(128, (i) => {
      const a = (PI * i) / 64,
        n = i % 8 === 0 ? 161 : i % 2 ? 128 : 138
      return path(
        'M' +
          pt([light + 113 * cos(a), -421 + 113 * sin(a)]) +
          'L' +
          pt([light + n * cos(a), -421 + n * sin(a)]),
        '#c3882d',
        i % 2 ? 0.55 : 1.3,
      )
    }),
    'opacity=".68"',
  )
  // The astrolabe and its reflection have a common pivot at the seed.
  let chart = ''
  for (const n of [169, 344, 540, 552, 609]) {
    chart += ring(0, 0, n, '#a98042', 0.9, n === 344 || n === 609 ? 'stroke-dasharray="3 7"' : '')
  }
  for (let i = 0; i < 121; i++) {
    const a = (i * PI) / 120,
      n = i % 10 ? (i % 5 ? 546 : 561) : 578
    chart += path(
      'M' + pt([540 * cos(a), -540 * sin(a)]) + 'L' + pt([n * cos(a), -n * sin(a)]),
      '#9f7429',
      1,
    )
    if (!(i % 10)) chart += use('star', 582 * cos(a), -582 * sin(a), 0, 1.45)
  }
  chart += path(
    'M0 0L-485 -300L485 -300Z M0 -630V0 M-410 -416L-270 0L450 -317 M440 -400L185 0L-420 -292',
    '#997339',
    0.85,
  )
  paper += group(chart, 'color="#926731" opacity=".42"')
  // Distant, overlapping contours on the horizon.
  for (let k = 0; k < 6; k++) {
    const ridge = []
    let noise = 0
    for (let x = -edge; x < edge + 6; x += 6) {
      noise = noise * 0.93 + (r() - 0.5) * 8
      const y =
        -(0.16 + 0.84 * min(1, abs(x / edge) * 1.3)) *
        (150 - k * 24 + sin(x * 0.011 + 1.51 * k) * 36 + sin(x * 0.025 + k) * 21 + noise)
      ridge.push([x, min(-1, y)])
    }
    paper += path(
      stroke(ridge) + 'V0H-' + edge + 'Z',
      'none',
      0,
      ['#dcc692', '#e3ac65', '#adaa7b', '#6e9683', '#35726a', '#15414b'][k],
      'opacity=".66"',
    )
  }
  for (const side of [-1, 1]) {
    let forest = ''
    for (let i = 0; i < 180; i++) {
      const x = edge * (0.24 + r() * 0.76),
        y = r() ** 3 * 82 * (x / edge) ** 2 + 4
      forest += path(
        'M' + pt([x, 0]) + 'l' + pt([0.105 * y, -y]) + 'l' + pt([y * 0.07, y]) + 'Z',
        'none',
        0,
        i % 3 ? '#143c3c' : '#2f5e52',
      )
    }
    paper += group(forest, 'transform="scale(' + side + ' 1)" opacity=".84"')
    for (let j = 0; j < 5; j++) {
      const x = (0.47 + r() * 0.36) * edge * side,
        y = -230 - r() * 130
      paper += path('M' + pt([x, y]) + 'q10 -3 16 6q6 -12 22 -10q-15 3 -21 15Z', 'none', 0, '#34504b')
    }
  }
  paper +=
    disk(water, 167, 176, 'url(#aqua)', 0.21) +
    ring(water, 167, 60, '#eed196', 1) +
    ring(water, 167, 68, '#ca9c5f', 0.7, 'stroke-dasharray="1 5"')
  paper += path(
    'M' + pt([water - 10, 115]) + 'a53 53 0 1 0 54 81a48 48 0 0 1 -54 -81',
    '#fff5c9',
    1.1,
    '#f2ce82',
  )
  for (let n = 0; n < 10; n++) {
    paper +=
      '<ellipse rx="' +
      (216 + n * 48) +
      '" ry="' +
      (36 + n * 25) +
      '" fill="none" stroke="#80bcb3" stroke-width=".6" stroke-opacity=".29"/>'
  }
  paper += seq(550, () =>
    disk(
      (r() - 0.5) * width,
      r() * 340,
      r() ** 3 * 1.9 + 0.24,
      r() < 0.65 ? '#ffda90' : '#8bdfda',
      0.72,
    ),
  )
  paper += group(
    seq(37, () => use('star', (r() - 0.5) * width, r() * 320, 0, 0.17 + r() * 0.67)),
    'color="#fbda91"',
  )
  paper += path('M-' + edge + ' 0H' + edge, '#dab165', 3)
  return paper
}

// Paint larger stems first. The screen animates these same growth stages.
// Seed coordinates are the only user-originated values, all numeric.
export function plate(tree, width = 1420) {
  const { crown, roots, seed, phase } = tree
  width = clamp(round(width), 250, 4200)
  const mobile = width < 860
  // Fit outlying shapes at the edge of the page without changing the simulation.
  let radius = 0,
    tall = 0,
    deep = 0
  for (const half of [crown, roots])
    for (const branch of half.branches)
      for (const [x, y] of branch.points) {
        radius = max(radius, abs(x))
        tall = max(tall, -y)
        deep = max(deep, y)
      }
  const X = min(clamp((width - 35) / 1115, 0.14, 1.21), (width * 0.424) / max(1, radius))
  const Y = min(mobile ? 0.765 : 0.92, (mobile ? 480 : 565) / max(1, tall))
  const Z = min(0.425, (mobile ? 207 : 245) / max(1, deep))
  const rnd = generator(tree.key)
  const A = clamp((X * Y) ** 0.5, 0.3, 1.08)
  const blossoms = []
  let drawing = group(firmament(width, tree.light * X, tree.water * X), 'class="world"')
  for (const under of [true, false]) {
    const layers = Array.from({ length: 5 }, () => ({ stems: '', leaves: '', ends: '' }))
    for (const { points, depth, id, resource } of (under ? roots : crown).branches) {
      const layer = layers[depth]
      const d = points.map(([x, y]) => [x * X, y * (under ? Z : Y)])
      const size = [21, 12, 6, 3.4, 1.6][depth] * A * (under ? 0.46 : 1)
      const line = stroke(d)
      const wood = under
        ? ['#b76d36', '#e69946', '#db9853', '#f8c368', '#c89061']
        : ['#382c20', '#4c3b25', '#374933', '#445738', '#4e633c']
      layer.stems += path(line, wood[depth], q(size), 'none', 'stroke-linejoin="round"')
      if (depth < 3 || under) {
        layer.stems += path(
          line,
          under ? '#ffe7a1' : '#c08b44',
          max(0.45, q(size * 0.31)),
          'none',
          'opacity=".88"',
        )
      }
      if (!under && depth < 2) {
        layer.stems += seq(4, (i) =>
          path(
            stroke(
              d.map(([x, y], k) => [
                x + size * (0.19 * sin(i * 29) + 0.09 * cos(0.5 * k + i)),
                y + 2 * sin(i),
              ]),
            ),
            '#ffe492',
            0.62,
            'none',
            'opacity=".6"',
          ),
        )
      }
      const [x, y] = d[24]
      if (under) {
        if (depth === 4) {
          const v = 1 + 5 * resource
          layer.ends +=
            disk(x, y, 4 * v, 'url(#aqua)', 0.6) +
            disk(x, y, v * 0.68, '#fff3bb') +
            ring(x, y, v, '#9bcfbc', 0.55)
        }
        for (let j = 4; j <= 22; j += 6) {
          const [a, b] = d[j],
            dir = id % 2 ? -1 : 1
          layer.leaves += path(
            'M' +
              pt([a, b]) +
              'q' +
              pt([dir * (7 + 3 * cos(j)) * A, 6]) +
              ' ' +
              pt([dir * 17 * A, 4 + (j % 4) * 3]),
            '#d8a86a',
            0.68,
          )
        }
        continue
      }
      const n = [3, 6, 6, 5, 4][depth]
      for (let j = 0; j < n; j++) {
        const k = round(4 + (20 * (j + 0.32)) / n),
          [a, b] = d[k],
          [u, v] = d[k - 3]
        const a0 = (atan2(a - u, v - b) * 180) / PI
        const lean = (j % 2 === 0 ? -1 : 1) * (27 + rnd() * 43)
        const variant = rnd() > 0.91 ? 5 : floor5(rnd())
        const s = A * (0.36 + 0.48 * rnd()) * (depth === 4 ? 0.71 : 1)
        layer.leaves += use(
          'leaf' + variant,
          a,
          b,
          a0 + lean,
          s * (lean < 0 ? -1 : 1) * (0.61 + rnd() * 0.58),
          s,
        )
      }
      if (depth === 3 || depth === 2) {
        const spin = rnd() * 2 * PI
        for (let j = 0; j < 7; j++) {
          const a = spin + j * 2.4,
            r = (11 + 21 * rnd()) * A
          const p = x + r * cos(a),
            t = y + r * sin(a)
          layer.leaves +=
            path('M' + pt([x, y]) + 'L' + pt([p, t]), '#916839', 1.1) +
            disk(p, t, 5 * A, '#76311c') +
            disk(p - 1, t - 1, 4 * A, '#ec7a23') +
            disk(p - 2, t - 2, 1.9 * A, '#ffcf53')
        }
      }
      if (depth === 4) {
        const spin = rnd() * 360
        const favorite = (seed.age + round(tree.bend[8] * 5) + 10) % 5
        const shade = rnd() < 0.36 ? favorite : floor5(rnd())
        const s = A * (0.36 + 0.48 * resource + 0.43 * rnd())
        blossoms.push({ x, y, s, shade, spin, resource })
      }
    }
    const side = under ? 'below' : 'above'
    drawing += group(
      layers
        .map(({ stems, leaves }, j) => group(stems + leaves, 'class="stem step' + j + '"'))
        .join('') + group(layers.map((l) => l.ends).join(''), 'class="fruit"'),
      'class="' + side + '"',
    )
  }
  // Prioritize flowers with the best access to sunlight. Keep their centers distinct.
  const visible = []
  for (const bud of blossoms.sort((a, b) => b.s - a.s)) {
    const { x, y, s } = bud
    if (visible.every((p) => hypot(x - p.x, y - p.y) > 35 * (p.s + s))) visible.push(bud)
  }
  drawing += group(
    visible
      .reverse()
      .map(({ x, y, shade, s, spin }) => use('bloom' + shade, x, y, spin, s))
      .join(''),
    'class="fruit"',
  )
  drawing += group(
    seq(4, (j) =>
      use(
        'bee',
        X * [378, -308, 179, -451][j],
        Y * [-384, -482, -562, -279][j] + 12 * sin(phase + j),
        sin(phase * 4 + j) * 33,
        A * [1, 0.75, 0.63, 1.03][j],
      ),
    ),
    'class="bees"',
  )
  const scale = mobile ? 0.74 : 1
  drawing += group(
    disk(0, 0, 54, '#102b2d') +
      ring(0, 0, 54, '#ffc760', 3) +
      ring(0, 0, 43, '#e4ba70', 1.1) +
      seq(40, (i) =>
        disk(48 * cos((i * PI) / 20), 48 * sin((i * PI) / 20), i % 5 === 0 ? 2 : 1, '#f8cb7f'),
      ) +
      path(
        stroke(seed.mark.map(([x, y]) => [x * 0.052, y * 0.052])),
        '#ffdc92',
        3.9,
        'none',
        'stroke-linejoin="round" stroke-linecap="round"',
      ),
    'class="seal" transform="scale(' + scale + ')"',
  )
  drawing +=
    '<rect x="-' +
    width / 2 +
    '" y="-660" width="' +
    width +
    '" height="1000" fill="url(#grain)" pointer-events="none" opacity=".64"/>'
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-' +
    width / 2 +
    ' -660 ' +
    width +
    ' 1000" width="' +
    width +
    '" height="1000" role="img">' +
    '<title>Physis · Generation ' +
    (seed.age + 1) +
    '</title>' +
    engraving() +
    drawing +
    '</svg>'
  )
}
function floor5(n) {
  return Math.floor(5 * n)
}
