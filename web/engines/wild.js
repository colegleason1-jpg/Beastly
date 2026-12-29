// Twelve connected pools. Adjacent pools share wanderers and offspring.
import { sky } from './pneuma.js'
export const kinds = ['Lotus', 'Moth', 'Spider', 'Fungus']
const ring = (i) => (i + 12) % 12
const clamp = (x) => Math.min(1, Math.max(0, x))
function draw(w) {
  w.rng = (Math.imul(w.rng, 1664525) + 1013904223) >>> 0
  return w.rng / 4294967296
}
function add(w, kind, home, parent) {
  const id = ++w.serial
  const capacity =
    kind !== 1
      ? 0
      : parent
        ? Math.max(0, Math.min(12, parent.capacity + (draw(w) < 0.25 ? (draw(w) < 0.5 ? -1 : 1) : 0)))
        : 0
  w.life.push({
    id,
    kind,
    home,
    capacity,
    memory: [],
    family: parent?.family ?? id,
    depth: parent ? parent.depth + 1 : 0,
    pace: parent ? clamp(parent.pace + 0.18 * (draw(w) - 0.5)) : draw(w),
    energy: parent ? 1 : 1 + draw(w),
    age: 0,
  })
}
export function seedWild(seed = 417) {
  const w = {
    seed,
    rng: seed,
    serial: 0,
    time: 0,
    deaths: 0,
    history: [],
    life: [],
    pools: Array.from({ length: 12 }, () => ({ soil: 2, litter: 2, nectar: 1, pollen: 0 })),
  }
  for (let i = 0; i < 12; i++)
    for (const k of [0, 0, 0, 1, 1, 3, ...(i % 3 === 0 ? [2] : [])]) add(w, k, i)
  return w
}
function die(w, a) {
  if (a.energy === -Infinity) return
  w.pools[a.home].litter += 0.65
  a.energy = -Infinity
  w.deaths++
}
export function scorch(w, home) {
  for (const a of w.life) if (a.home === home) die(w, a)
  w.life = w.life.filter((a) => a.energy > 0)
  Object.assign(w.pools[home], { nectar: 0, pollen: 0 })
}
export function censusWild(w) {
  return kinds.map((_, k) => {
    const all = w.life.filter((a) => a.kind === k)
    return {
      count: all.length,
      pace: all.reduce((n, a) => n + a.pace, 0) / (all.length || 1),
      families: new Set(all.map((a) => a.family)).size,
      depth: Math.max(0, ...all.map((a) => a.depth)),
    }
  })
}
export function seasonWild(w) {
  w.time++
  for (const [i, p] of w.pools.entries()) {
    p.soil = Math.min(5, p.soil + 0.055 + 0.28 * sky(w.seed + i, w.time))
    p.pollen *= 0.83
    p.nectar *= 0.91
    p.litter = p.litter * 0.98 + 0.075
  }
  const order = w.life.slice()
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(draw(w) * (i + 1))
    ;[order[j], order[i]] = [order[i], order[j]]
  }
  for (const a of order) {
    if (a.energy < 0) continue
    const mobile = a.kind === 1 || a.kind === 2
    if (mobile) {
      const roam = draw(w) < 0.1 + 0.75 * a.pace
      const destination = roam ? ring(a.home + (draw(w) < 0.5 ? -1 : 1)) : a.home
      a.energy -= a.capacity * 0.002
      // Estimate nectar from personal visits, relaxing old estimates toward an unknown pool.
      function estimate(site) {
        const seen = a.memory.find((m) => m.site === site)
        return seen ? 0.5 + (seen.food - 0.5) * 0.84 ** (w.time - seen.time) : 0.5
      }
      a.home = a.capacity && estimate(a.home) > estimate(destination) ? a.home : destination
    }
    const p = w.pools[a.home]
    const effort = 0.65 + 0.7 * a.pace
    a.age++
    a.energy -= 0.072 + 0.061 * a.pace ** 2
    if (a.kind === 0) {
      const food = Math.min(p.soil, 0.22 * effort)
      p.soil -= food
      p.nectar = Math.min(4, p.nectar + food * 1.55)
      a.energy += food * (0.82 + 0.55 * Math.min(1, p.pollen))
    } else if (a.kind === 1) {
      const drink = Math.min(p.nectar, 0.27 * effort)
      if (a.capacity) {
        a.memory = [
          { site: a.home, time: w.time, food: Math.min(1, p.nectar) },
          ...a.memory.filter((m) => m.site !== a.home),
        ].slice(0, a.capacity)
      }
      p.nectar -= drink
      p.pollen += drink
      a.energy += drink
    } else if (a.kind === 2) {
      const prey = order.find((b) => b.kind === 1 && b.home === a.home && b.energy > 0)
      const shelter =
        order.some((b) => b.kind === 0 && b.home === a.home && b.energy > 0) &&
        !order.some((b) => b !== prey && b.kind === 1 && b.home === a.home && b.energy > 0)
      if (prey && !shelter && draw(w) < 0.185 * effort) {
        die(w, prey)
        a.energy += 0.93
      }
    } else {
      const rot = Math.min(p.litter, 0.18 * effort)
      p.litter -= rot
      p.soil += rot * 1.5
      a.energy += rot
    }
    if (a.age > 55 + 35 * (1 - a.pace) || a.energy <= 0) die(w, a)
    else if (a.energy >= 2.45 && w.life.length < 480) {
      const site = draw(w) < 0.45 ? ring(a.home + (draw(w) < 0.5 ? -1 : 1)) : a.home
      if (w.life.filter((b) => b.energy > 0 && b.kind === a.kind && b.home === site).length < 5) {
        a.energy -= 1.25
        add(w, a.kind, site, a)
      }
    }
  }
  w.life = w.life.filter((a) => a.energy > 0)
  const counts = censusWild(w).map((x) => x.count)
  w.history.push(counts)
  if (w.history.length > 96) w.history.shift()
  return counts
}
