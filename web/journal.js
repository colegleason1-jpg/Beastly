// Durations are elapsed since submission, not estimates of attention or creative quality.
export function journal() {
  return { previews: 0, suites: 0, failures: 0, edits: 0 }
}
export function record(run, event, now = Date.now()) {
  const data = run.journal
  if (!data) return // Earlier versions did not collect these measurements.
  const elapsed = Math.max(0, now - run.time)
  switch (event) {
    case 'token':
      data.firstToken ??= elapsed
      break
    case 'draft':
      data.draft ??= elapsed
      break
    case 'edit':
      if (data.lastEdit == null || elapsed - data.lastEdit >= 5000) data.edits++
      data.lastEdit = elapsed
      break
    case 'preview':
      data.firstPreview ??= elapsed
      data.previews++
      break
    case 'check':
      data.suites++
      break
    case 'fail':
      data.failures++
      break
    case 'pass':
      data.firstPass ??= elapsed
      break
    case 'accept':
      data.accepted ??= elapsed
      break
    default:
      throw Error('Unknown journal event')
  }
}
export function timeline(data) {
  if (!data) return []
  const milestones = [
    ['First text', data.firstToken],
    ['Draft', data.draft],
    ['First preview', data.firstPreview],
    ['First passing check', data.firstPass],
    ['Accepted', data.accepted],
  ]
  return milestones.filter(([, t]) => t != null).sort((a, b) => a[1] - b[1])
}
export function duration(ms) {
  if (ms < 1000) return '<1s'
  if (ms < 60000) return (ms / 1000).toFixed(1) + 's'
  return Math.floor(ms / 60000) + 'm ' + Math.floor((ms % 60000) / 1000) + 's'
}
