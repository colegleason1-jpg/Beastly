// Run scripts/survey-galaxy.mjs and scripts/descent.mjs first.
import { laws, measure } from '../web/engines/descent.js'
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const js = await build({
  entryPoints: ['web/galaxy-ui.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
})
const page = readFileSync('instruments/galaxy.html', 'utf8')
  .replace('__DESCENT__', () => readFileSync('dist/Descent.json', 'utf8'))
  .replace('__SURVEY__', () => readFileSync('dist/First-Galaxy.json.gz').toString('base64'))
  .replace('__CODE__', () => js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
for (const path of ['web/galaxy.html', 'dist/Asteria.html']) writeFileSync(path, page)
// One row per planet, inheritance policy, planning price and generation.

const csv = [
  'seed,planning_cost,inherit_learned_state,public_marks,generation,founders,founders_represented,descendants,initial_mean,descendant_mean,selection,transmission,change',
]
const results = JSON.parse(readFileSync('dist/Descent.json', 'utf8'))
for (const [free, group] of results.entries()) {
  for (const [seed, trials] of Object.entries(group)) {
    for (const [i, rows] of trials.entries()) {
      for (let j = 1; j < rows.length; j++) {
        const m = measure(rows, j)
        csv.push(
          [
            seed,
            free ? 0 : 0.012,
            laws[i].learned,
            laws[i].records,
            j,
            rows[0].n,
            rows[j].founders,
            rows[j].n,
            m?.base,
            m?.mean,
            m?.selection,
            m?.transmission,
            m?.change,
          ].join(','),
        )
      }
    }
  }
}
writeFileSync('dist/Asteria-Heredity.csv', csv.join('\n') + '\n')
