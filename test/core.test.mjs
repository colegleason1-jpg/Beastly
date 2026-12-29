import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { unpack, clean } from '../web/engines/stream.js'
import { parseChecks, frameSource, fixtures } from '../web/engines/checks.js'
import { forward, features } from '../web/engines/rank.js'
import { spells } from '../web/spells.js'
import weights from '../web/engines/weights.js'

test('NDJSON stream reassembles fragmented lines and UTF-8 code points', async () => {
  const bytes = new TextEncoder().encode('{"text":"α🌱"}\n{"text":"β"}\n{"done":true}')
  const stream = new ReadableStream({
    start(c) {
      bytes.forEach((v) => c.enqueue(new Uint8Array([v])))
      c.close()
    },
  })
  assert.deepEqual(await Array.fromAsync(unpack(stream)), [
    { text: 'α🌱' },
    { text: 'β' },
    { done: true },
  ])
})
test('code fences are removed without removing literal backticks inside HTML', () => {
  assert.equal(clean('```HTML\n<p>```</p>\n```'), '<p>```</p>')
})
test('checks require an assertion, a supported operation and the right operands', () => {
  for (const invalid of [
    '',
    'click button',
    'run foo',
    'expect h1',
    'input input',
    'click button | 1\nexpect h1 | Title',
  ]) {
    assert.throws(() => parseChecks(invalid))
  }
  assert.deepEqual(parseChecks(' equals #total | 2 '), [['equals', '#total', '2']])
})
test('test text stays within the probe, with restrictive preview defaults', () => {
  const html = frameSource('<p>test</p>', parseChecks('expect p | </script><script>'))
  assert.equal(html.match(/<script>/g).length, 1)
  assert.match(html, /default-src 'none'/)
})
test('every shipped starter includes source and a behavioral contract', async () => {
  for (const s of spells.filter((s) => s.id)) {
    assert.match(
      await readFile(new URL('../web/spells/' + s.id + '.html', import.meta.url), 'utf8'),
      /<!doctype html>/i,
    )
    assert.ok(parseChecks(fixtures[s.id]).length >= 2)
  }
})
test('tiny matcher consumes 16 features, with 289 finite parameters', () => {
  assert.equal(weights.length, 289)
  assert.ok(weights.every(Number.isFinite))
  assert.equal(features('planet', spells[0]).length, 16)
})
test('retrieval regression examples and abstention below suggestion threshold', () => {
  for (const [q, expected] of [
    ['launch satellites', 'Orbital sandbox'],
    ['plan my battery bank', 'Solar planner'],
    ['grow a tree', 'Fractal garden'],
    ['track my missed calls', 'Follow-up queue'],
    ['a patent claim extractor', 'Claim map'],
    ['pink noise instrument', 'Aurelia'],
    ['compose a loop of musical flowers', 'Vesper'],
    ['teach koi a melody', 'Nereid'],
    ['grow an orchard from a song', 'Orpheus'],
    ['coffee', undefined],
  ]) {
    const hits = spells
      .map((s) => [s.title, forward(features(q, s), weights).score])
      .filter(([, score]) => score > 0.36)
      .sort((a, b) => b[1] - a[1])
    assert.equal(hits[0]?.[0], expected)
  }
})

import { journal, record, timeline, duration } from '../web/engines/journal.js'
test('the journal separates waiting, editing bursts, failures and acceptance', () => {
  const run = { time: 100, journal: journal() }
  for (const [event, t] of [
    ['token', 200],
    ['token', 300],
    ['draft', 70100],
    ['edit', 71100],
    ['edit', 71500],
    ['edit', 77000],
    ['check', 78000],
    ['fail', 78100],
    ['preview', 81000],
    ['check', 83000],
    ['pass', 84000],
    ['accept', 90000],
    ['preview', 110000],
  ]) {
    record(run, event, t)
  }
  assert.deepEqual(timeline(run.journal), [
    ['First text', 100],
    ['Draft', 70000],
    ['First preview', 80900],
    ['First passing check', 83900],
    ['Accepted', 89900],
  ])
  assert.equal(run.journal.edits, 2)
  assert.equal(run.journal.suites, 2)
  assert.equal(run.journal.failures, 1)
  assert.equal(duration(run.journal.draft), '1m 10s')
})
