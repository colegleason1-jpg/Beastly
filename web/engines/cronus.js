// Cronus · a Saturnian ecology. No scheduled births, discoveries or resets.
import { blank, decide, observe, revise, move, cue, zoneOf, size, span, zones } from './cronus-mind.js'
export { size, span, zones }
export const version = 1
const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
const clip = (x, a, b) => Math.max(a, Math.min(b, x))
const ring = (i, d) => Math.floor(i / span) * span + (((i % span) + span + d) % span)
const lanes = ['Inner', 'Middle', 'Outer']
export const lane = (i) => lanes[Math.floor(i / span)]
function draw(w) {
  let x = w.state
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  w.state = x >>> 0
  return w.state / 4294967296
}
const pick = (w, n) => Math.floor(draw(w) * n)
const countNames = [
  'condensed',
  'births',
  'joined',
  'inherited',
  'lost',
  'silences',
  'revivals',
  'written',
  'edits',
  'attempts',
  'relay',
  'rightRelay',
  'foresight',
  'rightForesight',
  'messages',
  'rightMessages',
  'decisions',
  'correct',
]
export function universe(seed = 417) {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > 4294967295) throw RangeError('Invalid sky')
  const w = {
    version,
    seed,
    state: seed,
    time: 0,
    serial: 0,
    life: [],
    first: {},
    events: [],
    history: [],
    quiet: null,
    lastSilence: null,
    totals: Object.fromEntries(countNames.map((k) => [k, 0])),
  }
  const field = (fn) => array(size, fn)
  w.medium = {
    light: 1,
    charge: field(() => 0.25 + draw(w) * 1.4),
    dust: field(() => draw(w) * 0.94),
    phase: field(() => draw(w) * Math.PI * 2),
    tablets: array(zones, () => null),
    polarity: array(zones, () => (draw(w) < 0.5 ? -1 : 1)),
    climate: array(3, () => 0.1 + 0.8 * draw(w)),
  }
  return w
}
function event(w, type, title, detail, important = false, decision = null) {
  const e = { time: w.time, type, title, detail, decision }
  if (!w.first[type]) {
    w.first[type] = e
    important = true
  }
  if (important || !w.events.length || w.time - w.events.at(-1).time > 5) {
    w.events.push(e)
    if (w.events.length > 48) w.events.shift()
  }
}
function cell(w, id) {
  return {
    kin: id,
    speed: 0.36 + draw(w) * 0.64,
    read: draw(w),
    link: draw(w) * 1.4 - 0.7,
    pulse: 0,
    map: array(zones, () => 0),
  }
}
function spawn(w, at, parent, pedigree) {
  const id = ++w.serial
  if (!parent) {
    w.totals.condensed++
    return {
      id,
      at,
      depth: 0,
      age: 0,
      energy: 2.1,
      drift: draw(w) < 0.5 ? -1 : 1,
      rule: blank(),
      cells: [cell(w, id)],
      trace: [],
      horizon: draw(w) * 0.94,
      affinity: draw(w),
      edits: 0,
      last: null,
    }
  }
  const mutate = (x, lo = 0, hi = 1) => clip(x + (draw(w) - 0.5) * 0.17, lo, hi)
  const learned = pedigree?.learned !== false
  const cells = parent.cells.map((c) => ({
    kin: c.kin,
    speed: mutate(c.speed, 0.18, 1),
    read: mutate(c.read),
    link: mutate(learned ? c.link : pedigree.natal(c), -0.85, 0.85),
    pulse: 0,
    map: c.map.map((x) => (learned ? 0.22 * x : 0)),
  }))
  if (cells.length > 1 && draw(w) < 0.17) cells.splice(pick(w, cells.length), 1)
  w.totals.births++
  if (cells.length > 1) {
    w.totals.inherited++
    event(
      w,
      'inherit',
      'A child inherited a shared body',
      `Body ${parent.id} passed ${cells.length} cells to ${id}. They share a single energy reserve.`,
    )
  }
  return {
    id,
    at,
    depth: parent.depth + 1,
    age: 0,
    energy: 1.65 * cells.length,
    drift: parent.drift,
    rule: learned ? parent.rule.slice() : blank(),
    cells,
    trace: [],
    horizon: mutate(parent.horizon),
    affinity: mutate(parent.affinity),
    edits: 0,
    last: null,
  }
}
function release(w, a, merged = false) {
  for (const r of w.medium.tablets)
    if (r && r.by === a.id) {
      r.departed = w.time
      r.merged = merged
    }
  if (!merged) {
    w.totals.lost++
    w.medium.dust[a.at] += 0.27 * a.cells.length
  }
}
export function survey(w) {
  const kin = new Set()
  let cells = 0,
    depth = 0,
    joined = 0,
    records = 0
  for (const a of w.life) {
    depth = Math.max(depth, a.depth)
    cells += a.cells.length
    if (a.cells.length > 1) joined++
    for (const c of a.cells) kin.add(c.kin)
  }
  for (const r of w.medium.tablets) if (r) records++
  return { time: w.time, bodies: w.life.length, cells, depth, joined, kin: kin.size, records }
}

