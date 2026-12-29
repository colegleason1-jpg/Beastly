import { hatch, tick, changeSeason, lifespan } from '../web/engines/anima.js'
import { exampleSong } from '../web/engines/echo-voice.js'

const variants = {
  fixed: { learning: false },
  awakeOnly: { replay: false },
  full: {},
  noSelection: { selection: false },
  crowdOnlyAwake: { replay: false, depletion: false },
  crowdOnlyReplay: { depletion: false },
  depletionOnlyAwake: { replay: false, crowding: false },
  depletionOnlyReplay: { crowding: false },
  abundantAwake: { replay: false, crowding: false, depletion: false },
  abundantFull: { crowding: false, depletion: false },
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
function run(seed, options) {
  const w = hatch(exampleSong(), { seed, ...options })
  for (let i = 0; i < lifespan * 8; i++) {
    if (i % lifespan === 48) changeSeason(w)
    tick(w)
  }
  const avg = (key) => mean(w.history.map((r) => r[key]))
  return [avg('accuracy') * 100, avg('harvest'), avg('weights'), avg('pruned')]
}
const trials = Array.from({ length: 48 }, (_, i) =>
  Object.fromEntries(Object.entries(variants).map(([name, options]) => [name, run(2001 + i, options)])),
)
const rows = {}
for (const label of Object.keys(variants)) {
  rows[label] = Object.fromEntries(
    ['correctPercent', 'harvest', 'weights', 'pruned'].map((key, i) => [
      key,
      +mean(trials.map((t) => t[label][i])).toFixed(3),
    ]),
  )
}
console.table(rows)
for (const baseline of ['fixed', 'awakeOnly', 'noSelection']) {
  console.log(
    'Full exceeded ' +
      baseline +
      ' in ' +
      trials.filter((t) => t.full[0] > t[baseline][0]).length +
      ' of 48 worlds for accuracy and ' +
      trials.filter((t) => t.full[1] > t[baseline][1]).length +
      ' for harvest.',
  )
}

for (const [name, on, off] of [
  ['Both costs', 'full', 'awakeOnly'],
  ['Crowding alone', 'crowdOnlyReplay', 'crowdOnlyAwake'],
  ['Depletion alone', 'depletionOnlyReplay', 'depletionOnlyAwake'],
  ['No costs', 'abundantFull', 'abundantAwake'],
]) {
  const gains = trials.map((t) => t[on][1] - t[off][1])
  console.log(
    name,
    '· mean replay gain',
    mean(gains).toFixed(3),
    '·',
    gains.filter((x) => x > 0).length,
    'wins,',
    gains.filter((x) => x < 0).length,
    'losses',
  )
}
