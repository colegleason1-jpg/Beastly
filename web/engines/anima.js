// Anima · a deterministic artificial-life experiment. Time is measured in
// decisions, never in animation frames. Nothing here needs a browser.
const pitches = [0, 1, 7, 2, 6, 3, 5, 4]
const clip = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(n, hi))
const empty = () => [0, 0, 0]
export const lifespan = 96
export const population = 8

function random(w) {
  w.rng = (w.rng * 16807) % 2147483647
  return w.rng / 2147483647
}
function checkSong(song) {
  if (
    !Array.isArray(song) ||
    song.length !== 48 ||
    !song.some(Boolean) ||
    ![...song].every((c) => Number.isInteger(c) && c >= 0 && c < 256)
  )
    throw Error('Expected 48 steps with at least one note')
}
function moth(w, genes, phrase, parent = null) {
  return {
    id: ++w.serial,
    parent,
    genes,
    phrase,
    voice: Array(48).fill(0),
    energy: 0.56,
    fatigue: 0,
    action: 0,
    previous: 0,
    reward: 0,
    harvest: 0,
    hits: 0,
    trips: 0,
    asleep: false,
    attention: empty(),
    memory: [],
    recent: [],
    pruned: 0,
  }
}
function founder(w, i) {
  const motif = w.song.map((mask, t) => {
    if (!mask) return 0
    const p = pitches.findIndex((n) => mask & (1 << n))
    return 1 << pitches[(p + i) % 8]
  })
  // Four pairs enter two beats apart. When the caller leaves room, the
  // second half of the phrase answers the first in reverse pitch and time.
  const phrase = motif.map((_, beat) => {
    const j = (beat + 48 - 2 * Math.floor(i / 2)) % 48
    if (j < 24 || motif[j]) return motif[j]
    const source = motif[47 - j]
    if (!source) return 0
    const p = pitches.findIndex((n) => source & (1 << n))
    return 1 << pitches[7 - p]
  })
  return moth(
    w,
    {
      prior: Array.from(
        { length: 9 },
        (_, j) => 0.22 * (random(w) - 0.5) + ((motif[(i + 3 * j) % 48] || 0) % 3) * 0.024,
      ),
      rate: 0.32 + 0.27 * random(w),
      temperature: 0.16 + 0.12 * random(w),
      capacity: 5 + Math.floor(4 * random(w)),
      sleep: 10 + Math.floor(4 * random(w)),
      hue: (i * 45 + 7 * w.song.find(Boolean)) % 360,
    },
    phrase,
  )
}
export function hatch(
  song,
  {
    seed = 193,
    learning = true,
    replay = true,
    selection = true,
    mutation = true,
    crowding = true,
    depletion = true,
  } = {},
) {
  checkSong(song)
  const w = {
    seed,
    rng: seed,
    options: { learning, replay, selection, mutation, crowding, depletion },
    song: song.slice(),
    serial: 0,
    ticks: 0,
    generation: 1,
    shift: 0,
    season: 0,
    food: [1, 1, 1],
    history: [],
    changes: [],
    choir: Array(48).fill(0),
  }
  if (
    !Number.isSafeInteger(seed) ||
    seed <= 0 ||
    seed >= 2147483647 ||
    Object.values(w.options).some((v) => typeof v !== 'boolean')
  )
    throw Error('Invalid initial conditions')
  w.moths = Array.from({ length: population }, (_, i) => founder(w, i))
  return w
}

export function changeSeason(w) {
  if (w.changes.at(-1) === w.ticks) return
  w.changes.push(w.ticks)
  w.shift = (w.shift + 1) % 3
}
export function measure(w) {
  const sum = (key) => w.moths.reduce((a, b) => a + b[key], 0)
  const trips = sum('trips'),
    connections = w.moths.reduce((a, m) => a + 3 * m.memory.length, 0)
  return {
    generation: w.generation,
    trips,
    hits: sum('hits'),
    accuracy: trips ? sum('hits') / trips : 0,
    harvest: sum('harvest'),
    connections,
    weights: connections * 2,
    pruned: sum('pruned'),
  }
}
function cellFor(m, key, now) {
  let unit = m.memory.find((c) => c.key === key)
  if (!unit) {
    if (m.memory.length >= m.genes.capacity) {
      // Competition for limited tissue. Old and infrequently visited concepts
      // lose their space first, including any queued replay for those inputs.
      const strength = (c) => Math.log1p(c.visits) * Math.exp((c.last - now) / 32)
      const weakest = m.memory.reduce((a, b) => (strength(a) < strength(b) ? a : b))
      m.memory.splice(m.memory.indexOf(weakest), 1)
      m.recent = m.recent.filter((r) => r.key !== weakest.key)
      m.pruned++
    }
    unit = { key, fast: empty(), slow: empty(), visits: 0 }
    m.memory.push(unit)
  }
  unit.last = now
  unit.visits++
  return unit
}
function sleep(m, replay) {
  m.asleep = true
  m.fatigue = 0
  m.reward = 0
  m.energy = clip(m.energy + 0.06)
  if (replay) {
    for (const { key, action, reward } of m.recent) {
      const c = m.memory.find((c) => c.key === key)
      if (c) c.slow[action] += 0.33 * (reward - c.slow[action])
    }
  }
  m.recent = []
}

