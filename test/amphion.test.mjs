import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { amphion, opening } from '../scripts/amphion.mjs'
import { bells, glassOf, readRose, cityCopy, cityProgram } from '../web/engines/amphion.js'
import { phrase, midi } from '../web/engines/midi.js'
import { founder, grow, bloomScore } from '../web/engines/physis.js'
const full = { start: 7, edges: Array.from({ length: 64 }, (_, i) => [i >> 3, i % 8, 1 + (i % 12), []]) }
const empty = { start: 5, edges: [] }
const sample = bloomScore(grow(founder))
const examples = [opening, sample, full, empty, { start: 3, edges: [[3, 3, 1, []]] }]
test('Amphion template is current and a score fork accepts only numeric data', () => {
  assert.equal(amphion, readFileSync('web/spells/amphion.html', 'utf8'))
  assert.ok(cityCopy(amphion, { ...full, other: 'malformed' }).includes(JSON.stringify(full)))
  for (const score of [
    null,
    { start: 9, edges: [] },
    { start: 0, edges: [[0, 1, 13, []]] },
    { start: 0, edges: [[0, 1, 1, [['<code>', 0.2]]]] },
  ]) {
    assert.equal(cityCopy(amphion, score), undefined)
    assert.equal(cityProgram(score), undefined)
  }
})
test('a crossing takes one tick per arch, including simultaneous arrivals', () => {
  const clock = bells(0, [
    [0, 1, 1],
    [0, 2, 2],
    [1, 2, 1],
    [2, 3, 1],
  ])
  assert.deepEqual(Array.from({ length: 5 }, clock.step), [1, 2, 4, 8, 0])
})
test('the executable maintains the Vesper/MIDI contract across repeated periods and rests', () => {
  for (const score of examples) {
    const play = bells(score.start, score.edges),
      { chords, loop } = phrase(score)
    for (let i = 0; i < 10000; i++) {
      const expected =
        i < chords.length
          ? chords[i]
          : loop === undefined
            ? 0
            : chords[loop + ((i - loop) % (chords.length - loop))]
      assert.equal(play.step(), expected)
    }
  }
})
test('144 visible rim diamonds alone recover all lengths, silent rooms and self loops', () => {
  for (const score of examples) {
    const svg = glassOf(score)
    assert.doesNotMatch(svg, /<script|foreignObject|metadata/i)
    const diamonds = svg.match(/<path d="M0 -10L9 [^>]+>/g)
    assert.equal(diamonds.length, 144)
    const again = readRose(diamonds.join(''))
    assert.deepEqual(midi(phrase(again)), midi(phrase(score)))
    assert.equal(glassOf(again), svg)
    assert.equal(readRose(svg.replace('#ffffed', '#96568a')), undefined)
    assert.equal(readRose(diamonds.slice(1).join('')), undefined)
    diamonds[1] = diamonds[1].replace(/fill="[^"]+"/, 'fill="#eeeeee"')
    assert.equal(readRose(diamonds.join('')), undefined)
  }
})
test('module runs outside Athanor and one extra bay changes the glass', () => {
  const song = structuredClone(opening)
  const source = cityProgram(song)
  const result = spawnSync(process.execPath, ['--input-type=module'], {
    input: source.replace('if (import.meta.main)', ''),
    encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stdout, glassOf(song))
  song.edges[0][2]++
  assert.notEqual(result.stdout, glassOf(song))
})
