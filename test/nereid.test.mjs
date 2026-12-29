import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { nereid, openingTide } from '../scripts/nereid.mjs'
import { cast, pondCopy, scanPrint, keel, diamond, slot, readArtwork } from '../web/engines/tide.js'
import { rimColors, glassOf } from '../web/engines/amphion.js'
import { phrase, midi } from '../web/engines/midi.js'

const full = { start: 5, edges: Array.from({ length: 64 }, (_, i) => [i >> 3, i % 8, 1 + (i % 12), []]) }
const empty = { start: 2, edges: [] }

test('a gesture preserves relative timing and closes on its average delay', () => {
  assert.deepEqual(
    cast([
      [4, 100],
      [3, 420],
      [0, 1420],
    ]),
    {
      start: 4,
      edges: [
        [4, 3, 1, []],
        [3, 0, 3, []],
        [0, 4, 2, []],
      ],
    },
  )
  assert.equal(cast([[5, 200]]), undefined)
  assert.equal(
    cast([
      [0, 0],
      [8, 100],
    ]),
    undefined,
  )
  assert.deepEqual(
    cast([
      [0, 0],
      [7, 1],
      [2, 9999],
    ]).edges.map((e) => e[2]),
    [1, 12, 12],
  )
})
test('the embedded pond is current and can only take a validated numeric score', () => {
  assert.equal(nereid, readFileSync('web/spells/nereid.html', 'utf8'))
  assert.ok(pondCopy(nereid, { ...full, other: 'injected' }).includes(JSON.stringify(full)))
  assert.equal(pondCopy(nereid, { start: 2, edges: [[0, 3, 45, []]] }), undefined)
  assert.equal(pondCopy(nereid, { start: 2, edges: [[0, 3, 5, [['</script>', 2]]]] }), undefined)
  assert.equal(pondCopy('<span/>', full), undefined)
})
// Synthetic, flat pixels exercise the reader independently of the painter.
function pixels(score, showRim, showBack) {
  const data = new Uint8ClampedArray(4000000)
  function put([x, y], color) {
    const offset = 4 * (Math.floor(500 + y) * 1000 + Math.floor(500 + x))
    data.set(
      [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)),
      offset,
    )
    data[offset + 3] = 255
  }
  const colors = rimColors(score.start, score.edges)
  const back = showBack && rimColors(showBack.start, showBack.edges)
  for (const [i, color] of colors.entries()) {
    if (showRim(i)) put(diamond(i), color)
    if (back) put(keel(Math.floor(i / 18), ...slot(i % 18)), back[i])
  }
  return { data, width: 1000, height: 1000 }
}
test('every sector, even unreachable paths, can survive erasure using the opposite koi', () => {
  for (const score of [full, empty, openingTide]) {
    const clean = scanPrint(pixels(score, () => true))
    const repaired = scanPrint(pixels(score, (i) => i < 84 || i >= 126, score))
    assert.equal(clean.kind, 'Rose')
    assert.equal(repaired.kind, 'Koi')
    assert.equal(repaired.repaired, 42)
    assert.deepEqual(clean.score, repaired.score)
    assert.deepEqual(
      rimColors(clean.score.start, clean.score.edges),
      rimColors(score.start, score.edges),
    )
    assert.deepEqual(midi(phrase(repaired.score)), midi(phrase(score)))
  }
})
test('a missing row, two valid conflicting copies and unrelated bytes fail closed', async () => {
  assert.equal(scanPrint(pixels(full, (i) => i > 30)), undefined)
  assert.equal(scanPrint(pixels(full, () => true, empty)), undefined)
  assert.equal(scanPrint({ width: 8192, height: 8192, data: [] }), undefined)
  assert.equal(await readArtwork(new Blob(['<html/>'])), undefined)
  assert.equal(await readArtwork({ size: 67000000 }), undefined)
  const vector = new Blob([glassOf(full)], { type: 'image/svg+xml' })
  assert.deepEqual((await readArtwork(vector)).score, full)
})