// Counter-rotating waves drive the charge. Dust flows uphill in its own
// density, then condenses locally. There is no lookup of population targets.
function weather(w, pedigree) {
  const t = w.time,
    m = w.medium
  // Two drifting shadows multiply. During their conjunction available
  // light can collapse. A long blackout can exhaust even large reserves.
  const alignment = Math.cos(0.0061 * t + w.seed * 0.01) + Math.cos(0.0097 * t + w.seed * 0.017)
  m.light = clip((1.91 - alignment) * 6, 0, 1)
  for (let k = 0; k < 3; k++) {
    if (t % 17 === 0) m.climate[k] = 3.94 * m.climate[k] * (1 - m.climate[k])
  }
  for (let z = 0; z < zones; z++) {
    if (draw(pedigree?.wind ?? w) < 0.014) m.polarity[z] *= -1
    if (m.tablets[z] && t - m.tablets[z].at > 190) m.tablets[z] = null
  }
  const next = []
  for (let i = 0; i < size; i++) {
    const k = Math.floor(i / span),
      heat = m.climate[k]
    const level =
      0.51 + 0.25 * Math.sin(i * 0.47 + t * 0.032) + 0.24 * Math.cos(i * 0.13 - t * 0.041 + m.phase[i])
    m.charge[i] = Math.min(2, m.charge[i] + (0.04 + 0.32 * level) * (0.22 + heat) * m.light)
    const left = m.dust[ring(i, -1)],
      right = m.dust[ring(i, 1)],
      here = m.dust[i]
    const transfer = (x) => 0.11 * (here - x) * Math.min(x, here, 1)
    next.push(Math.max(0, here + transfer(left) + transfer(right) + 0.0006 * level))
  }
  m.dust = next
  for (let i = 0; i < size; i++)
    if (m.light > 0.25 && next[i] >= 0.95 && m.charge[i] >= 0.8 && w.life.length < 180) {
      next[i] -= 0.95
      m.charge[i] -= 0.8
      const a = spawn(w, i)
      pedigree?.born(a, null, w.time)
      w.life.push(a)
      if (w.quiet !== null) {
        event(
          w,
          'return',
          'Dust took form again',
          `After ${t - w.quiet} ticks without bodies, ${a.id} condensed without a parent.`,
          true,
        )
        w.quiet = null
        w.totals.revivals++
      }
      event(
        w,
        'matter',
        'The dust gathered',
        `Body ${a.id} condensed at site ${i + 1} in the ${lane(i).toLowerCase()} ring.`,
      )
    }
}

function inscribe(w, a, z) {
  const medium = w.medium
  const old = medium.tablets[z]
  const opinion = a.cells.reduce((s, c) => s + c.map[z], 0) / a.cells.length
  if (Math.abs(opinion) < 0.68 || a.energy < 1 || (old && old.value * opinion > 0)) return
  a.energy -= 0.09
  medium.tablets[z] = { value: opinion, at: w.time, by: a.id, departed: 0 }
  w.totals.written++
  event(
    w,
    'record',
    'A mark remained',
    `Body ${a.id} spent energy to record the polarity of sector ${z + 1} for later travelers.`,
  )
}

