import test from 'node:test'
import assert from 'node:assert/strict'
import {
  sow,
  dawn,
  weather,
  season,
  plots,
  maxEvents,
  intervene,
  encode,
  restore,
  census,
  chorus,
  twoSkies,
  fromStroke,
} from '../web/engines/binah.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { plan } from '../web/engines/hermes.js'
import { perform } from '../web/engines/ensemble.js'
import { midi } from '../web/engines/midi.js'

const grow = (w, n) => Array.from({ length: n }, () => dawn(w))
test('a gesture changes the song, the soil and the original predictors', () => {
  const a = sow(
      fromStroke([
        [0, 0],
        [1, 0.1],
      ]),
    ),
    b = sow(
      fromStroke([
        [0, 1],
        [1, 0.9],
      ]),
    )
  assert.notDeepEqual(a.song, b.song)
  assert.notDeepEqual(a.sites[0].tree.weights, b.sites[0].tree.weights)
  assert.notEqual(a.sites[0].soil, b.sites[0].soil)
  assert.throws(() =>
    fromStroke([
      [0, 0],
      [0, 0],
    ]),
  )
  assert.throws(() => sow(Array(48).fill(0)))
  assert.throws(() => sow(exampleSong(), { learn: 'false' }))
  assert.throws(() => sow(exampleSong(), { seed: 0 }))
})
test('one rain moves two active weights closer to its outcome', () => {
  const w = sow(exampleSong()),
    fixed = sow(exampleSong(), { learn: false })
  const sky = w.rain
  dawn(w)
  dawn(fixed)
  assert.equal(w.rain, weather(sky))
  for (const [i, { tree }] of w.sites.entries()) {
    const cold = fixed.sites[i].tree
    const z = tree.trace
    assert.equal(z.input, sky)
    assert.equal(z.guess, cold.trace.guess)
    assert.deepEqual(cold.base, cold.weights)
    assert.equal(tree.weights.filter((x, j) => cold.weights[j] !== x).length, 2)
    assert.ok(Math.abs(z.rain - z.after) < Math.abs(z.rain - z.guess))
  }
})
test('the same seeds can receive the learned curve or the family prior, with identical mutation', () => {
  const w = sow(exampleSong()),
    cold = sow(exampleSong(), { inherit: false })
  do {
    dawn(w)
    dawn(cold)
  } while (w.time < 16 && census(w).seeds === plots)
  let found = 0
  for (let i = 0; i < plots; i++)
    for (const [j, g] of w.sites[i].bank.entries()) {
      if (g.parent === 0) continue
      const other = cold.sites[i].bank[j]
      assert.equal(other.parent, g.parent)
      if (g.born !== w.time) continue
      const t = w.sites.find((s) => s.tree.id === g.parent).tree
      for (let k = 0; k < 7; k++)
        assert.ok(Math.abs(g.weights[k] - other.weights[k] - 0.88 * (t.weights[k] - t.base[k])) < 1e-12)
      found++
    }
  // At least one fresh seed is required to exercise the inheritance check.
  assert.ok(found)
})
test('fire returns nutrients and never creates a hidden population', () => {
  const w = sow(exampleSong()),
    bare = sow(w.song, { compost: false })
  const before = census(w)
  intervene(w, 7)
  intervene(bare, 7)
  assert.equal(census(w).alive, plots - 7)
  assert.equal(census(w).seeds, before.seeds)
  assert.ok(census(w).soil > census(bare).soil)
  grow(w, 4)
  assert.equal(w.sites[7].tree, null)
  const lost = sow(exampleSong(), { scramble: true })
  grow(lost, 180)
  assert.equal(census(lost).alive + census(lost).seeds, 0)
  assert.equal(grow(lost, 120).filter(Boolean).length, 0)
  assert.equal(lost.born, lost.dead)
})
test('two skies branch without changing the garden, preserving rain in each shuffled block', () => {
  const w = sow(exampleSong())
  grow(w, 12)
  const before = structuredClone(w)
  const { a, b, days, changed, diverged } = twoSkies(w)
  assert.deepEqual(w, before)
  assert.equal(changed, 55)
  assert.equal(diverged, 35)
  assert.ok(Math.abs(days[0].a - days[0].b) < 1e-8)
  assert.deepEqual(restore(encode(b)), b)
  assert.deepEqual(restore(encode(a)), a)
  const mix = twoSkies(w, 96, 'shuffle')
  for (const offset of [0, 48]) {
    const block = mix.days.slice(offset, offset + season)
    assert.notDeepEqual(
      block.map((d) => d.a),
      block.map((d) => d.b),
    )
    assert.deepEqual(block.map((d) => d.a).sort(), block.map((d) => d.b).sort())
  }
  assert.deepEqual(restore(encode(mix.b)), mix.b)
})
test('144 bytes retain a full history even when two interventions share a dawn', () => {
  const w = sow(exampleSong(), { seed: 0xf3ab6412 })
  for (let i = 0; i < maxEvents; i++) {
    if (i % 2 === 0) grow(w, 153)
    intervene(w, i % (plots + 2))
  }
  assert.throws(() => intervene(w, 0))
  const bytes = encode(w)
  assert.equal(bytes.length, 144)
  const copy = restore(bytes)
  assert.deepEqual(copy, w)
  assert.deepEqual(grow(copy, 96), grow(w, 96))
  assert.deepEqual(census(w), census(copy))
  for (let i = 0; i < bytes.length; i++) {
    const bad = bytes.slice()
    bad[i] ^= 1
    assert.throws(() => restore(bad))
  }
  assert.throws(() => restore(bytes.slice(1)))
  assert.ok(w.sites.every((s) => s.bank.length <= 4))
  assert.ok(w.history.length <= season && w.events.length <= season)
})
test('Hermes forwards the learned forest and the same last 48 beats through a print and MIDI', async () => {
  const [family, forest, art, file] = await perform(
    plan('Raise lantern moths → Grow a learning forest → Weave a tapestry → Write MIDI'),
  )
  const w = restore(forest.forest)
  assert.deepEqual(w.song, family.song)
  assert.equal(w.time, 96)
  assert.deepEqual(art.files[0].data, forest.files[0].data)
  assert.deepEqual(midi({ chords: chorus(w) }), file.files[0].data)
})

test('a clearing changes only the selected world, both receive identical future rain', () => {
  const w = sow(exampleSong())
  grow(w, 24)
  const pair = twoSkies(w, 96, 7)
  assert.equal(w.burned, 0)
  assert.equal(pair.b.burned - pair.a.burned, 7)
  assert.ok(pair.days.every((d) => d.a === d.b))
  assert.ok(pair.days[0].lifeA > pair.days[0].lifeB)
  assert.deepEqual(restore(encode(pair.b)), pair.b)
})
