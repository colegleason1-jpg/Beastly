// House of Binah. A garden advances in discrete dawns. No wall clock, DOM,
// IO, external models or mutable global state. All quantities are fictional.
export const plots = 15
export const season = 48
export const maxDawns = 24000
export const maxEvents = 24
const clip = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
const tones = [0, 1, 7, 2, 6, 3, 5, 4]
const bit = (n) => 1 << tones[(n + 8) % 8]
const zeros = (n) => Array(n).fill(0)
const first = (chord) => tones.findIndex((n) => chord & (1 << n))

// No stream consumption. A vacant plot cannot change another plot's dice.
function dice(seed, t, i, k) {
  let v =
    (seed ^
      Math.imul(t + 81, 0x45d9f3b) ^
      Math.imul(i + 51, 0x27d4eb2d) ^
      Math.imul(k + 31, 0x9e3779b9)) >>>
    0
  v = Math.imul(v ^ (v >>> 16), 0x7feb352d)
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b)
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296
}

export function weather(x) {
  return 3.94 * x * (1 - x)
}
function forecastSeason(w) {
  const days = []
  let x = w.sky
  for (let i = 0; i < season; i++) days.push((x = weather(x)))
  if (w.scrambled) {
    for (let j = season - 1; j > 0; j--) {
      const i = Math.floor(dice(w.seed, w.time, j, 93) * (j + 1))
      ;[days[i], days[j]] = [days[j], days[i]]
    }
  }
  w.days = days
  w.cursor = 0
  w.endSky = x
}
const defaults = { inherit: true, learn: true, compost: true, scramble: false }
function validSong(song) {
  return (
    Array.isArray(song) &&
    song.length === season &&
    song.some(Boolean) &&
    [...song].every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
  )
}
export function sow(song, { seed = 619, ...options } = {}) {
  if (!validSong(song) || !Number.isInteger(seed) || seed <= 0 || seed > 0xffffffff)
    throw Error('Use a nonempty 48-beat melody and a positive 32-bit seed.')
  for (const k of Object.keys(options))
    if (!Object.hasOwn(defaults, k) || typeof options[k] !== 'boolean')
      throw Error('Unknown garden setting.')
  const sky = 0.12 + 0.76 * dice(seed, 0, 0, 0)
  const w = {
    song: song.slice(),
    seed,
    options: { ...defaults, ...options },
    time: 0,
    sky,
    rain: sky,
    changes: [],
    serial: 0,
    born: 0,
    dead: 0,
    burned: 0,
    forecastCount: 0,
    loss: 0,
    sites: [],
    music: zeros(season),
    history: [],
    events: [],
    weatherLog: [],
  }
  w.scrambled = w.options.scramble
  const melody = song.filter(Boolean)
  for (let i = 0; i < plots; i++) {
    const d = (k) => dice(seed, 0, i, k + 200)
    const pitch = first(melody[i % melody.length])
    const base = Array.from(
      { length: 7 },
      (_, j) => 0.31 + 0.31 * d(j) + (0.08 * first(melody[(i + j) % melody.length])) / 7,
    )
    const g = {
      family: i,
      parent: 0,
      depth: 0,
      weights: base.slice(),
      base,
      rate: 0.26 + 0.48 * d(8),
      hue: (i * 137.5 + pitch * 12) % 360,
      pitch,
      span: 30 + Math.floor(d(9) * 23),
      born: 0,
    }
    const site = {
      soil: 0.32 + 0.3 * d(10) + (0.12 * pitch) / 7,
      bank: [g],
      ash: -99,
      ghost: null,
      tree: null,
      visits: 0,
    }
    w.sites.push(site)
    sprout(w, i, g)
    site.tree.age = Math.floor(d(11) * 16) + 4
  }
  forecastSeason(w)
  return w
}

