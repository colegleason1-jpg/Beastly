// Build one editable document that also works from disk. The host imports
// the very same geometry, seed reader and MIDI compiler as the instrument.
import { readFileSync, writeFileSync } from 'node:fs'
import { founder } from '../web/engines/physis.js'
const read = (name) => readFileSync(name, 'utf8')
const script = (name) =>
  read(name)
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
export const synth = script('web/engines/vesper.js').trimEnd()
export const documentSource = read('instruments/physis.html')
  .replace(/\s*SEED_JSON\s*/, () => JSON.stringify(founder))
  .replace('// ENGINE', () => script('web/engines/physis.js'))
  .replace('// MUSIC', () => script('web/engines/midi.js') + '\n' + synth)
if (process.argv[1]?.endsWith('/physis.mjs')) writeFileSync('web/spells/physis.html', documentSource)
