import { readScore } from './score.js'

export const roomNames = ['D3', 'A3', 'D4', 'A4', 'D5', 'B4', 'F♯4', 'B3']

// A tone travels one bay per step. A simultaneous arrival rings a bell once.
// Keep this function closed over its arguments. It also runs in the exported module.
export function bells(entrance, bridges) {
  const due = Array(12).fill(0)
  const fire = (room) => {
    due[0] |= 1 << room
  }
  fire(entrance)
  function step() {
    const chord = due.shift()
    due.push(0)
    for (const [from, to, bays] of bridges) {
      if (chord & (1 << from)) due[bays - 1] |= 1 << to
    }
    return chord
  }
  return { step, fire }
}

// Eight sectors of eighteen diamonds. A white keystone marks the start.
// Between the keystone and check stone, each pair is a length in base four.
// These are visible fills in the print. Reading never loads an SVG into the DOM.
export function rimColors(start, bridges) {
  const lengths = Array(64).fill(0)
  for (const [a, b, n] of bridges) lengths[8 * a + b] = n
  const palette = ['#26335f', '#36c9c0', '#ff7050', '#ffe166']
  const stones = []
  for (let a = 0; a < 8; a++) {
    stones.push(a === start ? '#ffffed' : '#96568a')
    let check = a === start ? 1 : 0
    for (let b = 0; b < 8; b++) {
      const n = lengths[8 * a + b]
      for (const v of [n >> 2, n & 3]) {
        stones.push(palette[v])
        check += v
      }
    }
    stones.push(palette[check % 4])
  }
  return stones
}

export function readRose(text) {
  if (typeof text !== 'string' || text.length > 1000000) return
  const stones = Array.from(
    text.matchAll(/<path d="M0 -10L9 0 0 10 -9 0Z" [^<>]*?fill="(#[0-9a-f]{6})"/g),
    (m) => m[1],
  )
  return scoreFromStones(stones)
}

export function scoreFromStones(stones) {
  if (stones.length !== 144) return
  const start = stones.indexOf('#ffffed') / 18,
    edges = []
  const palette = ['#26335f', '#36c9c0', '#ff7050', '#ffe166']
  for (let i = 0; i < 64; i++) {
    const j = 18 * Math.floor(i / 8) + 2 * (i % 8) + 1
    const n = 4 * palette.indexOf(stones[j]) + palette.indexOf(stones[j + 1])
    if (n) edges.push([Math.floor(i / 8), i % 8, n, []])
  }
  const city = readScore({ start, edges })
  if (city && rimColors(start, edges).every((s, i) => s === stones[i])) return city
}

export function glassOf(city) {
  const q = bells(city.start, city.edges)
  return rose(
    Array.from({ length: 48 }, () => q.step()),
    rimColors(city.start, city.edges),
  )
}