// A sparse conjunction layer. One input denotes the observed sky, another
// the current need. Each new conjunction adds three fast and three slow
// signed weights. A related concept can contribute evidence at lower gain.
function decide(w, m) {
  const key = 2 * w.season + Number(m.energy < 0.46)
  const learn = w.options.learning
  const cell = learn ? cellFor(m, key, w.ticks) : null
  m.attention = probabilities(w, m, cell, key, m.energy)
  const draw = random(w)
  m.previous = m.action
  m.action = draw < m.attention[0] ? 0 : draw < 1 - m.attention[2] ? 1 : 2
  return cell
}
function probabilities(w, m, cell, key, energy) {
  const g = m.genes
  const peer = m.memory.find((c) => c.key === (key ^ 1))
  const logits = w.food.map((food, j) => {
    const drive = (1 - energy) * 0.35
    const estimate = (c) => (c ? c.fast[j] * 0.66 + c.slow[j] * 0.34 : 0)
    return (
      (g.prior[w.season * 3 + j] + drive * food + estimate(cell) + 0.6 * estimate(peer)) / g.temperature
    )
  })
  const high = Math.max(...logits),
    p = logits.map((l) => Math.exp(l - high))
  const total = p.reduce((s, n) => s + n)
  return p.map((n) => (0.94 * n) / total + 0.06 / 3)
}
function experience(w, m, cell, yielded, quality) {
  const a = m.action
  // The same flower has less value after a meal. A failed visit still costs
  // energy. The model observes the change, never the identity of the best site.
  const before = m.energy
  m.energy = clip(before - 0.074 + yielded * (1 - 0.55 * before))
  m.reward = clip((m.energy - before) * 8, -1, 1)
  m.fatigue += 1 / m.genes.sleep
  m.harvest += yielded
  m.trips++
  m.hits += Number(quality === 1)
  m.trace = {
    season: w.season,
    before,
    food: w.food[a],
    after: m.attention[a],
    old: cell?.fast[a] || 0,
    updated: cell?.fast[a] || 0,
    slow: cell?.slow[a] || 0,
  }
  if (!cell) return
  for (const unit of m.memory)
    for (let j = 0; j < 3; j++) {
      unit.fast[j] += 0.032 * (unit.slow[j] - unit.fast[j])
      unit.slow[j] += 0.025 * (unit.fast[j] - unit.slow[j])
    }
  cell.fast[a] += m.genes.rate * (m.reward - cell.fast[a])
  m.trace.updated = cell.fast[a]
  m.trace.slow = cell.slow[a]
  // Counterfactual probe. Same food, weather and energy, updated weights.
  m.trace.after = probabilities(w, m, cell, cell.key, before)[a]
  m.recent.push({ key: cell.key, action: a, reward: m.reward })
}
function child(w, parent) {
  const g = parent.genes
  const jitter = (amount) => (w.options.mutation ? (2 * random(w) - 1) * amount : 0)
  const genes = {
    prior: g.prior.map((v) => clip(v + jitter(0.065), -0.42, 0.42)),
    temperature: clip(g.temperature + jitter(0.034), 0.09, 0.45),
    rate: clip(g.rate + jitter(0.09), 0.12, 0.86),
    sleep: clip(g.sleep + Math.round(jitter(1)), 7, 17),
    capacity: clip(g.capacity + Math.round(jitter(1)), 3, 10),
    hue: (g.hue + 360 + jitter(29)) % 360,
  }
  // A cultural channel. One performed note can enter the family motif.
  // No fast or slow weights, energy, experience, or action counts cross over.
  const phrase = parent.phrase.slice()
  const played = parent.voice.flatMap((v, j) => (v ? [j] : []))
  if (played.length) {
    const j = played[Math.floor(random(w) * played.length)]
    phrase[j] = parent.voice[j]
  }
  if (w.options.mutation) {
    const on = phrase.flatMap((v, j) => (v ? [j] : []))
    const j = on[Math.floor(random(w) * on.length)]
    const tone = pitches.findIndex((n) => phrase[j] & (1 << n))
    phrase[j] = 1 << pitches[(tone + (random(w) < 0.5 ? 1 : 7)) % 8]
  }
  return moth(w, genes, phrase, parent.id)
}
function turnover(w) {
  const report = measure(w)
  report.song = w.choir.slice()
  const pool = w.moths
  // A two-way tournament with one unselected slot per cohort.
  const next = pool.map((m, i) => {
    const a = pool[Math.floor(random(w) * pool.length)],
      b = pool[Math.floor(random(w) * pool.length)]
    const parent = !w.options.selection || !i ? m : a.harvest > b.harvest ? a : b
    return child(w, parent)
  })
  report.parents = next.map((m) => m.parent)
  w.history.push(report)
  if (w.history.length > 16) w.history.shift()
  w.moths = next
  w.generation++
}
export function tick(w) {
  // Sky state is observable. The sky→flower mapping is hidden. It drifts
  // every second generation or when the observer changes the weather.
  const time = w.ticks % lifespan
  w.season = Math.floor(time / 8) % 3
  const best = (w.season + w.shift + Math.floor((w.generation - 1) / 2)) % 3
  const counts = empty()
  const cells = w.moths.map((m) => {
    if (m.fatigue >= 0.9999) {
      sleep(m, w.options.learning && w.options.replay)
      return null
    }
    m.asleep = false
    const cell = decide(w, m)
    counts[m.action]++
    return cell
  })
  const beat = w.ticks % 48
  let chord = 0
  w.moths.forEach((m, i) => {
    m.voice[beat] = 0
    if (m.asleep) return
    const j = m.action,
      quality = j === best ? 1 : j === (best + 1) % 3 ? 0.28 : 0.06
    const nectar = (0.29 * quality * w.food[j]) / (1 + 0.065 * (w.options.crowding ? counts[j] - 1 : 0))
    experience(w, m, cells[i], nectar, quality)
    const note = m.phrase[beat]
    if (note) {
      const p = pitches.findIndex((n) => note & (1 << n))
      m.voice[beat] = 1 << pitches[(p + m.action + (m.reward > 0 ? 1 : 7)) % 8]
      if (i === beat % 8 || m.reward > 0) chord |= m.voice[beat]
    }
  })
  if (w.options.depletion) w.food = w.food.map((n, i) => clip(n + 0.23 - 0.054 * counts[i], 0.25, 1))
  w.choir[beat] = chord
  w.ticks++
  if (w.ticks % lifespan === 0) turnover(w)
  return chord
}

