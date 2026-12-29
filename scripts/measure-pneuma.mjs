import { beat, hatch } from '../web/engines/pneuma.js'
for (const rule of ['test', 'culture', 'dream']) {
  let gain = 0,
    wins = 0
  for (let seed = 1; seed <= 96; seed++) {
    const a = hatch(seed)
    beat(a)
    const b = structuredClone(a)
    for (let i = 0; i < 108; i++) {
      beat(a)
      beat(b, { [rule]: false })
    }
    gain += a.nectar - b.nectar
    wins += Number(a.nectar > b.nectar)
  }
  console.log(rule, 'mean extra nectar', gain / 96, 'ahead', wins, 'of 96')
}
