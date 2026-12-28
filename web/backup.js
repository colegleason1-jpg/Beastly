import { journal } from './journal.js'

const format = 'athanor/1'
export function backup(runs, saved) {
  return JSON.stringify({ format, runs, saved })
}
function check(value) {
  if (!value) throw Error('This is not a valid Athanor archive.')
}
function str(s, max = Infinity) {
  check(typeof s === 'string' && s.length <= max)
  return s
}
function num(n) {
  check(Number.isFinite(n) && n >= 0)
  return n
}
function readJournal(data) {
  if (!data) return
  const copy = journal()
  for (const key of [
    ...Object.keys(copy),
    'firstToken',
    'draft',
    'firstPreview',
    'firstPass',
    'accepted',
    'lastEdit',
  ]) {
    if (data[key] != null) copy[key] = num(data[key])
  }
  return copy
}

// Preserve each fork's baseline and tree. Assign fresh IDs so the original
// workspace can be imported alongside versions edited since the export.
export function readBackup(source, uid) {
  let file
  try {
    file = JSON.parse(source)
  } catch {
    check(false)
  }
  check(file?.format === format && Array.isArray(file.runs) && Array.isArray(file.saved))
  const ids = new Map()
  const parents = new Map()
  for (const run of file.runs) {
    check(run?.id && !ids.has(str(run.id, 128)))
    ids.set(run.id, uid())
    parents.set(run.id, run.parent)
  }
  const seen = new Set()
  for (const id of ids.keys()) {
    const path = new Set()
    for (let p = id; p != null && !seen.has(p); p = parents.get(p)) {
      check(ids.has(p) && !path.has(p))
      path.add(p)
    }
    for (const p of path) seen.add(p)
  }
  const runs = file.runs.map((r) => {
    check(
      ['build', 'plan'].includes(r.mode) &&
        ['Draft', 'Interrupted', 'Accepted', 'Running'].includes(r.state),
    )
    const interrupted = r.state === 'Running'
    return {
      id: ids.get(r.id),
      parent: ids.get(r.parent),
      mode: r.mode,
      time: num(r.time),
      title: str(r.title, 256),
      prompt: str(r.prompt),
      code: str(r.code),
      baseline: r.baseline == null ? undefined : str(r.baseline),
      engine: str(r.engine, 100),
      state: interrupted ? 'Interrupted' : r.state,
      warning: interrupted ? 'Snapshot taken during generation.' : str(r.warning ?? ''),
      seconds: r.seconds == null ? null : num(r.seconds),
      journal: readJournal(r.journal),
      checks: str(r.checks ?? ''),
      // A result from a file has not been observed by this browser.
      check: null,
      imported: true,
    }
  })
  const saved = file.saved.map((s) => ({ title: str(s?.title, 64), prompt: str(s.prompt, 6000) }))
  return { runs, saved }
}

export function storeImport(storage, runs, saved) {
  const before = storage.getItem('athanor:saved')
  storage.setItem('athanor:saved', JSON.stringify(saved))
  try {
    storage.setItem('athanor:runs', JSON.stringify(runs))
  } catch (error) {
    if (before == null) storage.removeItem('athanor:saved')
    else storage.setItem('athanor:saved', before)
    throw error
  }
}