// Each pair of facing rose petals receives eight successive chords.
// Every lit pane has a time (row) and a pitch (column) in the running program.
export function rose(chords, stones) {
  const colors = ['#ff7748', '#f8c15b', '#66d5bc', '#36d8ff', '#b2abff', '#ff709c', '#fc9950', '#fff2af']
  const deep = ['#3a2242', '#2c2843', '#083b4a', '#10365e', '#252962', '#411e44', '#54243d', '#19414b']
  const ink = '#100f24',
    gold = '#f8c668',
    ivory = '#fff5bc',
    mint = '#48bdb5'
  const group = (d, t) => '<g transform="' + t + '">' + d + '</g>'
  const turn = (d, a) => group(d, 'rotate(' + a + ')')
  const move = (d, x, y) => group(d, 'translate(' + x + ' ' + y + ')')
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
  const path = (d, fill, stroke = ink, w = 2) =>
    '<path d="' + d + '" stroke="' + stroke + '" stroke-width="' + w + '" fill="' + fill + '"/>'
  const circle = (r, f = 'none', s = ink, w = 2) =>
    '<circle r="' + r + '" fill="' + f + '" stroke="' + s + '" stroke-width="' + w + '"/>'
  const radial = (id, a, b) =>
    '<radialGradient id="' +
    id +
    '"><stop stop-color="' +
    a +
    '"/><stop offset="1" stop-color="' +
    b +
    '"/></radialGradient>'
  const glass = (i, on) => (on ? 'url(#gem' + i + ')' : deep[i])
  const star = (r, light) =>
    circle(r, light, gold, 1) +
    many(8, (j) => turn(path('M0 0L-2 -4 0 -' + r + ' 2 -4Z', j % 2 ? gold : ivory, 'none'), 45 * j))
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000" stroke-linejoin="round"><title>Amphion · Forty-eight chords in glass</title><defs>'
  svg +=
    many(8, (i) => radial('gem' + i, ivory, colors[i])) +
    radial('frame', '#255f71', ink) +
    radial('heart', ivory, '#fd733b') +
    '</defs>'
  svg +=
    circle(495, 'url(#frame)', gold, 3) +
    circle(487, 'none', '#a36c46', 2) +
    circle(463, 'none', gold, 2)
  svg += many(144, (i) => {
    return turn(move(path('M0 -10L9 0 0 10 -9 0Z', stones[i], gold, 0.9), 0, -475), i * 2.5)
  })
  svg += many(12, (i) => {
    const first = (i % 6) * 8
    const pitches = chords.slice(first, first + 8).reduce((a, n) => a | n, 0)
    const accent = pitches ? Math.floor(Math.log2(pitches)) : 3
    let petal = path('M0 -100 Q-110 -204 0 -283 Q110 -204 0 -100Z', '#111c37', gold, 5)
    petal += path('M0 -113 Q-94 -205 0 -272 Q94 -205 0 -113Z', '#206681', '#bb7649', 2)
    petal += many(8, (n) => {
      const v = chords[first + n] || 0
      const w = Math.round(38 * Math.sin((Math.PI * (n + 0.5)) / 8)) + 4
      return move(
        path(
          'M0 -16 L' + w + ' 0 0 16 -' + w + ' 0Z',
          v ? glass(Math.floor(Math.log2(v)), true) : '#232151',
          ink,
          2.4,
        ),
        0,
        -133 - n * 16,
      )
    })
    let eye = circle(87, '#182943', gold, 4) + circle(80, ink, '#bd8c52', 1.5)
    eye += many(8, (n) => {
      const c = chords[first + n] || 0
      let wing = path('M0 -13Q-50 -53 0 -79Q50 -53 0 -13Z', '#185574', gold, 1.7)
      for (let k = 0; k < 8; k++) {
        const y = 27 + Math.floor(k / 2) * 12
        const side = k % 2 ? 1 : -1
        const w = [10, 17, 18, 13][Math.floor(k / 2)] * side
        wing += path(
          'M0 -' + (y - 7) + ' l' + w + ' -4 v9 L0 -' + (y + 7) + 'Z',
          glass(k, c & (1 << k)),
          ink,
          1.25,
        )
      }
      wing += move(circle(3.4, c ? ivory : mint, ink, 1), 0, -71)
      return '<g data-step="' + (first + n) + '">' + turn(wing, 45 * n) + '</g>'
    })
    eye += star(14, colors[accent])
    petal += move(eye, 0, -367)
    let spine = path('M0 -98Q-38 -188 0 -366 Q38 -188 0 -98Z', '#16365d', gold, 2.4)
    spine += many(9, (k) =>
      move(
        path('M0 -13L9 0 0 13 -9 0Z', k % 2 ? mint : glass(accent, pitches), ink, 1.7),
        0,
        -158 - k * 20,
      ),
    )
    spine += move(star(11, colors[accent]), 0, -321)
    spine += path('M0 -386L24 -454 0 -436 -24 -454Z', glass(accent, pitches), gold, 1.8)
    spine += move(circle(6, ivory, gold, 2), 0, -448)
    return turn(petal + turn(spine, 15), i * 30)
  })
  svg += circle(120, 'url(#frame)', gold, 4) + circle(111, 'none', mint, 2)
  svg += many(16, (j) =>
    turn(
      path('M0 -18 Q-34 -65 0 -109Q34 -65 0 -18Z', j % 2 ? 'url(#heart)' : '#2aa6b0', gold, 2) +
        path('M0 -35 L-6 -70 0 -98 6 -70Z', ivory, ink, 1.4),
      j * 22.5,
    ),
  )
  svg += star(30, 'url(#heart)') + circle(7, ivory, gold, 2)
  return svg + '</svg>'
}

export function cityCopy(source, data) {
  const score = readScore(data)
  const marker = '<script type="application/json" id="amphion-score">'
  const start = source.indexOf(marker)
  if (!score || start < 0) return
  const end = source.indexOf('</script>', start + marker.length)
  if (end < 0) return
  return source.slice(0, start + marker.length) + JSON.stringify(score) + source.slice(end)
}

export function cityProgram(data) {
  const score = readScore(data)
  if (!score) return
  const lines = score.edges.map(
    ([a, b, n]) =>
      '  [' +
      a +
      ', ' +
      b +
      ', ' +
      n +
      '],  // ' +
      roomNames[a] +
      ' → ' +
      roomNames[b] +
      ' · ' +
      n +
      (n === 1 ? ' bay' : ' bays'),
  )
  return [
    '// Amphion · a city for eight bells',
    '// Run with Node 24: node Amphion.mjs > Rose.svg',
    '// Edit a bridge length from 1 to 12, then run again.',
    'export const notes = ' + JSON.stringify(roomNames),
    'export const entrance = ' + score.start + '  // ' + roomNames[score.start],
    '// [from, to, bays]',
    'export const bridges = [',
    ...lines,
    ']',
    '',
    'export function play(){ return clock(entrance, bridges) }',
    'export function windowSVG(){',
    '  const city = play()',
    '  return draw(Array.from({length:48}, () => city.step()), rim(entrance, bridges))',
    '}',
    '',
    'const clock = ' + bells.toString(),
    'const rim = ' + rimColors.toString(),
    'const draw = ' + rose.toString(),
    'if (import.meta.main) process.stdout.write(windowSVG())',
    '',
  ].join('\n')
}
