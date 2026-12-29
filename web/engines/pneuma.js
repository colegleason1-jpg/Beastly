// A colony keeps a public song. Each new moth learns its own map.
// Random access ensures that branching never consumes the other sky's draws.
const keys = [0, 1, 2]
function draw(seed, t, band) {
  let x = Math.imul(seed, 2654435761) ^ Math.imul(t + 1, 1597334677) ^ Math.imul(band + 1, 3812015801)
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
export function sky(seed, t) {
  // Six octave sample-and-hold bands, a finite pink-like signal.
  let sum = 0
  for (let b = 0; b < 6; b++) sum += draw(seed, Math.floor(t / 2 ** b), b)
  return sum / 6
}
const best = (xs) => xs.indexOf(Math.max(...xs))
function birth(song) {
  const map = () => keys.map((k) => keys.map((j) => (song ? song[k][j] * 0.65 + 0.35 / 3 : 1 / 3)))
  return {
    energy: 6,
    age: 0,
    fast: map(),
    slow: map(),
    loss: [0, 0],
    counts: [0, 0, 0],
    effect: [0, 0],
    memory: [],
    dream: null,
    shock: 0,
  }
}
export function hatch(seed = 417) {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 0xffffffff) throw Error('Invalid sky')
  return {
    seed,
    time: 0,
    generation: 1,
    moth: birth(),
    song: null,
    turn: 0,
    nectar: 0,
    tests: 0,
    nights: 0,
    history: [],
    music: [],
  }
}
function learn(row, outcome, rate) {
  return row.map((p, j) => p + rate * (Number(j === outcome) - p))
}
// Enumerate two future visits under the learned map. A visited flower
// loses nectar, so the most attractive immediate visit can be passed over.
export function imagine(map, food) {
  return keys.map((k) =>
    map[k].reduce((v, p, j) => {
      const next = map.map((row) =>
        row.reduce((a, q, i) => a + q * (j === i ? food[i] * 0.25 : food[i]), 0),
      )
      return v + p * (food[j] + 0.84 * Math.max(...next))
    }, 0),
  )
}
export function beat(w, { test = true, culture = true, dream = true, shift = false, cut = false } = {}) {
  if (shift) w.turn = (w.turn + 1) % 3
  const t = w.time++,
    m = w.moth
  const weather = sky(w.seed, t)
  const gust = cut || weather > 0.565
  const ambient = Math.floor(draw(w.seed, t, 8) * 3)
  const flow = (k) => (gust ? ambient : (k + w.seed + w.turn + Math.floor(t / 41)) % 3)
  if (!w.food) w.food = [1, 0.72, 0.46]
  const food = w.food.slice()
  const mode = m.loss[0] < m.loss[1] ? 'fast' : 'slow'
  const map = m[mode]
  const values = imagine(map, food)
  const urge = map.map((row, k) => (1 - Math.max(...row) + m.shock) / (1 + m.counts[k] * 0.24))
  const probe = test && !(dream && m.dream) && m.energy > 2 && Math.max(...urge) > 0.34
  const asleep = dream && m.age > 0 && m.age % 9 === 0
  let key = null,
    site = null,
    gain = 0,
    self = null
  if (asleep) {
    // Compress the most surprising recent experiences into a rehearsal.
    // This map is separate from the evidence used to score waking predictions.
    const replay = m.memory
      .slice(-9)
      .sort((a, b) => b.error - a.error)
      .slice(0, 3)
    const rehearsal = structuredClone(map)
    for (const e of replay) rehearsal[e.key] = learn(rehearsal[e.key], e.site, 0.32)
    m.dream = { key: best(imagine(rehearsal, food)), sources: replay.map((e) => e.time) }
    m.energy += 0.15
    w.nights++
  } else {
    key = probe ? best(urge) : ((dream ? m.dream?.key : null) ?? best(values))
    m.dream = null
    site = flow(key)
    if (probe) {
      // A second pulse costs energy. It freezes the wind for one comparison.
      self = flow((key + 1) % 3) !== site
      m.effect[Number(self)]++
      w.tests++
    }
    const error = 1 - map[key][site]
    m.memory.push({ key, site, error, time: w.time })
    m.shock = 0.6 * m.shock + 0.4 * error
    for (const [i, name] of ['fast', 'slow'].entries()) {
      const row = m[name][key]
      const loss = row.reduce((v, p, j) => v + (p - Number(j === site)) ** 2, 0)
      m.loss[i] = 0.8 * m.loss[i] + 0.2 * loss
      // Do not teach the motor map a landing proven independent of action.
      if (self !== false) m[name][key] = learn(row, site, i === 0 ? 0.68 : 0.14)
    }
    m.counts[key]++
    gain = food[site]
    w.food[site] *= 0.25
    w.nectar += gain
    m.energy += gain - 0.52 - (probe ? 0.18 : 0)
  }
  w.food = w.food.map((v, i) => Math.min(1, v + 0.05 + 0.26 * sky(w.seed + i + 1, t)))
  m.age++
  const death = m.age >= 36 || m.energy <= 0
  const event = {
    time: w.time,
    generation: w.generation,
    weather,
    mode,
    values,
    key,
    site,
    self,
    gain,
    death,
    asleep,
    energy: m.energy,
    dream: m.dream,
    control: (1 + m.effect[1]) / (2 + m.effect[0] + m.effect[1]),
  }
  w.history.push(event)
  if (w.history.length > 48) w.history.shift()
  w.music.push(asleep ? 1 << 7 : (1 << key) | (1 << (4 + site)))
  if (w.music.length > 48) w.music.shift()
  if (death) {
    const winner = m.loss[0] < m.loss[1] ? m.fast : m.slow
    w.song = culture
      ? winner.map((row) =>
          row.map((p) => Math.round(12 * p)).map((n, _, a) => n / a.reduce((x, y) => x + y, 0)),
        )
      : null
    w.moth = birth(w.song)
    w.generation++
  }
  return event
}
