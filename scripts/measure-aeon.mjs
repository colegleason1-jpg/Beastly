import { create, tick, census } from '../web/engines/aeon.js'
for (const options of [{}, { fold: false }, { join: false }, { retain: false }, { resonance: true }]) {
  const runs = []
  for (let seed = 417; seed < 425; seed++) {
    const w = create(seed)
    for (let i = 0; i < 3000; i++) tick(w, options)
    const c = census(w)
    runs.push([
      c.bodies,
      c.families,
      c.scores,
      w.mergers,
      w.crossings,
      Number(!!w.first['Union reproduced']),
    ])
  }
  console.log(
    options,
    runs[0].map((_, i) => runs.reduce((s, r) => s + r[i], 0) / runs.length),
  )
}
