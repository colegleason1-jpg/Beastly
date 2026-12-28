import { readFileSync, writeFileSync } from 'node:fs'
import { synth } from './physis.mjs'
const read = (path) => readFileSync(path, 'utf8')
const inline = (path) =>
  read(path)
    .replace(/^import .*$/gm, '')
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
import { openingTide } from './nereid.mjs'
import { listenTo } from '../web/orpheus.js'
export const firstOrchard = { season: 1, song: listenTo(openingTide) }
export const orpheus = read('instruments/orpheus.html')
  .replace(/\s*SEED_JSON\s*/, () => JSON.stringify(firstOrchard))
  .replace('// ENGINE', () =>
    [
      'web/score.js',
      'web/amphion.js',
      'web/tide.js',
      'web/midi.js',
      'web/physis.js',
      'web/orpheus.js',
      'web/orpheus-art.js',
      'web/atlas.js',
    ]
      .map(inline)
      .join('\n'),
  )
  .replace('// SOUND', () => synth)
  .replace('// PLAYER', () => inline('instruments/orpheus-player.js'))
if (process.argv[1]?.endsWith('/orpheus.mjs')) writeFileSync('web/spells/orpheus.html', orpheus)
