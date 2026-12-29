import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { standalone } from '../scripts/engines.mjs'
import * as library from '../web/engines/index.js'

test('all engine entries load outside the app without a DOM or npm dependencies', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'beastly-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const files = await standalone(dir)
  const load = (name) => import(pathToFileURL(join(dir, name + '.mjs')))
  const index = await load('index')
  assert.deepEqual(Object.keys(index), Object.keys(library))
  assert.equal(files.length, Object.keys(index).length + 1)
  for (const file of files) {
    const name = basename(file, '.mjs')
    if (name === 'index') continue
    const key = name.replace(/-(.)/g, (_, x) => x.toUpperCase())
    assert.deepEqual(Object.keys(await load(name)), Object.keys(index[key]), name)
  }
  const { echoVoice, orpheus, amphion, physis, midi } = index
  const { tree, fruit } = orpheus.germinate(echoVoice.exampleSong())
  assert.match(physis.plate(tree), /<svg/)
  const city = await import('data:text/javascript,' + encodeURIComponent(amphion.cityProgram(fruit)))
  assert.equal(city.windowSVG(), amphion.glassOf(fruit))
  assert.equal(String.fromCharCode(...midi.midi(midi.phrase(fruit)).slice(0, 4)), 'MThd')
})

test('the offline instruments use their packaged kernels', async () => {
  for (const name of ['aurelia', 'monsoon', 'thread', 'solar', 'garden', 'orbit', 'vesper']) {
    const js = await readFile('web/engines/' + name + '.js', 'utf8')
    const page = await readFile('web/spells/' + name + '.html', 'utf8')
    assert.ok(page.includes(js.trimEnd().replace(/^export /gm, '')), name)
  }
})

test('standalone physics and teaching engines accept external inputs', () => {
  const { orbit, solar, monsoon, thread, rank } = library
  assert.equal(solar.day(0, 4, 1).unmet, 22)
  assert.equal(solar.day(1, 4, 0).levels.length, 24)
  assert.deepEqual(orbit.step(1, 0, 0, 1, 0.25), [0.9375, 0.25, -0.25, 1])
  assert.equal(
    thread.flight(
      [
        [0, 0],
        [1, 0],
      ],
      0,
      500,
      100,
    )[0],
    100,
  )
  const field = monsoon.meanField([
    [0, 0, 0, 0],
    [1, 1, Math.PI, 1],
  ])
  assert.ok(field.synchrony < 1e-10)
  assert.equal(monsoon.advancePhase(0, 0.5, field, 1), 2.9)
  assert.equal(rank.weights.length, 289)
})
