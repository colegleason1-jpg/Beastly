import { readFileSync, writeFileSync } from 'node:fs'
import { synth } from './physis.mjs'
import { readScore } from '../web/engines/score.js'
const read = (path) => readFileSync(path, 'utf8')
const inline = (path) =>
  read(path)
    .replace(/^import .*$/gm, '')
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
export const openingTide = readScore({
  start: 0,
  edges: [
    [0, 1, 3],
    [1, 2, 5],
    [2, 4, 4],
    [4, 5, 7],
    [5, 1, 5],
    [0, 7, 3],
    [7, 6, 2],
    [6, 3, 6],
    [3, 7, 3],
  ].map((e) => [...e, []]),
})
export const nereid = read('instruments/nereid.html')
  .replace(/\s*SCORE_JSON\s*/, () => JSON.stringify(openingTide))
  .replace('// ENGINE', () =>
    ['web/engines/score.js', 'web/engines/amphion.js', 'web/engines/tide.js', 'web/engines/midi.js'].map(inline).join('\n'),
  )
  .replace('// SOUND', () => synth)
  .replace('// ART', () => inline('web/engines/nereid-art.js').trimStart())
  .replace('// PLAYER', () => inline('instruments/nereid-player.js'))
if (process.argv[1]?.endsWith('/nereid.mjs')) writeFileSync('web/spells/nereid.html', nereid)