function sprout(w, i, g) {
  const s = w.sites[i]
  const tree = {
    ...g,
    weights: g.weights.slice(),
    id: ++w.serial,
    age: 0,
    energy: 0.73,
    children: 0,
    born: w.time,
    lastSeed: -99,
    trace: null,
  }
  s.tree = tree
  s.visits++
  w.born++
  return tree
}
// Seven knots, two active at once. A child's starting predictor is part
// learned parental state and part its family's prior. Plasticity also varies.
export function predict(weights, sky) {
  const u = clip(sky) * 6,
    j = Math.min(5, Math.floor(u)),
    f = u - j
  return weights[j] * (1 - f) + weights[j + 1] * f
}
function learn(t, x, rain, enabled) {
  const u = 6 * x,
    j = Math.min(5, Math.floor(u)),
    f = u - j
  const guess = predict(t.weights, x)
  const e = rain - guess
  if (enabled) {
    t.weights[j] = clip(t.weights[j] + t.rate * (1 - f) * e)
    t.weights[j + 1] = clip(t.weights[j + 1] + t.rate * f * e)
  }
  t.trace = { input: x, guess, rain, after: predict(t.weights, x) }
  return e * e
}
function fruit(w, i, t) {
  const d = (k) => dice(w.seed, w.time, i, 10 + k)
  const share = w.options.inherit ? 0.88 : 0
  const weights = t.weights.map((x, j) =>
    clip(share * x + (1 - share) * t.base[j] + 0.046 * (d(j) - 0.5)),
  )
  const g = {
    family: t.family,
    parent: t.id,
    depth: t.depth + 1,
    weights,
    base: t.base,
    rate: clip(t.rate + 0.13 * (d(8) - 0.5), 0.12, 0.89),
    hue: (t.hue + 360 + 30 * (d(9) - 0.5)) % 360,
    pitch: (t.pitch + (d(10) < 0.25 ? (d(11) < 0.5 ? 1 : 7) : 0)) % 8,
    span: clip(t.span + Math.round(5 * (d(12) - 0.5)), 26, 60),
    born: w.time,
  }
  const dir = d(13) < 0.5 ? -1 : 1
  const target = d(14) < 0.54 ? i : clip(i + dir * (1 + Math.floor(d(15) * 4)), 0, plots - 1)
  const bank = w.sites[target].bank
  bank.push(g)
  if (bank.length > 4) bank.shift()
  t.children++
  t.lastSeed = w.time
  t.energy -= 0.37
  return target
}

function remember(w, i, kind, tree) {
  w.events.push({
    at: w.time,
    i,
    kind,
    id: tree.id,
    family: tree.family,
    parent: tree.parent,
    pitch: tree.pitch,
  })
  if (w.events.length > 48) w.events.shift()
}
function die(w, i, kind) {
  const s = w.sites[i],
    t = s.tree
  if (!t) return
  s.ghost = {
    id: t.id,
    at: w.time,
    age: t.age,
    hue: t.hue,
    family: t.family,
    energy: t.energy,
    pitch: t.pitch,
    kind,
  }
  s.tree = null
  if (w.options.compost) s.soil = clip(s.soil + 0.33 + 0.004 * t.age)
  w.dead++
  if (kind === 'fire') w.burned++
  remember(w, i, kind, t)
}
// Fire can kill every adult in the clearing. Dormant seeds remain in place.
// There is no hidden restocking if the last seed expires.
function fire(w, center, radius) {
  for (let i = Math.max(0, center - radius); i <= Math.min(plots - 1, center + radius); i++) {
    w.sites[i].ash = w.time
    die(w, i, 'fire')
  }
}
// Above the original plot and sky codes, three ranges of thirty codes
// carry the size of a delayed gift in the same one-byte event field.
const irrigation = plots + 2
const endCode = irrigation + 90
export function waterGrove(w, group, units) {
  if (
    !Number.isInteger(group) ||
    group < 0 ||
    group >= 3 ||
    !Number.isInteger(units) ||
    units < 1 ||
    units > 30
  )
    throw Error('Choose one of three groves and one to thirty measures.')
  intervene(w, irrigation + 30 * group + units - 1)
}
export function intervene(w, site) {
  if (w.changes.length >= maxEvents || !Number.isInteger(site) || site < 0 || site >= endCode)
    throw Error('Choose a plot or save this history and begin another.')
  w.changes.push([w.time, site])
  if (site >= irrigation) {
    const first = 5 * Math.floor((site - irrigation) / 30)
    const units = 1 + ((site - irrigation) % 30)
    for (let i = first; i < first + 5; i++) w.sites[i].soil = clip(w.sites[i].soil + 0.02 * units)
  } else if (site === plots + 1) {
    w.scrambled = !w.scrambled
    forecastSeason(w)
  } else if (site === plots) {
    w.sky += 1e-9
    w.rain = w.sky
    forecastSeason(w)
  } else fire(w, site, 3)
}

