import { readFileSync, writeFileSync } from 'node:fs'
import { synth } from './physis.mjs'
import { readScore } from '../web/engines/score.js'
const read = (path) => readFileSync(path, 'utf8')
const inline = (path) =>
  read(path)
    .replace(/^import .*$/gm, '')
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
export const opening = readScore({
  start: 0,
  edges: [
    [0, 1, 4],
    [1, 2, 5],
    [2, 3, 3],
    [3, 4, 4],
    [4, 1, 7],
    [0, 5, 7],
    [5, 7, 5],
    [0, 7, 4],
    [7, 6, 4],
    [6, 5, 4],
  ].map((e) => [...e, []]),
})
export const amphion = read('instruments/amphion.html')
  .replace(/\s*SCORE_JSON\s*/, () => JSON.stringify(opening))
  .replace('// ENGINE', () =>
    ['web/engines/score.js', 'web/engines/amphion.js', 'web/engines/tide.js', 'web/engines/midi.js'].map(inline).join('\n'),
  )
  .replace('// SOUND', () => synth)
  .replace('// ART', () => inline('web/engines/amphion-art.js').trimStart())
  .replace('// PLAYER', () => inline('instruments/amphion-player.js'))
if (process.argv[1]?.endsWith('/amphion.mjs')) writeFileSync('web/spells/amphion.html', amphion)
