import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { firstOrchard, orpheus } from '../scripts/orpheus.mjs'
import { openingTide } from '../scripts/nereid.mjs'
import { bloomScore, grow, readSeed } from '../web/engines/physis.js'
import { readScore } from '../web/engines/score.js'
import { rimColors } from '../web/engines/amphion.js'
import { innerBand, spoke, diamond, pigmentsOfTide, scanPrint } from '../web/engines/tide.js'
import {
  germinate,
  listenTo,
  orchard,
  groveCopy,
  generations,
  confluence,
  lineage,
} from '../web/engines/orpheus.js'

function follow(song, limit) {
  const it = generations(song, limit)
  for (;;) {
    const t = it.next()
    if (t.done) return t.value
  }
}
test('a living fork carries just the season number and a finite 48-step score', () => {
  assert.equal(orpheus, readFileSync('web/spells/orpheus.html', 'utf8'))
  assert.ok(orpheus.includes(JSON.stringify(firstOrchard)))
  const state = { season: 42, song: [...firstOrchard.song] }
  const copy = groveCopy(orpheus, { ...state, anything: 'ignored' })
  assert.equal(copy, orpheus.replace(JSON.stringify(firstOrchard), JSON.stringify(state)))
  for (const data of [
    { season: -1 },
    { season: 1.5 },
    { song: [] },
    { song: Array(48).fill(1.5) },
    { song: Array(48).fill(256) },
    { song: Array(48).fill('</script>') },
    { song: null },
  ]) {
    assert.equal(lineage({ ...state, ...data }), undefined)
  }
  assert.equal(groveCopy('', state), undefined)
})
test('the clock hears pitches and rests, independent of bridge order or unused paths', () => {
  const season = orchard(openingTide)
  assert.equal(season.attacks, 23)
  assert.equal(season.song.length, 48)
  assert.deepEqual(season.song, listenTo({ ...openingTide, edges: openingTide.edges.slice().reverse() }))
  const sparse = { start: 2, edges: [] }
  assert.deepEqual(listenTo(sparse), listenTo({ ...sparse, edges: [[1, 1, 2, []]] }))
  for (const mask of [0, 1, 16, 255]) {
    const { tree, fruit } = germinate(Array(48).fill(mask))
    assert.deepEqual(readSeed(tree.seed), tree.seed)
    assert.deepEqual(readScore(fruit), fruit)
    assert.deepEqual(bloomScore(grow(tree.seed)), fruit)
    assert.equal(tree.seed.mark.length, 25)
  }
})
test('a pitch bends the shoot and rests relax it', () => {
  const hit = (mask) => germinate([mask, ...Array(47).fill(0)]).tree.seed
  assert.ok(hit(1).mark[1][0] < 0)
  assert.ok(hit(16).mark[1][0] > 0)
  assert.ok(Math.abs(hit(1).mark[20][0]) < 5)
  assert.ok(hit(0).mark.every((p) => p[0] === 0))
})
test('the opening lineage returns exactly after 21 seasons and one high D changes its fate', () => {
  const a = follow(firstOrchard.song)
  assert.deepEqual([a.entry, a.period, a.songs.length], [76, 21, 97])
  assert.deepEqual(listenTo(germinate(a.songs.at(-1)).fruit), a.songs[a.entry])
  assert.equal(new Set(a.songs.map((s) => s.join(','))).size, 97)
  const variant = (step) => {
    const v = firstOrchard.song.slice()
    v[step - 1] ^= 16
    return follow(v)
  }
  const b = variant(3)
  assert.equal(b.period, 18)
  assert.equal(confluence(a, b), undefined)
  assert.deepEqual(confluence(a, variant(6)), [1, 1])
  assert.equal(follow(firstOrchard.song, 12).period, null)
})
test('the ring transmits two generations and losing an inner digit still preserves the child', () => {
  const song = Array.from({ length: 48 }, (_, j) => (j * 29) % 256)
  const { fruit } = germinate(song)
  const image = { width: 1000, height: 1000, data: new Uint8ClampedArray(4000000) }
  const put = ([x, y], color) => {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    image.data.set([...rgb, 255], 4 * (Math.floor(500 + y) * 1000 + Math.floor(500 + x)))
  }
  innerBand(song).forEach((n, i) => put(spoke(i), pigmentsOfTide[n]))
  rimColors(fruit.start, fruit.edges).forEach((n, i) => put(diamond(i), n))
  const found = scanPrint(image)
  assert.deepEqual(found.song, song)
  assert.deepEqual(listenTo(found.score), listenTo(fruit))
  put(spoke(11), '#ffffff')
  const damaged = scanPrint(image)
  assert.equal(damaged.song, undefined)
  assert.deepEqual(damaged.score, found.score)
})