export function census(w) {
  const trees = w.sites.map((s) => s.tree).filter(Boolean)
  const n = trees.length
  const families = zeros(plots)
  let depth = 0,
    biomass = 0
  for (const t of trees) {
    families[t.family]++
    depth = Math.max(depth, t.depth)
    biomass += growth(t)
  }
  return {
    alive: n,
    families: families.filter(Boolean).length,
    depth,
    biomass,
    seeds: w.sites.reduce((a, b) => a + b.bank.length, 0),
    soil: w.sites.reduce((a, b) => a + b.soil, 0) / plots,
    rmse: w.forecastCount ? Math.sqrt(w.loss / w.forecastCount) : null,
  }
}
export function growth(tree) {
  return tree ? (0.12 + 0.88 * clip(tree.age / 13)) * (0.55 + 0.45 * clip(tree.energy / 0.8)) : 0
}

export function dawn(w) {
  if (w.time >= maxDawns) throw Error('End of this chronicle.')
  const before = w.rain
  if (w.cursor === season) forecastSeason(w)
  w.rain = w.days[w.cursor++]
  w.sky = w.cursor === season ? w.endSky : w.rain
  const beat = w.time % season
  w.time++
  // Lightning is tied to calendar and seed, independent of the number of lives.
  if (w.time % 144 === 110) fire(w, 3 + Math.floor(dice(w.seed, w.time, 0, 85) * 9), 3)
  const soil = w.sites.map((s) => s.soil)
  let chord = 0,
    losses = 0,
    n = 0
  for (let i = 0; i < plots; i++) {
    const s = w.sites[i],
      t = s.tree
    const left = soil[i - 1] ?? soil[i],
      right = soil[i + 1] ?? soil[i]
    s.soil = clip(
      s.soil + 0.046 * (left + right - 2 * soil[i]) + 0.006 + 0.01 * w.rain - (t ? 0.026 : 0),
    )
    while (s.bank.length && w.time - s.bank[0].born > 60) s.bank.shift()
    if (!t) continue
    t.age++
    const loss = learn(t, before, w.rain, w.options.learn)
    w.loss += loss
    losses += loss
    n++
    w.forecastCount++
    // A mismatched leaf opening loses energy. The population doesn't see
    // tomorrow's moisture when predicting it or have access to weather().
    t.energy = clip(t.energy + 0.16 * w.rain + 0.094 * s.soil - 0.076 - 0.86 * loss, 0, 1.4)
    if (t.energy <= 0 || t.age >= t.span) {
      die(w, i, t.energy <= 0 ? 'hunger' : 'age')
      chord |= bit(t.pitch - 1)
    } else if (t.age >= 6 && t.energy >= 1.03 && w.time - t.lastSeed >= 4) {
      fruit(w, i, t)
      remember(w, i, 'seed', t)
      chord |= bit(t.pitch)
    }
  }
  // All dispersal precedes germination. No new tree can act at its birth.
  for (let i = 0; i < plots; i++) {
    const s = w.sites[i]
    if (
      !s.tree &&
      s.bank.length &&
      w.time - s.ash > 4 &&
      dice(w.seed, w.time, i, 75) < 0.04 + 0.35 * s.soil + 0.29 * w.rain
    ) {
      const idx = Math.floor(dice(w.seed, w.time, i, 76) * s.bank.length)
      const t = sprout(w, i, s.bank.splice(idx, 1)[0])
      remember(w, i, 'birth', t)
      chord |= bit(t.pitch + 1)
    }
  }
  const lead = w.sites[(beat * 7) % plots].tree
  if (lead && w.song[beat]) chord |= bit(lead.pitch + first(w.song[beat]))
  w.music[beat] = chord
  w.weatherLog.push({ rain: w.rain, error: n ? Math.sqrt(losses / n) : null })
  if (w.weatherLog.length > season) w.weatherLog.shift()
  const { alive, biomass } = census(w)
  w.history.push({ alive, biomass })
  if (w.history.length > season) w.history.shift()
  return chord
}

