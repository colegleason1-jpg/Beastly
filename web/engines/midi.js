// Compile a saved Vesper graph into one playable phrase. Each of the twelve
// slots holds a bit for every flower due to ring on that future tick.
export function phrase({ start, edges }) {
  const queue = Array(12).fill(0)
  const seen = new Map(),
    chords = []
  queue[0] = 1 << start
  for (let tick = 0; tick < 4096; tick++) {
    if (!queue.some(Boolean)) return { chords }
    const key = queue.join(',')
    if (seen.has(key)) return { chords, loop: seen.get(key) }
    seen.set(key, tick)
    const hits = queue.shift()
    chords.push(hits)
    queue.push(0)
    for (const [from, to, delay] of edges) {
      if (hits & (1 << from)) queue[delay - 1] |= 1 << to
    }
  }
  return { chords, limited: true }
}

// Standard MIDI file type 0. A third of a second is an eighth note at 90 BPM.
export function midi({ chords, loop }) {
  const notes = [50, 57, 62, 69, 74, 71, 66, 59]
  const ascii = (s) => Array.from(s, (c) => c.charCodeAt(0))
  const track = []
  let previous = 0
  function emit(time, ...bytes) {
    let gap = time - previous
    const delta = [gap & 127]
    while ((gap >>= 7)) delta.unshift((gap & 127) | 128)
    previous = time
    track.push(...delta, ...bytes)
  }
  function label(time, kind, text) {
    emit(time, 255, kind, text.length, ...ascii(text))
  }
  label(0, 3, 'Vesper')
  emit(0, 255, 81, 3, 10, 44, 43)
  emit(0, 192, 8) // Celesta
  chords.forEach((hits, i) => {
    const time = i * 48
    if (loop === i) label(time, 6, 'Loop start')
    const keys = notes.filter((_, n) => hits & (1 << n))
    const velocity = Math.round(92 / Math.sqrt(keys.length || 1))
    for (const key of keys) emit(time, 144, key, velocity)
    for (const key of keys) emit(time + 40, 128, key, 0)
  })
  const end = chords.length * 48
  if (loop !== undefined) label(end, 6, 'Loop end')
  emit(end, 255, 47, 0)
  const length = track.length
  return Uint8Array.from([
    ...ascii('MThd'),
    0,
    0,
    0,
    6,
    0,
    0,
    0,
    1,
    0,
    96,
    ...ascii('MTrk'),
    length >>> 24,
    length >>> 16,
    length >>> 8,
    length,
    ...track,
  ])
}
