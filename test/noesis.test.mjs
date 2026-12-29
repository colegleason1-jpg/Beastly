import test from 'node:test'
import assert from 'node:assert/strict'
import { infer, trial, probes, bequest, duration, gifts } from '../web/engines/noesis.js'
import {
  sow,
  encode,
  restore,
  dawn,
  intervene,
  waterGrove,
  maxEvents,
  maxDawns,
} from '../web/engines/binah.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { plan } from '../web/engines/hermes.js'
import { perform } from '../web/engines/ensemble.js'
import { midi } from '../web/engines/midi.js'

test('symmetric prior, normalized predictions and explicit refusal to commit', () => {
  const empty = infer([])
  assert.equal(empty.key, null)
  assert.ok(Math.abs(empty.agency - 0.5) < 1e-10)
  for (const row of empty.response) for (const p of row) assert.ok(Math.abs(p - 1 / 3) < 1e-10)
  for (const pairs of [[[-1, 0]], [[3, 0]], [[0, NaN]], [new Array(2)], Array(19).fill([0, 1])])
    assert.throws(() => infer(pairs))
  for (const opt of [
    { seed: 0 },
    { seed: 2 ** 32 },
    { wind: -1 },
    { wind: 101 },
    { goal: 3 },
    { turn: 1 },
    { reconsider: [] },
  ]) {
    assert.throws(() => trial(opt))
  }
})

test('same sensory stream, independent balanced probes, no knowledge of the next outcome', () => {
  const run = trial()
  const prefix = (p) => p.log.slice(0, probes)
  assert.deepEqual(
    prefix(run.linked).map((x) => x.site),
    prefix(run.echo).map((x) => x.site),
  )
  assert.notDeepEqual(
    prefix(run.linked).map((x) => x.key),
    prefix(run.echo).map((x) => x.key),
  )
  for (const p of [run.linked, run.echo]) {
    const pairs = []
    for (const step of prefix(p)) {
      const { key, site, predicted, model } = step
      assert.equal(predicted, infer(pairs).response[key][site])
      pairs.push([key, site])
      assert.deepEqual(infer(pairs), model)
      assert.ok(model.certainty <= model.agency + 1e-12)
      for (const row of model.response) assert.ok(Math.abs(row.reduce((a, x) => a + x, 0) - 1) < 1e-10)
    }
    for (let i = 0; i < 3; i++) assert.equal(pairs.filter(([k]) => i === k).length, 6)
    assert.equal(
      p.water.reduce((a, b) => a + b),
      gifts,
    )
    assert.ok(p.log.slice(probes).every((s) => s.model === p.model))
  }
  assert.deepEqual(run.linked.water, [2, 24, 4])
  assert.deepEqual(run.echo.water, [10, 9, 11])
  assert.equal(run.echo.model.key, null)
})

test('interventions leave the weather unchanged, including a falsely confident disconnected trial', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const run = trial({ seed, goal: seed % 3, wind: 0 })
    assert.equal(run.linked.water[run.goal], gifts)
    assert.ok(run.alternatives.every((row) => new Set(row).size === 3))
    const nullRun = trial({ seed, wind: 100, reconsider: true })
    assert.deepEqual(nullRun.linked.water, nullRun.echo.water)
    assert.ok(nullRun.alternatives.every((row) => new Set(row).size === 1))
  }
  const illusion = trial({ wind: 100, seed: 24026 })
  assert.equal(illusion.linked.model.key, 2)
  assert.ok(illusion.linked.model.certainty > 0.95)
  const updated = trial({ wind: 100, seed: 24026, reconsider: true })
  assert.equal(updated.linked.model.key, null)
  assert.deepEqual(updated.linked.water, illusion.linked.water)
})

test('the learner can relinquish a key, explore and adopt another after an unannounced change', () => {
  const frozen = trial({ turn: true })
  const live = trial({ turn: true, reconsider: true })
  assert.deepEqual(live.gusts, trial().gusts)
  assert.deepEqual(live.alternatives, frozen.alternatives)
  assert.deepEqual(live.linked.log.slice(0, probes), trial().linked.log.slice(0, probes))
  assert.equal(frozen.linked.water[1], 3)
  assert.equal(live.linked.water[1], 17)
  assert.equal(live.linked.log[probes - 1].model.key, 1)
  assert.equal(live.linked.log[probes + 1].model.key, null)
  assert.equal(live.linked.model.key, 2)
  for (const p of [live.linked, live.echo]) {
    for (let i = probes; i < p.log.length; i++) {
      const { key, site, model } = p.log[i]
      assert.equal(live.alternatives[i][key], site)
      if (p.log[i - 1].model.key !== null) assert.equal(key, p.log[i - 1].model.key)
      assert.deepEqual(model, infer(p.log.slice(i - probes + 1, i + 1).map((s) => [s.key, s.site])))
    }
  }
})

test('each future arrives after complete turnover, leaves the original intact and replays exactly', () => {
  const w = sow(exampleSong())
  for (let i = 0; i < 22; i++) dawn(w)
  intervene(w, 5)
  const copy = structuredClone(w)
  const r = bequest(w, { turn: true, reconsider: true })
  assert.deepEqual(w, copy)
  assert.equal(r.seal, 70)
  assert.equal(r.opened, 130)
  for (const { world, curve, cover, forest } of Object.values(r.heirs)) {
    assert.equal(world.time, 22 + duration)
    assert.ok(world.sites.every((s) => !s.tree || s.tree.id > r.donorsThrough))
    assert.ok(world.changes.slice(1).every(([time]) => time === r.opened))
    assert.equal(curve.length, 48)
    assert.ok(cover > 0 && cover <= 1 && forest > 0 && forest <= 1)
    const bytes = encode(world)
    assert.equal(bytes.length, 144)
    assert.deepEqual(restore(bytes), world)
  }
  assert.throws(() => bequest({ ...w, time: maxDawns - duration + 1 }))
  assert.throws(() => bequest({ ...w, changes: Array(maxEvents - 2) }))
})
test('the 90 irrigation codes keep the volume and grove, including both endpoints', () => {
  const w = sow(exampleSong())
  for (const [g, n] of [
    [-1, 1],
    [3, 1],
    [0, 0],
    [0, 1.3],
    [0, 31],
  ])
    assert.throws(() => waterGrove(w, g, n))
  assert.throws(() => intervene(w, 107))
  for (let g = 0; g < 3; g++)
    for (let n = 1; n <= 30; n++) {
      const other = structuredClone(w)
      waterGrove(other, g, n)
      other.sites.forEach((s, i) =>
        assert.equal(s.soil, Math.min(1, w.sites[i].soil + (Math.floor(i / 5) === g ? 0.02 * n : 0))),
      )
      assert.deepEqual(restore(encode(other)), other)
    }
})
test('Hermes carries the selected performance and a recoverable forest through the print', async () => {
  const steps = plan('Guide the rainfall → Paint the rain mirror → Weave a tapestry → Write MIDI')
  assert.deepEqual(
    steps.map((s) => s.id),
    ['noesis', 'noesis-art', 'binah-art', 'midi'],
  )
  const [first, mirror, woven, last] = await perform(steps)
  assert.equal(restore(first.forest).time, duration)
  assert.deepEqual(mirror.forest, first.forest)
  assert.deepEqual(woven.files[0].data, first.forest)
  assert.deepEqual(last.files[0].data, midi({ chords: trial().linked.song }))
})