export function chorus(w) {
  const song = w.music.map((c, j) => (j < w.time ? c : w.song[j]))
  return song.some(Boolean) ? song : w.song.slice()
}
export function fromStroke(points) {
  if (
    !Array.isArray(points) ||
    points.length < 2 ||
    points.length > 1024 ||
    !points.every(
      (p) =>
        Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1),
    )
  )
    throw Error('Draw within the garden.')
  const song = zeros(season)
  const paths = [0]
  for (let j = 1; j < points.length; j++)
    paths.push(
      paths.at(-1) + Math.hypot(points[j][0] - points[j - 1][0], points[j][1] - points[j - 1][1]),
    )
  if (paths.at(-1) < 0.04) throw Error('Try a longer gesture.')
  let k = 1
  for (let j = 0; j < 24; j++) {
    const distance = (paths.at(-1) * j) / 23
    while (k < paths.length - 1 && paths[k] < distance) k++
    const a = points[k - 1],
      b = points[k],
      f = (distance - paths[k - 1]) / (paths[k] - paths[k - 1] || 1)
    const x = clip(a[0] + (b[0] - a[0]) * f),
      y = clip(a[1] + (b[1] - a[1]) * f)
    song[j * 2 + Math.round(x)] |= bit(Math.round((1 - y) * 7))
  }
  return song
}

// A counterfactual at the same instant. Each copy gets the same calendar,
// random draws and manual history. No advancement of the visitor's clock.
export function twoSkies(world, steps = 96, change = 'nudge') {
  if (!Number.isSafeInteger(steps) || steps < 1 || steps > 384) throw Error('Use one to 384 dawns.')
  const a = structuredClone(world),
    b = structuredClone(world)
  if (change === 'shuffle' && world.scrambled) throw Error('Use an ordered garden for comparison.')
  if (change === 'nudge') intervene(b, plots)
  else if (change === 'shuffle') intervene(b, plots + 1)
  else if (Number.isInteger(change) && change >= 0 && change < plots) intervene(b, change)
  else throw Error('Choose nudge, shuffle or a clearing.')
  const days = []
  for (let j = 0; j < steps && a.time < maxDawns; j++) {
    const chordA = dawn(a),
      chordB = dawn(b)
    days.push({
      a: a.rain,
      b: b.rain,
      chordA,
      chordB,
      lifeA: a.history.at(-1).biomass,
      lifeB: b.history.at(-1).biomass,
    })
  }
  return {
    a,
    b,
    days,
    diverged: 1 + days.findIndex((d) => Math.abs(d.a - d.b) > 0.1),
    changed: days.filter((d) => d.chordA !== d.chordB).length,
  }
}

// The same 144 bytes fit in the woven perimeter of a print or a tiny file.
// Two running sums catch accidental damage. No executable content.
function sums(data) {
  let a = 0,
    b = 0
  for (const v of data) {
    a = (a + v) % 251
    b = (b + a) % 251
  }
  return [a, b]
}
export function encode(w) {
  const data = new Uint8Array(144),
    view = new DataView(data.buffer)
  data.set([66, 73, 78, 1])
  data[4] = Object.keys(defaults).reduce((mask, k, i) => mask + (Number(w.options[k]) << i), 0)
  view.setUint32(5, w.seed)
  view.setUint16(9, w.time)
  data.set(w.song, 11)
  data[59] = w.changes.length
  w.changes.forEach(([time, site], i) => {
    view.setUint16(60 + i * 3, time)
    data[62 + i * 3] = site
  })
  data.set(sums(data.subarray(0, 142)), 142)
  return data
}
export function restore(data) {
  if (
    !(data instanceof Uint8Array) ||
    data.length !== 144 ||
    data[0] !== 66 ||
    data[1] !== 73 ||
    data[2] !== 78 ||
    data[3] !== 1 ||
    data[4] > 15 ||
    data[59] > maxEvents ||
    sums(data.subarray(0, 142)).some((n, i) => n !== data[142 + i])
  )
    throw Error('The woven border is missing or damaged.')
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const end = view.getUint16(9)
  if (end > maxDawns) throw Error('Too many dawns.')
  const options = Object.fromEntries(
    Object.keys(defaults).map((k, i) => [k, Boolean(data[4] & (1 << i))]),
  )
  const w = sow(Array.from(data.subarray(11, 59)), { seed: view.getUint32(5), ...options })
  let last = 0
  const changes = Array.from({ length: data[59] }, (_, i) => {
    const time = view.getUint16(60 + i * 3),
      site = data[62 + i * 3]
    if (time < last || time > end || site >= endCode) throw Error('Invalid intervention.')
    last = time
    return [time, site]
  })
  for (const [time, site] of changes) {
    while (w.time < time) dawn(w)
    intervene(w, site)
  }
  while (w.time < end) dawn(w)
  return w
}
