import test from 'node:test'
import assert from 'node:assert/strict'
import { backup, readBackup, storeImport } from '../web/engines/backup.js'

const run = {
  mode: 'build',
  id: 'original',
  time: 10,
  state: 'Accepted',
  title: 'A',
  prompt: 'idea',
  code: '<html></html>',
  checks: 'equals p | Test',
  check: 'Passed · 1',
  engine: 'Manual',
}
const fork = {
  ...run,
  id: 'child',
  parent: 'original',
  state: 'Running',
  baseline: run.code,
  code: 'partial',
}
const saved = [{ title: 'B', prompt: 'a thing' }]
test('Moving preserves fork history and partial work without carrying a passing verdict', () => {
  let n = 0
  const restored = readBackup(backup([fork, run], saved), () => String(++n))
  assert.deepEqual(restored.saved, saved)
  const [copy, parent] = restored.runs
  assert.equal(parent.state, 'Accepted')
  assert.equal(parent.check, null)
  assert.equal(parent.checks, run.checks)
  assert.notEqual(parent.id, run.id)
  assert.equal(copy.parent, parent.id)
  assert.equal(copy.baseline, run.code)
  assert.equal(copy.state, 'Interrupted')
  assert.equal(copy.code, 'partial')
})
test('Invalid graphs and damaged archives are rejected before saving', () => {
  for (const runs of [
    [run, run],
    [fork],
    [{ ...run, parent: run.id }],
    [{ ...run, journal: { edits: '2' } }],
  ]) {
    assert.throws(() => readBackup(backup(runs, []), () => 'a'))
  }
  assert.throws(() => readBackup('{}', () => 'a'))
})
test('A full store rolls back the change to saved prompts', () => {
  let value = 'before'
  const storage = {
    getItem: () => value,
    setItem(key, next) {
      if (key === 'athanor:runs') throw Error('Quota exceeded')
      value = next
    },
  }
  assert.throws(() => storeImport(storage, [fork, run], saved))
  assert.equal(value, 'before')
})
