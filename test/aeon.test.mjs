import test from 'node:test'
import assert from 'node:assert/strict'
import { create, tick, census } from '../web/engines/aeon.js'

test('solitary founders can inherit a union and later lose it', () => {
  const w = create()
  assert.equal(census(w).largest, 1)
  assert.ok(w.life.every((a) => a.voices[0].score.length === 1))
  for (let i = 0; i < 3000; i++) {
    tick(w)
    assert.equal(w.life.length <= 24 + w.births - w.mergers, true)
    assert.ok(
      w.life.every(
        (a) =>
          a.voices.length <= 6 &&
          a.energy > 0 &&
          a.voices.every((v) => v.score.length <= 10 && Number.isFinite(v.echo)),
      ),
    )
    if (w.time === 976) assert.ok(w.life.some((a) => a.age === 0 && a.voices.length > 1))
  }
  assert.equal(w.first['First union'], 139)
  assert.equal(w.first['Union reproduced'], 976)
  assert.equal(census(w).largest, 1)
  assert.equal(w.trace.length, 120)
})
test('history forks reproduce exactly and respect alternative laws', () => {
  const w = create()
  for (let i = 0; i < 6; i++) tick(w)
  const b = structuredClone(w),
    c = structuredClone(w)
  for (let i = 0; i < 500; i++) {
    tick(w)
    tick(b)
    tick(c, { fold: false, join: false, retain: false })
  }
  assert.deepEqual(w, b)
  assert.equal(c.mergers + c.crossings, 0)
  assert.ok(c.gates.every((g) => !g))
  assert.ok(c.life.every((a) => a.voices.every((v) => v.echo === 0)))
})