// A replay stores the cause of the world. Rebuild with fixed clocks and an
// ordered event log. The cap on untrusted imports bounds replay work.
export function saveWorld(w) {
  return JSON.stringify({
    format: 'anima/1',
    song: w.song,
    seed: w.seed,
    options: w.options,
    ticks: w.ticks,
    changes: w.changes,
  })
}
export function loadWorld(text) {
  if (typeof text !== 'string' || text.length > 300000) throw Error('Invalid replay size')
  const d = JSON.parse(text)
  // The first pocket build used one switch for both resource costs.
  if (typeof d?.options?.competition === 'boolean')
    d.options.crowding = d.options.depletion = d.options.competition
  if (
    d?.format !== 'anima/1' ||
    !Number.isSafeInteger(d.seed) ||
    !['learning', 'replay', 'selection', 'mutation', 'crowding', 'depletion'].every(
      (k) => typeof d.options?.[k] === 'boolean',
    ) ||
    !Number.isSafeInteger(d.ticks) ||
    d.ticks < 0 ||
    d.ticks > 48000 ||
    !Array.isArray(d.changes) ||
    d.changes.some(
      (t, i) => !Number.isSafeInteger(t) || t < 0 || t > d.ticks || (i && t <= d.changes[i - 1]),
    )
  )
    throw Error('Invalid replay or more than 500 generations')
  const w = hatch(d.song, { ...d.options, seed: d.seed })
  let index = 0
  for (;;) {
    if (w.ticks === d.changes[index]) {
      changeSeason(w)
      index++
    }
    if (w.ticks === d.ticks) return w
    tick(w)
  }
}

// Start twins at the same birth. Finishing the active brood before copying
// means both inherit the same parents, landscape, traits and random stream.
export function twinGardens(world, competition = true) {
  if (typeof competition !== 'boolean') throw Error('Expected a garden type')
  const birth = structuredClone(world)
  while (birth.ticks % lifespan) tick(birth)
  function forecast(replay) {
    const w = structuredClone(birth)
    Object.assign(w.options, { learning: true, replay, crowding: competition, depletion: competition })
    if (!competition) w.food.fill(1)
    const music = Array.from({ length: lifespan }, () => tick(w))
    return { ...w.history.at(-1), music }
  }
  return { awake: forecast(false), dreams: forecast(true) }
}

// A rolling performance. Until the first cycle is complete, the unheard
// steps come from the inherited score. Preserve deliberate rests once sung.
export function melody(w, solo = -1) {
  const m = w.moths[solo]
  const played = m ? m.voice : w.choir
  const inherited = m ? m.phrase : w.song
  const length = m ? w.ticks % lifespan : w.ticks
  const song = played.map((note, i) => (i < length ? note : inherited[i]))
  return song.some(Boolean) ? song : inherited.slice()
}
