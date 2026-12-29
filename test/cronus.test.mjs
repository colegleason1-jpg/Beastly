import test from 'node:test'
import assert from 'node:assert/strict'
import { universe, advance, survey, size, zones } from '../web/engines/cronus.js'
import { decide, zoneOf, revise } from '../web/engines/cronus-mind.js'
import { freeze, thaw, maxBytes } from '../web/engines/cronus-archive.js'

function run(w, until, opts) {
  while (w.time < until) advance(w, opts)
  return w
}
test('a mark survives a total extinction and changes a later decision', () => {
  const w = run(universe(417), 4437)
  assert.equal(survey(w).bodies, 1)
  const copy = thaw(freeze(w))
  advance(w)
  assert.equal(w.first.silence.time, 4438)
  assert.equal(w.life.length, 0)
  run(w, 4501)
  assert.equal(w.life.length, 0)
  advance(w)
  assert.equal(w.first.return.time, 4502)
  assert.ok(w.life.every((a) => a.depth === 0))
  run(w, 4504)
  const event = w.first.across,
    d = event.decision
  assert.equal(event.time, 4504)
  assert.deepEqual(
    [d.writer, d.written, d.died, d.body, d.at, d.d, d.answer],
    [7211, 4360, 4399, 7344, 16, -1, 1],
  )
  assert.ok(d.forecast[0] > d.forecast[1])
  assert.equal(d.muted[0], d.muted[1])
  assert.equal(w.life.find((a) => a.id === 7344).drift, 1)
  assert.deepEqual(run(copy, 4504), w)
  const { totals: s } = run(w, 6000)
  assert.ok(s.relay > s.rightRelay && s.rightRelay > 0)
  assert.ok(s.edits > 0 && s.attempts > s.edits && s.inherited && s.messages && s.foresight)
  assert.ok(w.first.recursive && w.first.teaching)
  assert.equal(s.births + s.condensed - s.joined - s.lost, w.life.length)
  assert.ok(w.events.length <= 48 && w.history.length <= 144 && w.life.length <= 360)
  assert.ok(w.life.every((a) => a.cells.length <= 4 && a.trace.length <= 24))
  assert.deepEqual(thaw(freeze(w)), w)
})
test('four path evaluation cannot see the answer or alter the traveler', () => {
  const w = run(universe(37), 80)
  const body = w.life.find((a) => a.cells.length > 1)
  const before = freeze(w)
  const plan = decide(body, w.medium, w.time)
  const blinded = { ...w.medium, polarity: null }
  assert.deepEqual(decide(body, blinded, w.time), plan)
  assert.equal(decide(body, blinded, w.time, { look: false }).direction, plan.short)
  const k = zoneOf(body.at)
  const noRecord = { ...blinded, tablets: blinded.tablets.with(k, null) }
  assert.deepEqual(decide(body, noRecord, w.time), decide(body, blinded, w.time, { mute: k }))
  assert.equal(freeze(w), before)
  const change = revise(body, () => 0.8)
  assert.ok(change.changed ? change.after < change.before : change.after === change.before)
})
test('mechanisms can be silenced without stopping metabolism', () => {
  const w = run(universe(1), 250, { records: false, coupled: false, rewrite: false, look: false })
  assert.ok(w.totals.decisions > 0 && w.totals.lost > 0)
  for (const key of ['written', 'relay', 'messages', 'foresight', 'edits', 'attempts'])
    assert.equal(w.totals[key], 0)
  assert.equal(w.medium.dust.length, size)
  assert.equal(w.medium.tablets.length, zones)
})
test('damaged, oversized, incompatible and malformed saves are rejected', () => {
  const w = run(universe(35), 65)
  const json = freeze(w)
  assert.throws(() => thaw(json.slice(0, -1)))
  assert.throws(() => thaw(json.replace('"seed":35', '"seed":33')))
  assert.throws(() => thaw(' '.repeat(maxBytes + 1)))
  for (const edit of [
    (x) => x.version++,
    (x) => x.medium.charge.pop(),
    (x) => (x.life[0].cells[0].map[0] = null),
    (x) => (x.life[0].rule[3] = 22),
    (x) => (x.history[0].joined = '<img>'),
    (x) => (x.medium.tablets[0] = {}),
    (x) => (x.events[0].title = 7),
  ]) {
    const copy = thaw(json)
    edit(copy)
    assert.throws(() => thaw(freeze(copy)))
  }
})
