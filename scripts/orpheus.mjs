import { readFileSync, writeFileSync } from 'node:fs'
import { synth } from './physis.mjs'
const read = (path) => readFileSync(path, 'utf8')
const inline = (path) =>
  read(path)
    .replace(/^import \{[^}]*\} from '[^']+'$/gm, '')
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
import { openingTide } from './nereid.mjs'
import { listenTo } from '../web/engines/orpheus.js'
export const firstOrchard = { season: 1, song: listenTo(openingTide) }
export const orpheus = read('instruments/orpheus.html')
  .replace(/\s*SEED_JSON\s*/, () => JSON.stringify(firstOrchard))
  .replace('// ENGINE', () =>
    [
      'web/engines/score.js',
      'web/engines/amphion.js',
      'web/engines/tide.js',
      'web/engines/midi.js',
      'web/engines/physis.js',
      'web/engines/orpheus.js',
      'web/engines/orpheus-art.js',
      'web/engines/atlas.js',
      'web/engines/echo-voice.js',
      'web/engines/echo-audio.js',
      'web/engines/echo-art.js',
      'web/engines/echo-studio.js',
    ]
      .map(inline)
      .join('\n'),
  )
  .replace('// SOUND', () => synth)
  .replace('// PLAYER', () => inline('instruments/orpheus-player.js'))
if (process.argv[1]?.endsWith('/orpheus.mjs')) writeFileSync('web/spells/orpheus.html', orpheus)
