import { experiment, combine, measure, laws } from '../web/engines/descent.js'
import { cluster } from '../web/engines/galaxy.js'
import { writeFileSync, mkdirSync } from 'node:fs'
const report = []
for (const free of [false, true]) {
  const results = {}
  for (const { sky } of cluster().worlds) {
    const trial = experiment(sky.seed, free)
    let x
    do {
      x = trial.next()
    } while (!x.done)
    results[sky.seed] = x.value
    console.log(
      sky.seed,
      x.value.map((rows) => [rows[0].n, rows[3].founders, measure(rows)?.selection.toFixed(3)]),
    )
  }
  const pooled = combine(Object.values(results))
  for (const [i, rows] of pooled.entries())
    console.log(laws[i].name, rows[0].n, rows[3].founders, measure(rows))
  report.push(results)
}
mkdirSync('dist', { recursive: true })
writeFileSync('dist/Descent.json', JSON.stringify(report))
