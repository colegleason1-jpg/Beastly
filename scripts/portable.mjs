// Both builds embed all fonts, illustrations, examples and scripts. Only the Worker can call cloud AI.
import { exampleSong, voiceWave } from '../web/engines/echo-voice.js'
import { orpheus, firstOrchard } from './orpheus.mjs'
import { germinate, groveCopy, listenTo } from '../web/engines/orpheus.js'
import { nereid, openingTide } from './nereid.mjs'
import { pondCopy } from '../web/engines/tide.js'
import { amphion, opening } from './amphion.mjs'
import { cityCopy, cityProgram, glassOf } from '../web/engines/amphion.js'
import { documentSource } from './physis.mjs'
import { bloomScore, founder, grow, plate } from '../web/engines/physis.js'
import { build } from 'esbuild'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { scoredCopy } from '../web/engines/score.js'
import { midi, phrase } from '../web/engines/midi.js'
import { spells } from '../web/spells.js'

const read = (path) => readFileSync(path, 'utf8')
const uri = (name, type) => 'data:' + type + ';base64,' + readFileSync(name).toString('base64')
// Inline the same kernels imported by consumers into the editable, offline pages.
for (const name of ['orbit', 'solar', 'garden', 'thread', 'monsoon', 'aurelia', 'vesper']) {
  const engine = read('web/engines/' + name + '.js').replace(/^export /gm, '')
  const template = read('instruments/' + name + '.html')
  writeFileSync(
    'web/spells/' + name + '.html',
    template.replace('// ENGINE', () => engine.trimEnd()),
  )
}
writeFileSync('web/spells/physis.html', documentSource)
writeFileSync('web/spells/amphion.html', amphion)
writeFileSync('web/spells/nereid.html', nereid)
writeFileSync('web/spells/orpheus.html', orpheus)
const kit = { icons: {}, examples: {} }
for (const { id } of spells) if (id) kit.examples[id] = read('web/spells/' + id + '.html')
for (const name of 'arrow-up arrow-right arrow-left book-open history settings flame plus chevron-down code-xml hammer git-branch orbit x zap loader scroll-text play trash-2 download copy'.split(
  ' ',
)) {
  kit.icons[name] = uri('node_modules/lucide-static/icons/' + name + '.svg', 'image/svg+xml')
}
const bundled = await build({
  entryPoints: ['web/app.js'],
  format: 'iife',
  bundle: true,
  minify: true,
  write: false,
})
function render(remote = false) {
  const script = [
    read('node_modules/diff/dist/diff.min.js'),
    'globalThis.athanorPortable=' + JSON.stringify({ ...kit, remote }).replaceAll('<', '\\u003c'),
    bundled.outputFiles[0].text,
  ]
    .join(';\n')
    .replace(/<\/script/gi, '<\\/script')
  let css = read('web/design.css')
    .replace('/art/valley.webp', uri('web/art/valley.webp', 'image/webp'))
    .replace(
      '/sans.woff2',
      uri('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2'),
    )
  for (const style of ['normal', 'italic']) {
    css = css.replace(
      '/' + style + '.woff2',
      uri(
        'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-' +
          style +
          '.woff2',
        'font/woff2',
      ),
    )
  }
  const licenses = [
    'lucide-static',
    'diff',
    '@fontsource-variable/inter',
    '@fontsource-variable/newsreader',
  ]
    .map((name) => name + '\n' + read('node_modules/' + name + '/LICENSE'))
    .join('\n\n')
  return read('web/index.html')
    .replace('Local creation lab', remote ? 'Cloud creation lab' : 'Offline creation lab')
    .replaceAll('/art/mark.svg', uri('web/art/mark.svg', 'image/svg+xml'))
    .replace(/<link rel="stylesheet"[\s\S]+?<\/head>/, () => '<style>' + css + '</style></head>')
    .replace(
      '</body>',
      () =>
        '<script>' +
        script +
        '</script><template id="licenses">' +
        licenses.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
        '</template></body>',
    )
}
mkdirSync('dist/cloud', { recursive: true })
mkdirSync('dist/pocket', { recursive: true })
// A separate static entry point has no model server, editor, fonts or image assets.
async function tiny(name) {
  const pocket = await build({
    stdin: {
      contents: `import {mount${name}} from './web/${name.toLowerCase()}-ui.js';mount${name}(document.querySelector('main'))`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
  })
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${name} · Pocket Athanor</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#08191e"><link rel="icon" href="data:,">
<style>body{margin:0;background:#061721}main{min-height:100vh}</style></head>
<body><main></main><script>${pocket.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
}
// A pocket page can carry its own numeric world into another offline copy.
// Only its bundled script and the known shell are copied, never the live DOM.
const head = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>House of Binah · Athanor</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0a0f20"><link rel="icon" href="data:,">
<style>body{margin:0;background:#0a0f20}</style></head><body><main data-binah=""></main><script>`
const foot = '</script></body></html>'
const binah = await build({
  stdin: {
    contents: `import {mountBinah} from './web/binah-ui.js'
    const source=${JSON.stringify(head)}+document.currentScript.textContent+${JSON.stringify(foot)}
    const main=document.querySelector("main"), saved=main.dataset.binah
    mountBinah(main,{replay:saved?Uint8Array.from(atob(saved),s=>s.charCodeAt(0)):undefined,template:()=>source})`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
})
kit.binah = head + binah.outputFiles[0].text.replace(/<\/script/gi, '<\\/script') + foot
for (const path of ['dist/Binah.html', 'web/binah.html']) writeFileSync(path, kit.binah)
const cronus = await tiny('Cronus')
for (const path of ['dist/Cronus.html', 'web/cronus.html']) writeFileSync(path, cronus)
const aeon = await tiny('Aeon')
for (const path of ['dist/Aeon.html', 'web/aeon.html']) writeFileSync(path, aeon)
const wild = await tiny('Wild')
for (const path of ['dist/Wild.html', 'web/wild.html']) writeFileSync(path, wild)
const pneuma = await tiny('Pneuma')
for (const path of ['dist/Pneuma.html', 'web/pneuma.html']) writeFileSync(path, pneuma)
const noesis = await tiny('Noesis')
for (const path of ['dist/Noesis.html', 'web/noesis.html']) writeFileSync(path, noesis)
const anima = await tiny('Anima')
writeFileSync('dist/Anima.html', anima)
writeFileSync('web/anima.html', anima)
const hermes = await tiny('Hermes')
for (const path of ['web/hermes.html', 'dist/Hermes.html', 'dist/pocket/index.html'])
  writeFileSync(path, hermes)
writeFileSync('dist/Athanor.html', render())
writeFileSync('dist/cloud/index.html', render(true))
writeFileSync('dist/Aurelia.html', kit.examples.aurelia)
writeFileSync('dist/Monsoon.html', kit.examples.monsoon)
writeFileSync('dist/Physis.html', kit.examples.physis)
const tree = grow(founder)
const song = bloomScore(tree)
writeFileSync('dist/Orpheus.html', orpheus)
writeFileSync('dist/Echo.html', orpheus.replace('<body>', '<body data-echo>'))
writeFileSync('dist/Echo.wav', voiceWave(exampleSong()))
writeFileSync('dist/Echo.mid', midi({ chords: exampleSong() }))
const child = germinate(firstOrchard.song).fruit
writeFileSync('dist/Orpheus.mid', midi({ chords: firstOrchard.song }))
writeFileSync('dist/Orpheus-child.mid', midi({ chords: listenTo(child) }))
writeFileSync('dist/Orpheus-Nereid.html', pondCopy(nereid, child))
writeFileSync('dist/Orpheus-Amphion.html', cityCopy(amphion, child))
writeFileSync('dist/Physis-Orpheus.html', groveCopy(orpheus, { season: 1, song: listenTo(song) }))
writeFileSync('dist/Nereid.html', nereid)
writeFileSync('dist/Nereid.mid', midi(phrase(openingTide)))
writeFileSync('dist/Nereid-Amphion.html', cityCopy(amphion, openingTide))
writeFileSync('dist/Nereid.mjs', cityProgram(openingTide))
writeFileSync('dist/Nereid-Rose.svg', glassOf(openingTide))
writeFileSync('dist/Physis-Nereid.html', pondCopy(nereid, song))
writeFileSync('dist/Amphion.html', amphion)
writeFileSync('dist/Amphion.mjs', cityProgram(opening))
writeFileSync('dist/Amphion.mid', midi(phrase(opening)))
writeFileSync('dist/Rose.svg', glassOf(opening))
writeFileSync('dist/Physis-Amphion.html', cityCopy(amphion, song))
writeFileSync('dist/Physis-Rose.svg', glassOf(song))
writeFileSync('dist/Physis-Amphion.mjs', cityProgram(song))
writeFileSync('dist/Physis.svg', plate(tree))
writeFileSync('dist/Physis.mid', midi(phrase(song)))
writeFileSync('dist/Physis-Vesper.html', scoredCopy(kit.examples.vesper, song))

writeFileSync('dist/Red-Thread.html', kit.examples.thread)
writeFileSync('dist/Vesper.html', kit.examples.vesper)

for (const [name, id] of [
  ['Vesper', 'vesper-score'],
  ['All-Is', 'all-is-score'],
]) {
  const score = JSON.parse(kit.examples.vesper.split('id="' + id + '">')[1].split('</script>')[0])
  if (id === 'all-is-score') writeFileSync('dist/All-Is.html', scoredCopy(kit.examples.vesper, score))
  writeFileSync('dist/' + name + '.mid', midi(phrase(score)))
}
