import test from 'node:test'
import assert from 'node:assert/strict'
import { cluster, step, pack, unpack, lastGalaxy } from '../web/engines/galaxy.js'
import { trial, laws, measure, combine, end } from '../web/engines/descent.js'
import { universe, advance } from '../web/engines/cronus.js'
import { blank } from '../web/engines/cronus-mind.js'

test('a visit at the same address is reproducible and does not couple neighboring planets', () => {
  const g = cluster(1)
  assert.equal(g.worlds[0].sky.seed, 417)
  assert.equal(
    new Set([g, cluster(2), cluster(lastGalaxy)].flatMap((g) => g.worlds.map((p) => p.sky.seed))).size,
    36,
  )
  assert.throws(() => cluster(lastGalaxy + 1))
  const w = universe()
  for (let i = 0; i < 41; i++) {
    step(g)
    advance(w)
  }
  assert.deepEqual(w, g.worlds[0].sky)
  assert.equal(g.worlds[0].trend.length, 2)
  const saved = pack(g)
  const fork = unpack(saved)
  assert.deepEqual(step(g), step(fork))
  const bad = JSON.parse(saved)
  bad.worlds[1] = bad.worlds[0]
  assert.throws(() => unpack(JSON.stringify(bad)))
})

test('descent follows the body controller and isolates acquired maps, rules and external marks', () => {
  const worlds = laws.map((law) => trial(417, law))
  const other = trial(417, laws[3], true)
  let observed = 0,
    learned = 0
  for (let time = 1; time <= end; time++) {
    for (const t of [...worlds, other]) {
      t.step()
      assert.deepEqual(t.sky.medium.polarity, worlds[0].sky.medium.polarity)
    }
    for (const a of worlds[0].sky.life)
      if (a.age === 0) {
        observed++
        assert.deepEqual(a.rule, blank())
        assert.ok(a.cells.every((c) => c.map.every((x) => x === 0)))
      }
    for (const a of worlds[1].sky.life)
      if (a.age === 0 && a.cells.some((c) => c.map.some((x) => x !== 0))) learned++
  }
  assert.ok(observed > 0 && learned > 0)
  assert.ok(!worlds[0].sky.totals.written && !worlds[1].sky.totals.written)
  assert.ok(worlds[2].sky.totals.written > 0 && worlds[3].sky.totals.written > 0)
  assert.equal(worlds[0].sky.first.teaching, undefined)
  assert.ok(worlds[1].sky.first.teaching)
  assert.notDeepEqual(other.rows, worlds[3].rows)
  const rows = worlds.map((t) => t.rows)
  const double = combine([rows, rows])
  for (const [i, data] of double.entries()) {
    assert.equal(data[0].n, 2 * rows[i][0].n)
    for (let j = 1; j <= 3; j++) {
      assert.ok(data[j].founders <= data[j - 1].founders)
      assert.ok(data[j].n >= data[j].founders)
      const m = measure(data, j)
      assert.ok(Math.abs(m.selection + m.transmission - m.change) < 1e-12)
    }
  }
})
test('selection accounts for families with no descendants separately from mutation', () => {
  // Two founders with weights 0 and 1. Only the second has children, of weights 0.8 and 1.
  const rows = [{ n: 2, trait: 1 }, { n: 2, founders: 1, root: 2, trait: 1.8 }, { n: 0 }]
  const m = measure(rows, 1)
  assert.equal(m.selection, 0.5)
  assert.ok(Math.abs(m.transmission + 0.1) < 1e-12)
  assert.equal(m.represented, 0.5)
  assert.equal(measure(rows, 2), null)
})
