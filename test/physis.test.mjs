import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  bloomScore,
  founder,
  grow,
  plate,
  readSeed,
  seededCopy,
  seedFrom,
  successor,
} from '../web/engines/physis.js'
import { phrase } from '../web/engines/midi.js'
import { scoredCopy } from '../web/engines/score.js'
import { documentSource } from '../scripts/physis.mjs'

test('the standalone and the editor use the same current instrument', () => {
  assert.equal(readFileSync('web/spells/physis.html', 'utf8'), documentSource)
  assert.ok(documentSource.includes(JSON.stringify(founder)))
})
test('the stroke survives resampling, translation and uniform scale', () => {
  const a = seedFrom([
    [0, 0],
    [0, 60],
    [60, 60],
  ])
  const b = seedFrom([
    [1, 1],
    [1, 2],
    [1, 4],
    [1, 4],
    [1, 7],
    [7, 7],
  ])
  assert.deepEqual(a, b)
  assert.equal(
    seedFrom([
      [1, 1],
      [1, 1],
    ]),
    undefined,
  )
  assert.equal(
    seedFrom([
      [Infinity, 1],
      [1, 1],
    ]),
    undefined,
  )
  const loop = seedFrom([
    [0, 0],
    [10, 0],
    [5, 8],
    [0, 0],
  ])
  assert.ok(grow(loop).bend.every(Number.isFinite))
  assert.notDeepEqual(grow(b).bend, grow(loop).bend)
})
test('one thousand generations preserve the mark and stay bounded', () => {
  let seed = structuredClone(founder),
    withFeedback = 0,
    withoutFeedback = 0
  const gap = (t) => Math.abs(t.roots.resource - t.crown.resource)
  for (let i = 0; i < 1000; i++) {
    const t = grow(seed)
    assert.equal(seed.age, i)
    assert.deepEqual(seed.mark, founder.mark)
    for (const side of [t.roots, t.crown]) {
      assert.equal(side.branches.length, 94)
      assert.ok(side.resource >= 0 && side.resource <= 1)
    }
    withFeedback += gap(t)
    withoutFeedback += gap(grow({ ...seed, bias: 0 }))
    seed = successor(t)
    assert.ok(readSeed(seed))
  }
  // A regression on this fixed stroke only. No universal convergence is assumed.
  assert.ok(withFeedback < withoutFeedback * 0.94)
  assert.deepEqual(grow(seed), grow(readSeed(JSON.parse(JSON.stringify(seed)))))
})
test('a deficit above shifts growth upward, and a deficit below shifts it downward', () => {
  const t = grow(founder)
  const light = t.crown,
    water = t.roots
  for (const sign of [-1, 1]) {
    const next = successor({
      ...t,
      crown: { resource: 0.5 - sign * 0.2 },
      roots: { resource: 0.5 + sign * 0.2 },
    })
    assert.equal(Math.sign(next.bias), sign)
    const u = grow(next)
    assert.ok(
      sign *
        (u.crown.branches[0].len / light.branches[0].len -
          u.roots.branches[0].len / water.branches[0].len) >
        0,
    )
  }
})
test('a tree makes a playable Vesper graph with three distinct periods', () => {
  const t = grow(founder),
    score = bloomScore(t)
  const copy = scoredCopy(readFileSync('web/spells/vesper.html', 'utf8'), score)
  assert.ok(copy.includes(JSON.stringify(score)))
  assert.notDeepEqual(score, bloomScore(grow(successor(t))))
  const song = phrase(score)
  assert.equal(song.loop, 1)
  assert.equal(song.chords.length - song.loop, 1170)
  assert.equal(song.limited, undefined)
})
test('only a finite numeric seed enters a copy, and print contains no scripts', () => {
  for (const change of [
    { bias: Infinity },
    { age: 1.2 },
    { age: -1 },
    { mark: Array(25).fill([0, 0]) },
    { mark: [['</script>', 0], ...founder.mark.slice(1)] },
  ])
    assert.equal(seededCopy(documentSource, { ...founder, ...change }), undefined)
  const next = successor(grow(founder))
  assert.equal(
    seededCopy(documentSource, { ...next, bad: '<code>' }),
    documentSource.replace(JSON.stringify(founder), JSON.stringify(next)),
  )
  const svg = plate(grow(next))
  assert.doesNotMatch(svg, /NaN|Infinity|<script|foreignObject|href="[^#]/)
  assert.match(svg, /Generation 2/)
})
