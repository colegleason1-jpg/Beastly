import test from 'node:test'
import assert from 'node:assert/strict'
import { specialists, plan, predict, swarm, advance, steer } from '../web/engines/hermes.js'
import { unpackModel } from '../web/engines/hermes-core.js'
import { packed } from '../web/engines/hermes-weights.js'
import { steering } from '../web/engines/hermes-steering.js'
import { perform } from '../web/engines/ensemble.js'
import { midi } from '../web/engines/midi.js'
import { train } from '../scripts/teach-hermes.mjs'
import { trainSwarm } from '../scripts/teach-swarm.mjs'

test('all 34 tiny networks reproduce byte-for-byte from deterministic training', () => {
  assert.deepEqual(train().packed, packed)
  assert.equal(trainSwarm().encoded, steering)
  assert.equal(specialists.length, 33)
  for (const encoded of [...Object.values(packed), steering]) {
    const w = unpackModel(encoded)
    assert.equal(w.length, 85)
    assert.ok(w.every(Number.isFinite))
  }
})
test('each engine is reachable, ambiguous input is reviewable and unknown commands are inert', async () => {
  for (const { id, title } of specialists) assert.equal(plan(title)[0].id, id)
  assert.equal(plan('teach me calculus')[0].id, null)
  assert.equal(predict('')[0].score, 0)
  assert.throws(() => plan('music then '.repeat(10)))
  await assert.rejects(perform([{ id: 'constructor' }]))
  await assert.rejects(perform(plan('teach me calculus')))
})
test('an orbit shapes a tree, its bridges and MIDI follow the same score', async () => {
  const recipe = plan('Trace an orbit → grow a tree then paint a city then write midi')
  assert.deepEqual(
    recipe.map((s) => s.id),
    ['orbit', 'physis', 'amphion-art', 'midi'],
  )
  const [, tree, city, track] = await perform(recipe)
  assert.equal(city.score, tree.score)
  assert.deepEqual(midi({ chords: tree.song }), track.files[0].data)
  const [, other] = await perform(plan('trace an orbit at 0.8 then grow a tree'))
  assert.notDeepEqual(tree.song, other.song)
})
test('learned force stays bounded and recovers synchrony after a target change', () => {
  const f = swarm(6666)
  for (const goal of [0.85, 0.2, 0.7]) {
    let r
    for (let i = 0; i < 24; i++) {
      const k = steer(f, goal)
      assert.ok(k >= -4 && k <= 6)
      r = advance(f, k)
    }
    assert.ok(Math.abs(goal - r) < 0.1)
  }
})
