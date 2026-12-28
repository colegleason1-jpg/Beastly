// Build one editable document that also works from disk. The host imports
// the very same geometry, seed reader and MIDI compiler as the instrument.
import { readFileSync, writeFileSync } from 'node:fs'
import { founder } from '../web/physis.js'
const read = (name) => readFileSync(name, 'utf8')
const script = (name) =>
  read(name)
    .replace(/^export /gm, '')
    .replace(/<\/script/gi, '<\\/script')
const vesper = read('web/spells/vesper.html')
function excerpt(begin, end) {
  const from = vesper.indexOf(begin),
    to = vesper.indexOf(end, from)
  if (from < 0 || to < 0) throw Error('Missing Vesper synth source at ' + begin)
  return vesper.slice(from, to)
}
export const synth =
  excerpt('function sequencer()', 'let machine') +
  excerpt('const notes = [', '\n') +
  '\n' +
  excerpt('function voice(ac,', 'function ring(index').trimEnd()
export const documentSource = read('instruments/physis.html')
  .replace(/\s*SEED_JSON\s*/, () => JSON.stringify(founder))
  .replace('// ENGINE', () => script('web/physis.js'))
  .replace('// MUSIC', () => script('web/midi.js') + '\n' + synth)
if (process.argv[1]?.endsWith('/physis.mjs')) writeFileSync('web/spells/physis.html', documentSource)
