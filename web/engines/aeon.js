// Aeon. A finite universe of scores. Each voice votes on a shared action.
export const size = 72
function random(w) {
  w.state = (Math.imul(w.state, 1664525) + 1013904223) >>> 0
  return w.state / 4294967296
}
const pick = (w, n) => Math.floor(random(w) * n)
const wrap = (x) => (x + size) % size
export function create(seed = 417) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff) throw RangeError('Invalid sky')
  const w = {
    seed,
    state: seed,
    time: 0,
    serial: 0,
    births: 0,
    mergers: 0,
    crossings: 0,
    first: {},
    gates: [],
    life: [],
    food: [],
    trace: [],
  }
  for (let i = 0; i < size; i++) {
    w.food.push(1)
    w.gates.push(null)
    if (i % 3 === 0) {
      const id = ++w.serial
      w.life.push({
        id,
        at: i,
        energy: 2,
        age: 0,
        depth: 0,
        voices: [{ family: id, score: [pick(w, 4)], echo: 0 }],
      })
    }
  }
  return w
}
export function census(w) {
  const families = new Set(),
    scores = new Set()
  let voices = 0,
    largest = 0,
    depth = 0
  for (const a of w.life) {
    voices += a.voices.length
    largest = Math.max(largest, a.voices.length)
    depth = Math.max(depth, a.depth)
    for (const v of a.voices) {
      families.add(v.family)
      scores.add(v.score.join(''))
    }
  }
  return {
    bodies: w.life.length,
    voices,
    largest,
    depth,
    families: families.size,
    scores: scores.size,
    gates: w.gates.filter(Boolean).length,
  }
}
function offspring(w, a) {
  const voices = a.voices.map((v) => ({ family: v.family, score: v.score.slice(), echo: 0 }))
  const s = voices[pick(w, voices.length)].score
  if (random(w) < 0.32) {
    const i = pick(w, s.length),
      r = random(w)
    if (r < 0.42 && s.length < 10) s.splice(i, 0, pick(w, 9))
    else if (r < 0.66 && s.length > 1) s.splice(i, 1)
    else s[i] = pick(w, 9)
  }
  if (voices.length > 1 && random(w) < 0.12) voices.splice(pick(w, voices.length), 1)
  w.births++
  return {
    id: ++w.serial,
    at: wrap(a.at + (pick(w, 2) ? 1 : -1)),
    age: 0,
    energy: 1.4,
    depth: a.depth + 1,
    voices,
  }
}
export function tick(w, { fold = true, join = true, retain = true, resonance = false } = {}) {
  const t = ++w.time
  function mark(name) {
    w.first[name] ??= t
  }
  for (let i = 0; i < size; i++) {
    const g = w.gates[i]
    if (g && (!fold || --g.ttl <= 0)) w.gates[i] = null
    const wave = Math.sin(i * 0.45 + t * 0.067) + Math.cos(t * 0.031 - i * 0.77)
    w.food[i] = Math.min(2.5, w.food[i] + 0.135 + 0.057 * wave)
  }
  // Each family has a wavelength. Too many equal tones cancel each other.
  const crowd = new Map()
  if (resonance)
    for (const a of w.life) for (const v of a.voices) crowd.set(v.family, (crowd.get(v.family) || 0) + 1)
  const order = w.life
  for (let i = order.length - 1; i > 0; i--) {
    const j = pick(w, i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const next = [],
    waiting = Array(size).fill(null)
  for (const a of order) {
    let vote = 0,
      weave = 0,
      bond = 0,
      length = 0
    const here = a.at
    for (const v of a.voices) {
      let x = 0
      for (const op of v.score) {
        length++
        switch (op) {
          case 0:
            x--
            break
          case 1:
            x++
            break
          case 2:
            x += w.food[wrap(here + 1)] - w.food[wrap(here - 1)]
            break
          case 3:
            x += 2 * random(w) - 1
            break
          case 4:
            x = -x
            break
          case 5:
            x += v.echo
            break
          case 6:
            weave++
            break
          case 7:
            bond++
            break
          case 8:
            x *= w.food[here] - 0.8
            break
        }
      }
      vote += Math.tanh(x)
    }
    const gate = w.gates[here]
    if (gate && w.food[gate.to] > w.food[here]) {
      a.at = gate.to
      w.crossings++
      if (a.id !== gate.by) mark('Borrowed passage')
    } else a.at = wrap(here + Math.sign(vote))
    const n = a.voices.length
    if (weave && fold && !gate) {
      w.gates[here] = { by: a.id, to: wrap(here + 12 + 7 * n + weave * 3), ttl: 32 }
      a.energy -= 0.11
      mark('First fold')
    }
    const gain = Math.min(w.food[a.at], 0.48 * n)
    w.food[a.at] -= gain
    a.energy += gain - 0.135 * n - 0.006 * length
    if (resonance) for (const v of a.voices) a.energy -= 0.014 * (crowd.get(v.family) - 1)
    for (const v of a.voices)
      v.echo = retain ? 0.7 * v.echo + 0.3 * Math.sign(vote) * (gain / n - 0.21) * 4 : 0
    if (++a.age > 58 || a.energy <= 0) continue
    const partner = waiting[a.at]
    if (join && bond && partner && partner.voices.length + n <= 6) {
      partner.voices.push(...a.voices)
      partner.energy += a.energy
      partner.depth = Math.max(a.depth, partner.depth)
      partner.age = Math.max(a.age, partner.age)
      waiting[a.at] = null
      w.mergers++
      mark('First union')
      if (new Set(partner.voices.map((v) => v.family)).size > 1) mark('Mixed ancestry')
      continue
    }
    if (join && bond) waiting[a.at] = a
    next.push(a)
    if (a.energy >= 3.5 * n && next.length < 216) {
      const child = offspring(w, a)
      a.energy -= 1.6 * child.voices.length
      next.push(child)
      if (child.voices.length > 1) mark('Union reproduced')
      if (child.voices.some((v) => v.score.includes(5))) mark('Feedback instruction')
    }
  }
  w.life = next
  if (t % 10 === 0) {
    w.trace.push(census(w))
    if (w.trace.length > 120) w.trace.shift()
  }
}
