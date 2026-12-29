// Compare ordinary descent, inherited learning and public memory in fresh copies.
// Each counterfactual gets the same starting matter and stream of external currents.
import { universe, advance } from './cronus.js'
export const laws = [
  { name: 'Birth traits', learned: false, records: false },
  { name: '+ family memory', learned: true, records: false },
  { name: '+ public marks', learned: false, records: true },
  { name: '+ both', learned: true, records: true },
]
export const cutoff = 256,
  generations = 3,
  end = cutoff + generations * 82
const empty = () => ({ n: 0, founders: 0, root: 0, trait: 0 })

// A body has a single controller even if several cells fuse. Trace the
// inherited horizon of that controller, not the genealogy of donated cells.
export function trial(seed, law, freePlanning = false) {
  const sky = universe(seed)
  const links = new WeakMap(),
    ancestry = new WeakMap()
  const rows = Array.from({ length: generations + 1 }, empty)
  const pedigree = {
    learned: law.learned,
    freePlanning,
    wind: { state: (seed ^ 0xb52e7c41) >>> 0 || 1 },
    natal: (cell) => links.get(cell),
    born(body, parent, tick) {
      for (const cell of body.cells) links.set(cell, cell.link)
      const previous = parent && ancestry.get(parent)
      if (parent ? !previous || previous.generation === generations : tick > cutoff) return
      const root = previous ? previous.root : { horizon: body.horizon, seen: 0 }
      const generation = previous ? previous.generation + 1 : 0
      ancestry.set(body, { root, generation })
      const row = rows[generation]
      row.n++
      row.root += root.horizon
      row.trait += body.horizon
      const flag = 1 << generation
      if (!(root.seen & flag)) {
        root.seen |= flag
        row.founders++
      }
    },
  }
  const options = { pedigree, records: law.records }
  return {
    sky,
    rows,
    step() {
      if (sky.time < end) advance(sky, options)
      return sky.time === end
    },
  }
}
export function* experiment(seed, freePlanning = false) {
  const result = []
  for (const law of laws) {
    const t = trial(seed, law, freePlanning)
    while (!t.step()) yield
    result.push(t.rows)
  }
  return result
}
export function combine(results) {
  return laws.map((law, i) =>
    Array.from({ length: generations + 1 }, (_, j) => {
      const total = empty()
      for (const result of results) for (const key of Object.keys(total)) total[key] += result[i][j][key]
      return total
    }),
  )
}
// Exact decomposition of the change in the observed mean. Count a founder
// once per descendant to distinguish selection from changes at transmission.
export function measure(rows, j = generations) {
  const first = rows[0],
    later = rows[j]
  if (!first.n || !later?.n) return null
  const base = first.trait / first.n,
    weighted = later.root / later.n,
    mean = later.trait / later.n
  return {
    base,
    mean,
    selection: weighted - base,
    transmission: mean - weighted,
    change: mean - base,
    represented: later.founders / first.n,
  }
}
