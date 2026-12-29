import test from 'node:test'
import assert from 'node:assert/strict'
import {
  compare,
  source,
  grow,
  removePane,
  split,
  lifetime,
  lineage,
  sectors,
  duration,
} from '../web/engines/reef.js'
import { advance, universe } from '../web/engines/cronus.js'

function fixture() {
  const sky = universe(417)
  for (let i = 0; i < 100; i++) advance(sky)
  return sky
}
test('panes redirect a fixed light supply, survive the maker and expire on schedule', () => {
  let previous = -1
  for (let n = 0; n <= 100; n++) {
    const [beam, glow] = split(13, n)
    assert.equal(beam + glow, 13)
    assert.ok(glow > previous && beam > 0)
    previous = glow
  }
  const sky = fixture(),
    original = structuredClone(sky)
  const run = grow(source(sky))
  assert.deepEqual(sky, original)
  for (const frame of run.frames) {
    assert.equal(
      frame.group.length,
      frame.n.reduce((a, b) => a + b),
    )
    assert.equal(frame.glass.length, sectors)
    for (const [at, panes] of frame.glass.entries())
      for (const id of panes) {
        const owner = run.people[id]
        assert.equal(owner.at, at)
        assert.equal(owner.form, 0)
        assert.ok(frame.g > owner.gen && frame.g <= owner.gen + lifetime)
      }
  }
  for (const a of run.people) {
    if (a.gen < duration) assert.equal(run.frames[a.gen + 1].glass[a.at].includes(a.id), a.form === 0)
    if (a.form === 2) continue
    if (a.gen) assert.notEqual(run.people[a.parent].form, 2)
  }
})
test('controls isolate construction, reopening and simplification without changing the founders', () => {
  const s = source(fixture())
  const [reef, clear, sealed, fixed] = compare(s)
  for (const t of [clear, sealed, fixed]) {
    assert.deepEqual(reef.people.slice(0, s.founders.length), t.people.slice(0, s.founders.length))
    assert.deepEqual(reef.frames[0], t.frames[0])
  }
  assert.ok(clear.frames.every((f) => !f.panes))
  assert.equal(clear.report.assisted, 0)
  assert.equal(sealed.report.reopened, 0)
  assert.ok(fixed.people.every((a) => a.form === 0))
  assert.ok(reef.report.deep > 0 && reef.report.lost > 0)
  assert.equal(removePane(s, clear), null)
  assert.throws(() => grow(s, 'unknown'))
})
test('a matched replay removes just the chosen pane before the identified birth', () => {
  const s = source(fixture())
  const t = grow(s)
  const w = t.witness
  assert.ok(w)
  const { alternate, path } = removePane(s, t)
  assert.deepEqual(t.frames.slice(0, w.gen), alternate.frames.slice(0, w.gen))
  assert.deepEqual(t.frames[w.gen].group, alternate.frames[w.gen].group)
  assert.equal(t.frames[w.gen].panes - alternate.frames[w.gen].panes, 1)
  assert.ok(!alternate.frames[w.gen].glass[w.at].includes(w.maker))
  assert.equal(path[0].id, w.maker)
  assert.equal(path.at(-1).id, w.returnId)
  assert.equal(path.at(-1).form, 0)
  assert.ok(path.length >= 5 && path.slice(1, -1).every((a) => a.form === 1))
  const lost = path.find((a) => a.parent === w.harvester)
  assert.ok(lost.lift.withPane > lost.lift.withoutPane)
  assert.ok(!alternate.frames[lost.gen].group.some((id) => alternate.people[id].key === lost.key))
  assert.equal(lineage(t, w.returnId).length, w.returned + 1)
})
test('a silent planet does not acquire invented occupants', () => {
  const t = grow(source(universe()))
  assert.equal(t.people.length, 0)
  assert.equal(t.frames.length, duration + 1)
  assert.equal(t.report.comparisons, 0)
  assert.equal(t.witness, null)
})
