import test from 'node:test'
import assert from 'node:assert/strict'
import {
  hatch,
  tick,
  measure,
  melody,
  saveWorld,
  loadWorld,
  changeSeason,
  lifespan,
  twinGardens,
} from '../web/engines/anima.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { plan } from '../web/engines/hermes.js'
import { perform } from '../web/engines/ensemble.js'
import { midi } from '../web/engines/midi.js'

test('a new context adds six signed weights and changes the odds for fixed inputs', () => {
  const w = hatch(exampleSong())
  const fixed = hatch(w.song, { learning: false })
  assert.equal(measure(w).weights, 0)
  assert.deepEqual(melody(w), w.song)
  tick(w)
  tick(fixed)
  assert.equal(measure(w).weights, 48)
  assert.equal(measure(fixed).weights, 0)
  for (const [i, m] of w.moths.entries()) {
    const t = m.trace
    assert.deepEqual(m.attention, fixed.moths[i].attention)
    assert.ok(Math.abs(m.attention.reduce((a, b) => a + b) - 1) < 1e-12)
    assert.ok(Math.abs(t.updated - m.reward * m.genes.rate) < 1e-12)
    assert.equal(Math.sign(t.after - m.attention[m.action]), Math.sign(m.reward))
    assert.equal(fixed.moths[i].trace.after, m.attention[m.action])
  }
  assert.deepEqual(melody(w).slice(1), w.song.slice(1))
  for (let i = 0; i < 8; i++) tick(w)
  assert.ok(measure(w).weights >= 96)
})

test('experience is personal, a note can be inherited, connections are bounded', () => {
  const w = hatch(exampleSong(), { selection: false, mutation: false })
  const parents = w.moths
  for (const m of parents) m.genes.capacity = 3
  for (let i = 0; i < lifespan; i++) tick(w)
  assert.ok(w.history[0].pruned > 0)
  assert.equal(w.history[0].weights, 8 * 3 * 6)
  assert.equal(measure(w).weights, 0)
  assert.deepEqual(melody(w), w.history[0].song)
  assert.ok(w.moths.some((m, i) => String(m.phrase) !== String(parents[i].phrase)))
  for (const [i, m] of w.moths.entries()) {
    const p = parents[i]
    assert.equal(m.parent, p.id)
    assert.deepEqual(m.genes, p.genes)
    assert.notEqual(m.genes.prior, p.genes.prior)
    const diff = m.phrase.flatMap((n, j) => (n !== p.phrase[j] ? [j] : []))
    assert.ok(diff.length <= 1)
    for (const j of diff) assert.equal(m.phrase[j], p.voice[j])
    assert.equal(m.trips, 0)
    assert.deepEqual(m.recent, [])
    assert.ok(
      p.memory.every(
        (c) => p.recent.every((r) => p.memory.some((u) => u.key === r.key)) && c.visits > 0,
      ),
    )
  }
})

test('twins share their birth and leave the original pond completely untouched', () => {
  const w = hatch(exampleSong())
  tick(w)
  const before = structuredClone(w)
  const { awake, dreams } = twinGardens(w)
  const endless = twinGardens(w, false)
  assert.deepEqual(w, before)
  assert.equal(awake.generation, 2)
  assert.equal(awake.trips, dreams.trips)
  assert.deepEqual(awake.music.slice(0, 10), dreams.music.slice(0, 10))
  assert.equal(awake.music.filter((n, i) => n !== dreams.music[i]).length, 28)
  assert.ok(dreams.accuracy > awake.accuracy)
  assert.ok(dreams.harvest < awake.harvest)
  assert.ok(endless.dreams.harvest > endless.awake.harvest)
  while (w.ticks < lifespan) tick(w)
  assert.deepEqual(
    Array.from({ length: lifespan }, () => tick(w)),
    dreams.music,
  )
})

test('replay reconstructs the entire model, including final shifts, and continues exactly', () => {
  const w = hatch(exampleSong(), { seed: 79541 })
  for (let i = 0; i < lifespan * 19 + 7; i++) {
    if (i % 37 === 0) changeSeason(w)
    tick(w)
  }
  changeSeason(w)
  changeSeason(w)
  assert.equal(w.history.length, 16)
  assert.equal(w.changes.filter((n) => n === w.ticks).length, 1)
  const replay = saveWorld(w)
  assert.ok(replay.length < 1000)
  const copy = loadWorld(replay)
  assert.deepEqual(copy, w)
  for (let i = 0; i < lifespan; i++) assert.equal(tick(copy), tick(w))
  assert.deepEqual(copy, w)
  assert.notDeepEqual(
    copy.moths.map((m) => m.genes),
    hatch(w.song, { seed: w.seed }).moths.map((m) => m.genes),
  )
})

test('replay rejects malformed causes before running a clock', () => {
  const good = JSON.parse(saveWorld(hatch(exampleSong())))
  for (const change of [
    { seed: 0 },
    { seed: 2147483647 },
    { seed: null },
    { format: 'other' },
    { song: [] },
    { song: Array(48).fill(256) },
    { ticks: 48001 },
    { ticks: 0.1 },
    { changes: [-1] },
    { changes: [0, 0] },
    { changes: [1] },
    { options: {} },
    { options: { ...good.options, replay: 1 } },
  ]) {
    assert.throws(() => loadWorld(JSON.stringify({ ...good, ...change })))
  }
  assert.throws(() => loadWorld(' '.repeat(300001)))
  const sparse = Array(48)
  sparse[0] = 1
  assert.throws(() => hatch(sparse))
})

test('Hermes passes the exact world and its chorus to the print and MIDI adapters', async () => {
  const [brood, print, track] = await perform(
    plan('Raise lantern moths → Make a moth portrait → Write MIDI'),
  )
  const w = loadWorld(brood.files[0].data)
  assert.equal(w.ticks, 72)
  assert.equal(track.replay, print.replay)
  assert.equal(track.replay, brood.files[0].data)
  assert.deepEqual(print.song, melody(w))
  assert.deepEqual(track.files[0].data, midi({ chords: melody(w) }))
})
