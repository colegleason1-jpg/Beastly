import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { scoredCopy } from '../web/engines/score.js'
import { capturePath, withMotion } from '../web/engines/motion.js'

const html = readFileSync(new URL('../web/spells/vesper.html', import.meta.url), 'utf8')
const parse = (source) => JSON.parse(source.match(/id="vesper-score">([^<]+)<\/script>/)[1])
const kernel = html.slice(html.indexOf('function sequencer()'), html.indexOf('let machine'))
const make = () => runInNewContext(kernel + '\nsequencer()')

test('Vesper preserves delay and merges coincident arrivals at a fork', () => {
  const q = make()
  q.fire(0)
  const edges = [
    [0, 1, 1],
    [0, 2, 2],
    [1, 3, 2],
    [2, 3, 1],
    [3, 0, 1],
  ]
  const result = Array.from({ length: 5 }, () => Array.from(q.step(edges)))
  assert.deepEqual(result, [[0], [1], [2], [3], [0]])
})
test('the opening nine threads resolve to a 23-tick phrase', () => {
  const q = make()
  const { edges, start } = parse(html)
  assert.equal(edges.length, 9)
  q.fire(start)
  const phrase = () => Array.from({ length: 23 }, () => Array.from(q.step(edges)))
  const first = phrase()
  assert.deepEqual(first.flat(), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(phrase(), first)
})
test('a fully connected garden stays bounded for 10,000 ticks', () => {
  const q = make()
  const edges = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8), 1 + (i % 12), []])
  let largest = 0
  const limit = edges.reduce((n, e) => n + e[2], 0)
  for (let i = 0; i < 10000; i++) {
    q.fire(i % 8)
    const hits = q.step(edges)
    assert.equal(hits.length, new Set(hits).size)
    largest = Math.max(largest, q.flying.length)
  }
  assert.equal(largest, limit)
})
test('only a bounded numeric score survives a round trip into HTML', () => {
  const data = { start: 2, edges: [[2, 1, 3, [[0.4, 0.5]]]] }
  const fresh = scoredCopy(html, { ...data, extra: 'unused' })
  assert.deepEqual(parse(fresh), data)
  assert.ok(fresh.endsWith(html.slice(html.indexOf('</script>', html.indexOf('id="vesper-score"')))))
  assert.equal(scoredCopy('ordinary text', data), undefined)
  for (const edge of [
    [8, 0, 1, []],
    [0, 1, 0.5, []],
    [0, 1, 13, []],
    [0, 1, 2, [[NaN, 0]]],
    [0, 1, 2, Array(49).fill([0, 0])],
    [0, 1, 2, [['bad', 0]]],
  ]) {
    assert.equal(scoredCopy(html, { start: 0, edges: [edge] }), undefined)
  }
  assert.equal(scoredCopy(html, { start: 0, edges: [...data.edges, ...data.edges] }), undefined)
})
test('the hand-drawn fork stores both numeric element paths and timing', () => {
  const path = capturePath([
    [0.2, 0.3, 0],
    [0.2, 0.5, 800],
    [0.4, 0.6, 1000],
  ])
  assert.deepEqual(path.frames, [
    [0, 0, 0],
    [0, 0.2, 0.8],
    [0.2, 0.3, 1],
  ])
  const html = withMotion('<body><button>Go</button><i></i></body>', {
    path: [1],
    trigger: [0],
    ...path,
  })
  assert.match(html, /"trigger":\[0\]/)
  assert.ok(html.endsWith('</body>'))
})

import { phrase, midi } from '../web/engines/midi.js'

test('the MIDI phrase compiler and live player agree on every step', () => {
  for (const graph of [
    parse(html),
    {
      start: 1,
      edges: [
        [1, 2, 12],
        [2, 7, 6],
        [7, 2, 6],
        [7, 1, 2],
      ],
    },
    {
      start: 4,
      edges: [
        [4, 6, 7],
        [4, 2, 7],
        [2, 1, 1],
        [6, 1, 1],
      ],
    },
    {
      start: 0,
      edges: [
        [0, 1, 1],
        [1, 1, 11],
        [1, 2, 2],
        [2, 2, 12],
        [0, 3, 1],
        [3, 3, 7],
      ],
    },
  ]) {
    const q = make()
    q.fire(graph.start)
    const { chords, loop, limited } = phrase(graph)
    for (let tick = 0; tick < 250; tick++) {
      if (limited && tick >= 4096) break
      const step =
        loop !== undefined && tick >= loop ? loop + ((tick - loop) % (chords.length - loop)) : tick
      assert.equal(
        q.step(graph.edges).reduce((bits, n) => bits | (1 << n), 0),
        chords[step] ?? 0,
      )
    }
  }
})
test('the opening file carries a single 23-step loop with eight notes at 90 BPM', () => {
  const music = phrase(parse(html))
  assert.equal(music.chords.length, 23)
  assert.equal(music.loop, 0)
  const data = Buffer.from(midi(music))
  assert.equal(data.readUInt32BE(18), data.length - 22)
  assert.equal(data.readUInt16BE(12), 96)
  assert.equal(data.subarray(14, 18).toString(), 'MTrk')
  let tick = 0,
    i = 22
  const notes = []
  while (i < data.length) {
    let delta = 0,
      b
    do {
      b = data[i++]
      delta = delta * 128 + (b & 127)
    } while (b & 128)
    tick += delta
    const status = data[i++]
    if (status === 255) {
      const kind = data[i++],
        len = data[i++]
      if (kind === 81) assert.equal(data.readUIntBE(i, len), 666667)
      i += len
    } else if (status === 192) i++
    else {
      if (status === 144) notes.push([tick, data[i]])
      i += 2
    }
  }
  assert.deepEqual(notes, [
    [0, 50],
    [144, 57],
    [240, 62],
    [336, 69],
    [432, 74],
    [528, 71],
    [672, 66],
    [912, 59],
  ])
  assert.equal(tick, 23 * 48)
  assert.equal(i, data.length)
})

test('All Is separates into 7, 11 and 13 step cycles with a first reunion after 1,001 steps', () => {
  const data = JSON.parse(html.match(/id="all-is-score">([^<]+)<\/script>/)[1])
  const music = phrase(data)
  assert.equal(music.chords.length - music.loop, 1001)
  const q = make(),
    reunions = []
  q.fire(data.start)
  let voices = 0
  for (let i = 0; i <= 1004; i++) {
    const hits = q.step(data.edges)
    voices += hits.length
    const mask = hits.reduce((m, n) => m | (1 << n), 0)
    const index = i >= music.chords.length ? i - 1001 : i
    assert.equal(music.chords[index], mask)
    if ((mask & 42) === 42) reunions.push(i)
  }
  assert.equal(voices, 703)
  assert.deepEqual(reunions, [3, 1004])
})
