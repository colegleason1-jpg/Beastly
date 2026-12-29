// A small, reproducible observation, with saves on both sides of extinction.
import { readFileSync, writeFileSync } from 'node:fs'
import { universe, advance, survey } from '../web/engines/cronus.js'
import { freeze, thaw } from '../web/engines/cronus-archive.js'

const shell = readFileSync('dist/Cronus.html', 'utf8')
const w = universe()
for (let i = 1; i <= 6000; i++) {
  advance(w)
  if (i % 500 === 0) thaw(freeze(w))
  if (i === 4437 || w.first.across?.time === i) {
    const data = freeze(w)
    thaw(data)
    const name = i === 4437 ? 'Before' : 'Silence'
    writeFileSync('dist/Cronus-' + name + '.json', data)
    const attr = Buffer.from(data).toString('base64')
    writeFileSync(
      'dist/Cronus-' + name + '.html',
      shell.replace('<main></main>', '<main data-capsule="' + attr + '"></main>'),
    )
    console.log(survey(w), w.first.across)
  }
}
console.log(
  'First observations',
  Object.fromEntries(Object.entries(w.first).map(([key, e]) => [key, e.time])),
)
console.log(w.totals)
if (w.first.across?.time !== 4504) throw Error('The reference path changed. Check the recording.')
