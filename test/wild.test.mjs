import test from 'node:test'
import assert from 'node:assert/strict'
import { seedWild, seasonWild, scorch, censusWild } from '../web/engines/wild.js'

test('a shared habitat grows and loses memory without losing population accounting', () => {
  const w = seedWild()
  const max = () => Math.max(...w.life.map((a) => a.capacity))
  assert.equal(max(), 0)
  for (let i = 1; i <= 1000; i++) {
    seasonWild(w)
    assert.equal(w.life.length, w.serial - w.deaths)
    assert.ok(
      w.life.every((a) => a.memory.length <= a.capacity && a.energy > 0 && a.pace >= 0 && a.pace <= 1),
    )
    assert.ok(w.pools.every((p) => Object.values(p).every((n) => Number.isFinite(n) && n >= 0)))
    if (i === 500) assert.equal(max(), 4)
  }
  assert.equal(max(), 2)
  assert.equal(w.history.length, 96)
})
test('clearing every pool really ends all lineages', () => {
  const w = seedWild()
  for (let i = 0; i < 12; i++) scorch(w, i)
  assert.deepEqual(seasonWild(w), [0, 0, 0, 0])
  assert.equal(w.deaths, 76)
})
test('replay is deterministic and local fire changes only one pool immediately', () => {
  const w = seedWild()
  for (let i = 0; i < 25; i++) seasonWild(w)
  const b = structuredClone(w)
  assert.deepEqual(seasonWild(w), seasonWild(b))
  scorch(b, 2)
  assert.deepEqual(
    b.life,
    w.life.filter((a) => a.home !== 2),
  )
  assert.notDeepEqual(censusWild(w), censusWild(b))
})
