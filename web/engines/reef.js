// The Glass Reef. A separate digital ecology seeded by living Cronus bodies.
// A sail harvests direct light and leaves a pane. Small forms share scattered
// light. Matter and light are local, so neighbors change one another's returns.
export const sectors = 16,
  duration = 120,
  lifetime = 7
export const variants = [
  { key: 'reef', name: 'Living reef' },
  { key: 'clear', name: 'No glass' },
  { key: 'sealed', name: 'No reopening' },
  { key: 'fixed', name: 'Always open' },
]
export const shapes = ['Open', 'Folded', 'Lost']
const clip = (x) => Math.max(0, Math.min(1, x))
const buckets = () => Array.from({ length: sectors }, () => [])
// Each branch and child slot gets its own random stream. Removing a birth
// doesn't shift the next draw of a surviving neighbor.
function mix(x) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return (x ^ (x >>> 16)) >>> 0
}
const sample = (key, i) => mix(key + Math.imul(i, 0x9e3779b9)) / 4294967296
export function source(sky) {
  return {
    seed: sky.seed,
    tick: sky.time,
    founders: sky.life.map((a) => ({
      family: a.id,
      at: Math.floor((a.at * sectors) / sky.medium.charge.length),
      tint: a.horizon,
    })),
  }
}
function beam(s, g, at) {
  const phase = 2 * Math.PI * (at / sectors + sample(s.seed, 3))
  const a = phase + g * 0.183 + s.tick * 0.005
  const b = g * 0.091 - phase * 2 + sample(s.seed, 4) * 6
  return {
    light: 7 + 2.1 * Math.sin(a) + 1.3 * Math.cos(b),
    tint: 0.5 + 0.32 * Math.cos(a) + 0.18 * Math.sin(b),
  }
}
// Only a partition changes. The same incident light feeds both forms.
export function split(light, panes) {
  const scattered = light * (0.05 + (0.92 * panes) / (panes + 6))
  return [light - scattered, scattered]
}
function yieldFor(a, b, panes, counts) {
  const compact = a.form !== 0
  const pool = split(b.light, panes)[Number(compact)]
  const match = 1 - 0.64 * Math.abs(b.tint - a.tint)
  const capacity = (pool * match) / (counts[Number(compact)] * [1.27, 0.72, 0.68][a.form])
  return { capacity, births: Math.min(3, Math.floor(capacity + sample(a.key, 1))) }
}
function childOf(parent, slot, mode, id) {
  const key = mix(parent.key + Math.imul(slot + 1, 0xa511e9b3))
  const shift = sample(key, 2)
  let form = parent.form
  if (form === 0 && mode !== 'fixed' && shift < 0.065) form = 1
  else if (form === 1) {
    if (shift < 0.014) form = 2
    else if (mode !== 'sealed' && shift < 0.079) form = 0
  }
  const drift = sample(key, 3)
  const at = (parent.at + sectors + (drift < 0.17 ? -1 : drift > 0.83 ? 1 : 0)) % sectors
  return {
    id,
    key,
    family: parent.family,
    gen: parent.gen + 1,
    at,
    form,
    parent: parent.id,
    lastOpen: parent.form === 0 ? parent.id : parent.lastOpen,
    tint: clip(parent.tint + (sample(key, 4) - 0.5) * 0.16),
  }
}
export function lineage(run, id) {
  const path = []
  for (let a = run.people[id]; a; a = run.people[a.parent]) path.push(a)
  return path.reverse()
}
function summarize(g, group, glass, people) {
  const n = [0, 0, 0]
  for (const id of group) n[people[id].form]++
  return { g, group, glass, n, panes: glass.reduce((s, ids) => s + ids.length, 0) }
}
// For an independent replay, remove a pane just before a chosen harvest.
export function grow(s, mode = 'reef', erase = null) {
  if (!variants.some((v) => v.key === mode)) throw RangeError('Unknown reef law')
  const people = s.founders.map((a, id) => ({
    ...a,
    id,
    form: 0,
    gen: 0,
    parent: -1,
    lastOpen: -1,
    key: mix(s.seed ^ Math.imul(a.family, 2654435761)),
  }))
  const frames = [
    summarize(
      0,
      people.map((a) => a.id),
      buckets(),
      people,
    ),
  ]
  const report = {
    builders: 0,
    rivals: 0,
    folded: 0,
    lost: 0,
    reopened: 0,
    deep: 0,
    assisted: 0,
    turnover: 0,
    comparisons: 0,
  }
  const run = { seed: s.seed, tick: s.tick, mode, people, frames, report, witness: null }
  for (let g = 0; g < duration; g++) {
    const current = frames[g],
      occupants = buckets(),
      next = [],
      future = buckets()
    for (const id of current.group) occupants[people[id].at].push(id)
    for (let at = 0; at < sectors; at++) {
      const b = beam(s, g, at),
        neighbors = occupants[at]
      const panes = current.glass[at]
      if (erase?.gen === g && panes.includes(erase.maker)) {
        panes.splice(panes.indexOf(erase.maker), 1)
        current.panes--
      }
      future[at] = panes.filter((id) => g - people[id].gen < lifetime)
      const counts = [0, 0]
      for (const id of neighbors) counts[Number(people[id].form !== 0)]++
      // For each builder count everyone else sharing its direct light.
      report.builders += counts[0]
      report.rivals += counts[0] * (counts[0] - 1)
      for (const id of neighbors) {
        const a = people[id]
        if (a.form === 0 && mode !== 'clear') future[at].push(id)
        const actual = yieldFor(a, b, panes.length, counts)
        const maker = people[a.lastOpen]
        // Paired check on this one harvest. The adult still exists. Only its
        // most recent open ancestor's pane can be removed.
        const without =
          a.form === 1 && maker && panes.includes(maker.id)
            ? yieldFor(a, b, panes.length - 1, counts)
            : actual
        for (let slot = 0; slot < actual.births; slot++) {
          const child = childOf(a, slot, mode, people.length)
          if (slot >= without.births) {
            child.lift = {
              maker: maker.id,
              harvester: id,
              gen: g,
              at,
              panes: panes.length,
              withPane: actual.births,
              withoutPane: without.births,
            }
            report.assisted++
          }
          if (child.form === 1 && a.form === 0) report.folded++
          if (child.form === 2 && a.form === 1) report.lost++
          if (child.form === 0 && a.form === 1) {
            report.reopened++
            if (g - maker.gen >= 3) {
              report.deep++
              const link =
                child.lift ||
                lineage(run, id)
                  .slice(maker.gen + 1)
                  .find((x) => x.lift?.maker === maker.id)?.lift
              if (link && !run.witness) run.witness = { ...link, returnId: child.id, returned: g + 1 }
            }
          }
          people.push(child)
          next.push(child.id)
        }
      }
    }
    const frame = summarize(g + 1, next, future, people)
    frames.push(frame)
    if (next.length && current.group.length) {
      report.turnover +=
        frame.n.reduce(
          (sum, n, i) => sum + Math.abs(n / next.length - current.n[i] / current.group.length),
          0,
        ) / 2
      report.comparisons++
    }
  }
  return run
}
export function compare(s) {
  return variants.map((v) => grow(s, v.key))
}

// The first reappearance whose own direct line includes a marginal birth.
// Trace that family as a whole, including siblings of the affected child.
export function removePane(s, run) {
  const w = run.witness
  if (!w) return null
  const alternate = grow(s, run.mode, w)
  const maker = run.people[w.maker]
  const path = lineage(run, w.returnId).slice(maker.gen)
  const last = (t) => t.people.findLast((a) => a.family === maker.family).gen
  const births = (t) =>
    t.frames[w.gen + 1].group.filter((id) => t.people[id].parent === w.harvester).length
  if (births(run) !== w.withPane || births(alternate) !== w.withoutPane) throw Error('Unmatched replay')
  return { alternate, family: maker.family, path, lastWith: last(run), lastWithout: last(alternate) }
}
