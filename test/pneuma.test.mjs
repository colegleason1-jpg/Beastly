import test from 'node:test'
import assert from 'node:assert/strict'
import { beat, hatch, imagine } from '../web/engines/pneuma.js'

test('changing a note reveals wind and costs energy, with no contamination of waking maps', () => {
  const a = hatch(),
    b = hatch()
  const e = beat(a, { cut: true })
  beat(b, { cut: true, test: false })
  assert.equal(e.self, false)
  assert.deepEqual(a.moth.fast, hatch().moth.fast)
  assert.ok(Math.abs(b.moth.energy - a.moth.energy - 0.18) < 1e-8)
  assert.throws(() => hatch(-2))
})
test('sleep replays observed surprises, choosing the next key without altering evidence', () => {
  const w = hatch()
  for (let i = 0; i < 9; i++) beat(w)
  const copy = structuredClone(w)
  const night = beat(w)
  assert.equal(night.dream.sources.length, 3)
  assert.deepEqual(w.moth.loss, copy.moth.loss)
  assert.deepEqual(w.moth.fast, copy.moth.fast)
  assert.equal(beat(w).key, night.dream.key)
  assert.equal(beat(copy, { dream: false }).asleep, false)
  assert.deepEqual(
    imagine(
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      [1, 0.8, 0.3],
    ),
    [1 + 0.84 * 0.8, 0.8 + 0.84, 0.3 + 0.84],
  )
})
test('worldlines share weather through death, inherited maps and strategy switches', () => {
  const a = hatch(),
    b = hatch(),
    modes = new Set()
  for (let i = 1; i <= 144; i++) {
    const e = beat(a),
      f = beat(b, { culture: false })
    assert.equal(e.weather, f.weather)
    modes.add(e.mode)
    if (i === 36) {
      assert.ok(e.death)
      assert.ok(a.song)
      assert.equal(b.song, null)
      assert.notDeepEqual(a.moth.fast, b.moth.fast)
      assert.equal(a.moth.memory.length, 0)
    }
  }
  assert.equal(modes.size, 2)
  assert.equal(a.history.length, 48)
  assert.notEqual(a.nectar, b.nectar)
})
