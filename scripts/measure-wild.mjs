import { seedWild, seasonWild } from '../web/engines/wild.js'
for (let j = 0; j < 8; j++) {
  let w = seedWild(417 + j)
  let report = []
  for (let i = 1; i <= 500; i++) {
    let r = seasonWild(w)
    if ([20, 60, 120, 240, 500].includes(i)) report.push(r.join('/'))
  }
  console.log(417 + j, report)
}

// A one-tide fork before each decision. Keep capacity and its metabolic
// cost fixed. Erase only the recorded visits in the comparison world.
const w = seedWild(417)
let changes = 0,
  forks = 0,
  delta = 0
for (let i = 1; i <= 1000; i++) {
  const b = structuredClone(w)
  for (const a of b.life) a.memory = []
  seasonWild(w)
  seasonWild(b)
  const energy = (x) => x.life.filter((a) => a.kind === 1).reduce((s, a) => s + a.energy, 0)
  delta += energy(w) - energy(b)
  const homes = new Map(b.life.map((a) => [a.id, a.home]))
  const moved = w.life.filter(
    (a) => a.kind === 1 && homes.has(a.id) && homes.get(a.id) !== a.home,
  ).length
  changes += moved
  forks += Number(moved > 0)
}
console.log({ changes, forks, meanEnergyDifference: delta / 1000 })