function act(w, a, options) {
  const { medium: m, time: t, totals: s } = w
  const at = a.at,
    z = zoneOf(at),
    n = a.cells.length
  const decision = decide(a, m, t, options)
  const d = decision.direction
  const r = m.tablets[z]
  // Only after all forecasts do we read the answer. The comparisons below
  // never steer an action or consume a random draw.
  const answer = m.polarity[z] * cue(at, t),
    correct = answer === d
  const evidence = () => ({
    body: a.id,
    at,
    d,
    answer,
    forecast: decision.forecast,
    immediate: decision.immediate,
  })
  s.decisions++
  if (correct) s.correct++
  if (options.look !== false && decision.short !== d) {
    s.foresight++
    if (correct) s.rightForesight++
    event(
      w,
      'future',
      'A longer path won',
      `Body ${a.id} chose ${d > 0 ? 'east' : 'west'} after comparing four two-step paths. Its immediate choice was the opposite.`,
      false,
      evidence(),
    )
  }
  if (
    n > 1 &&
    options.coupled !== false &&
    decide(a, m, t, { ...options, coupled: false }).direction !== d
  ) {
    s.messages++
    if (correct) s.rightMessages++
    event(
      w,
      'message',
      'A signal changed the turn',
      `Body ${a.id} has ${n} cells. Muting their delayed signals would have reversed its turn at site ${at + 1}.`,
      false,
      evidence(),
    )
  }
  const muted =
    options.records !== false &&
    r &&
    r.departed &&
    !r.merged &&
    r.departed < t &&
    decide(a, m, t, { ...options, mute: z })
  if (muted && muted.direction !== d) {
    if (w.lastSilence !== null && r.departed <= w.lastSilence) {
      event(
        w,
        'across',
        'A message crossed the silence',
        `Body ${r.by} died at tick ${r.departed}. All life vanished at ${w.lastSilence}. A surviving mark reversed the turn of ${a.id} in the next era. It ${correct ? 'matched' : 'missed'} the current.`,
        false,
        { ...evidence(), writer: r.by, died: r.departed, written: r.at, muted: muted.forecast },
      )
    }
    s.relay++
    if (correct) s.rightRelay++
    event(
      w,
      correct ? 'legacy' : 'stale',
      correct ? 'A lesson outlived its maker' : 'An old lesson misled a traveler',
      `Body ${r.by} wrote at tick ${r.at} and died at ${r.departed}. Its mark sent ${a.id} ${d === 1 ? 'east' : 'west'}. Without it, the traveler would have turned ${d === 1 ? 'west' : 'east'}.`,
      false,
      { ...evidence(), writer: r.by, died: r.departed, written: r.at, muted: muted.forecast },
    )
  }
  a.at = move(at, d)
  const intake = Math.min(0.55 * n, m.charge[a.at]) * (correct ? 1 : 0.18)
  m.charge[a.at] -= intake
  a.energy += intake - 0.174 * n - (options.pedigree?.freePlanning ? 0 : 0.012) * a.horizon
  a.age++
  a.last = { from: at, sign: m.polarity[z], correct, intake, ...decision }
  observe(a, z, m.polarity[z])
  if (options.records !== false) inscribe(w, a, z)
  if (a.age % 12 === 0 && options.rewrite !== false && a.energy > 0.35) {
    a.energy -= 0.055
    const check = revise(a, () => draw(w))
    s.attempts++
    if (check.changed) {
      s.edits++
      a.edits++
      a.revision = { at: t, ...check }
      event(
        w,
        'rewrite',
        'A learner revised its rule',
        `Body ${a.id} replayed ${a.trace.length} visits. Its new learning rule cut rehearsal error from ${check.before.toFixed(3)} to ${check.after.toFixed(3)}.`,
      )
      if (a.edits === 2)
        event(
          w,
          'recursive',
          'A second revision',
          `Body ${a.id} used a search radius set by its first revision. This edit changed it from ${check.old[3].toFixed(3)} to ${check.rule[3].toFixed(3)}.`,
        )
    }
  }
}
export function advance(w, options = {}) {
  w.time++
  weather(w, options.pedigree)
  const order = w.life
  for (let i = order.length - 1; i > 0; i--) {
    const j = pick(w, i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const next = [],
    waiting = []
  for (const a of order) {
    act(w, a, options)
    if (a.age >= 82 || a.energy <= 0) {
      release(w, a)
      continue
    }
    const b = waiting[a.at]
    if (b && a.cells.length + b.cells.length <= 4 && draw(w) < 0.48 * a.affinity * b.affinity) {
      b.cells.push(...a.cells)
      b.energy += a.energy
      b.depth = Math.max(a.depth, b.depth)
      b.age = Math.max(b.age, a.age)
      waiting[a.at] = null
      release(w, a, true)
      w.totals.joined++
      event(
        w,
        'union',
        'Two bodies joined',
        `Body ${a.id} joined ${b.id} at site ${a.at + 1}. Their ${b.cells.length} cells now move and feed together.`,
      )
      continue
    }
    next.push(a)
    waiting[a.at] = a
    if (a.energy > 3.85 * a.cells.length && next.length < 180) {
      let site = move(a.at, draw(w) < 0.5 ? -1 : 1)
      if (draw(w) < 0.08) site = (site + span) % size
      const child = spawn(w, site, a, options.pedigree)
      options.pedigree?.born(child, a, w.time)
      a.energy -= 1.84 * child.cells.length
      next.push(child)
      if (a.edits && options.pedigree?.learned !== false)
        event(
          w,
          'teaching',
          'A revised rule passed on',
          `Newborn ${child.id} inherited the learning rule edited by ${a.id}, including its search radius.`,
        )
    }
  }
  w.life = next
  if (!next.length && w.serial && w.quiet === null) {
    w.quiet = w.lastSilence = w.time
    w.totals.silences++
    event(
      w,
      'silence',
      'The last body dissolved',
      'The rings have fallen silent. Dust can still gather and any written records continue to age.',
      true,
    )
  }
  if (w.time % 8 === 0) {
    w.history.push(survey(w))
    if (w.history.length > 144) w.history.shift()
  }
  return w
}
