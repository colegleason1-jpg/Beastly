// Seeded paired trials, with and without an action–outcome relationship.
// The report includes abstentions and a matched equal-water baseline.
import { sow } from '../web/engines/binah.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { bequest, trial, probes, gifts } from '../web/engines/noesis.js'

const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length
const results = []
for (const wind of [0, 15, 30, 50, 70, 85, 100]) {
  const runs = Array.from({ length: 240 }, (_, i) => {
    const world = sow(exampleSong(), { seed: 71001 + i })
    return bequest(world, { seed: 24001 + i, goal: i % 3, wind })
  })
  const avg = (f) => +mean(runs.map(f)).toFixed(4)
  const count = (f) => runs.filter(f).length
  const canopy = (r) => r.heirs.linked.cover - r.heirs.even.cover
  const opts = {
    wind,
    linked: count((r) => r.linked.model.key !== null),
    echo: count((r) => r.echo.model.key !== null),
    wrong:
      wind === 100
        ? '—'
        : count((r) => r.linked.model.key !== null && r.ports[r.linked.model.key] !== r.goal),
    water: avg((r) => r.linked.water[r.goal]),
    echoWater: avg((r) => r.echo.water[r.goal]),
    gainPP: avg((r) => canopy(r) * 100),
    wins: count((r) => canopy(r) > 0),
    losses: count((r) => canopy(r) < 0),
    wholePP: avg((r) => (r.heirs.linked.forest - r.heirs.even.forest) * 100),
  }
  results.push(opts)
}
console.table(results)

// Keep the action budget, key schedule, shared gusts and goal identical.
// Only the memory rule and the destination change after probe 18.
const switches = []
for (const wind of [0, 30, 50, 100])
  for (const turn of [false, true]) {
    const pairs = Array.from({ length: 240 }, (_, i) => {
      const opts = { seed: 24001 + i, goal: i % 3, wind, turn }
      const drops = (r) => r.linked.water[r.goal]
      const frozen = trial(opts),
        live = trial({ ...opts, reconsider: true })
      // First gift at which the policy goes in committed to the correct
      // route. Count never reaching it as 31. This includes lucky guesses.
      const delay = (p) => {
        const j = p.log
          .slice(probes - 1, -1)
          .findIndex(
            ({ model }) =>
              model.key !== null && (live.ports[model.key] + Number(turn)) % 3 === opts.goal,
          )
        return (j < 0 ? gifts : j) + 1
      }
      return [
        drops(frozen),
        drops(live),
        live.echo.water[opts.goal],
        delay(live.linked),
        delay(live.echo),
      ]
    })
    const avg = (i) => +mean(pairs.map((p) => p[i])).toFixed(3)
    switches.push({
      wind,
      turn,
      frozen: avg(0),
      reconsider: avg(1),
      echoReconsider: avg(2),
      firstLinked: wind === 100 ? null : avg(3),
      firstEcho: wind === 100 ? null : avg(4),
      more: pairs.filter(([a, b]) => b > a).length,
      less: pairs.filter(([a, b]) => b < a).length,
    })
  }
console.table(switches)
