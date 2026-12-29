// Monophonic transcription for short, unaccompanied melodies.
// A frame is a 46 ms window. At 12 kHz even a 70 Hz hum spans three cycles.
export const bellMidi = [50, 57, 62, 69, 74, 71, 66, 59]
export const echoOrder = [0, 1, 7, 2, 6, 3, 5, 4]
export const echoRate = 12000
const examplePitches = [1, 7, 2, 6, 3, 6, 2, 7, 1]
export function exampleSong() {
  const song = Array(48).fill(0)
  const steps = [0, 2, 4, 7, 9, 12, 14, 16, 19]
  steps.forEach((t, j) => (song[t] = 1 << examplePitches[j]))
  return song
}
export function melodyOf(song) {
  const line = []
  song.forEach((chord, t) => {
    const pitch = echoOrder.findLast((i) => chord & (1 << i))
    if (pitch !== undefined) line.push({ t, pitch })
  })
  return line
}

// YIN cumulative mean normalized difference. The first deep valley
// distinguishes one period from its integer multiples.
export function hearPitch(samples, rate, at = 0) {
  const high = Math.ceil(rate / 68),
    low = Math.floor(rate / 900)
  const n = Math.min(samples.length - at - high - 1, Math.ceil(rate * 0.032))
  if (n < rate * 0.02) return
  let mean = 0,
    energy = 0
  for (let i = at; i < at + n; i++) {
    mean += samples[i]
    energy += samples[i] ** 2
  }
  const rms = Math.sqrt(Math.max(0, energy / n - (mean / n) ** 2))
  if (!(rms > 0.002)) return
  const norm = new Float64Array(high + 2)
  let sum = 0
  for (let lag = 1; lag <= high + 1; lag++) {
    let d = 0
    for (let i = at; i < at + n; i++) {
      const delta = samples[i] - samples[i + lag]
      d += delta * delta
    }
    sum += d
    norm[lag] = sum ? (d * lag) / sum : 1
    const k = lag - 1,
      b = norm[k],
      a = norm[k - 1]
    if (k < low || b > 0.16 || a < b || b > norm[lag]) continue
    const div = a - 2 * b + norm[lag]
    const period = k + (div > 0 ? (0.5 * (a - norm[lag])) / div : 0)
    const hz = rate / period
    if (hz >= 68 && hz <= 900) return { note: 69 + 12 * Math.log2(hz / 440), rms, clarity: 1 - b }
  }
}

function middleTone(data) {
  const sorted = [...data].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}
export function humFrames(samples) {
  const frames = []
  for (let at = 0; at + 560 <= samples.length; at += 240) {
    const note = hearPitch(samples, echoRate, at)
    frames.push(note ? note : null)
  }
  return frames
}

export function phrasesFrom(frames) {
  // Ignore quiet room tone, tolerate a 40 ms dropout, and reject short
  // pitch excursions such as glides between two sustained notes.
  const peak = frames.reduce((v, f) => Math.max(v, f?.rms || 0), 0)
  const threshold = Math.max(0.003, peak * 0.064)
  const runs = []
  let active
  for (const [index, f] of frames.entries()) {
    if (!f || f.rms < threshold) continue
    if (
      !active ||
      index - active.end > 3 ||
      Math.abs(f.note - middleTone(active.notes.slice(-7))) > 1.18
    ) {
      active = { start: index, end: index, notes: [] }
      runs.push(active)
    }
    active.notes.push(f.note)
    active.end = index
  }
  return runs
    .filter((r) => r.notes.length >= 5)
    .map(({ start, end, notes }) => ({
      start: start * 0.02,
      length: (end - start + 1) * 0.02,
      note: middleTone(notes),
    }))
}

// Choose one transposition for the entire phrase. Favor nearby bells,
// preserve interval sizes and avoid flattening a change in direction.
export function fitBells(tones) {
  if (!tones.length) return
  let best
  for (let shift = -24; shift <= 28; shift++) {
    let costs = bellMidi.map(() => 0)
    const history = []
    for (const [j, tone] of tones.entries()) {
      const prior = []
      const next = bellMidi.map((target) => {
        const error = (tone.note + shift - target) ** 2
        let low = Infinity,
          choice = 0
        for (const [i, m] of bellMidi.entries()) {
          const move = j ? tone.note - tones[j - 1].note : 0
          const change = j ? target - m : 0
          const penalty = Math.abs(move) > 1.35 && Math.sign(change) !== Math.sign(move) ? 4 : 0
          const cost = costs[i] + error + 0.38 * (change - move) ** 2 + penalty
          if (cost < low) {
            low = cost
            choice = i
          }
        }
        prior.push(choice)
        return low
      })
      history.push(prior)
      costs = next
    }
    const minCost = Math.min(...costs)
    const cost = minCost + 0.028 * Math.abs(shift) * tones.length
    if (best && best.cost <= cost) continue
    let id = costs.indexOf(minCost)
    const ids = []
    for (let j = tones.length - 1; j >= 0; j--) {
      ids[j] = id
      id = history[j][id]
    }
    best = { cost, shift, ids }
  }
  return best
}
export function transcribe(frames) {
  const tones = phrasesFrom(frames)
  const mapping = fitBells(tones)
  if (!mapping) return
  const song = Array(48).fill(0)
  let last = -1,
    skipped = 0
  for (const [j, tone] of tones.entries()) {
    const t = Math.max(last + 1, Math.round(3 * (tone.start - tones[0].start)))
    if (t >= 48) {
      skipped++
      continue
    }
    song[t] = 1 << mapping.ids[j]
    last = t
  }
  return { song, shift: mapping.shift, tones, skipped }
}

// Compare pitches in order, in the singer's own key. No timing grade,
// speaker identity or recording is needed. Extra notes count explicitly.
export function answerTo(song, tones) {
  const expected = melodyOf(song).map((x) => bellMidi[x.pitch])
  const count = Math.min(expected.length, tones.length)
  if (!count) return
  const shift = middleTone(tones.slice(0, count).map((f, i) => f.note - expected[i]))
  const offsets = tones.slice(0, count).map((f, i) => f.note - shift - expected[i])
  return {
    shift,
    matched: offsets.filter((x) => Math.abs(x) <= 1).length,
    offsets,
    total: expected.length,
    heard: tones.length,
  }
}

// A small deterministic singing instrument. Each note has breath, a
// softly evolving vowel, a pitch scoop, vibrato and a short space to breathe.
export function vocalise(song, rate = 24000, transpose = 0) {
  const melody = melodyOf(song)
  const duration = melody.length ? Math.min(16, melody.at(-1).t / 3 + 0.91) : 0.5
  const wave = new Float32Array(Math.ceil(duration * rate))
  let random = 4589
  for (const [j, { t, pitch }] of melody.entries()) {
    const start = Math.round((t / 3) * rate)
    const length = Math.min(0.75, (melody[j + 1]?.t - t || 3) / 3 - 0.085)
    const freq = 440 * 2 ** ((bellMidi[pitch] + transpose - 69) / 12)
    let phase = 0
    for (let i = 0; i < length * rate && i + start < wave.length; i++) {
      const u = i / rate
      const env = Math.min(1, u / 0.043, (length - u) / 0.088) ** 1.55
      const breath = 0.74 + 0.12 * Math.sin(8 * u + j) + 0.09 * Math.sin(4 * u)
      const bend = 1 - 0.041 * Math.exp(-u * 36) + 0.009 * Math.sin(32 * u + j) * (1 - Math.exp(-u * 12))
      phase += (2 * Math.PI * freq * bend) / rate
      random = (random * 16807) % 2147483647
      const air = (random / 2147483647 - 0.5) * (0.024 + 0.04 * Math.exp(-u * 15))
      wave[i + start] =
        env *
        breath *
        (0.61 * Math.sin(phase) +
          (0.24 + 0.065 * Math.sin(u * 14)) * Math.sin(2 * phase + 0.4) +
          0.1 * Math.sin(3 * phase) +
          0.034 * Math.sin(5 * phase) +
          air)
    }
  }
  return wave
}
export function voiceWave(song) {
  const samples = vocalise(song),
    file = new DataView(new ArrayBuffer(44 + 2 * samples.length))
  const word = (i, v) => file.setUint16(i, v, true)
  const dword = (i, v) => file.setUint32(i, v, true)
  const text = (i, s) => {
    for (const ch of s) file.setUint8(i++, ch.charCodeAt(0))
  }
  text(0, 'RIFF')
  dword(4, file.byteLength - 8)
  text(8, 'WAVEfmt ')
  dword(16, 16)
  word(20, 1)
  word(22, 1)
  dword(24, 24000)
  dword(28, 48000)
  word(32, 2)
  word(34, 16)
  text(36, 'data')
  dword(40, file.byteLength - 44)
  samples.forEach((x, i) =>
    file.setInt16(44 + 2 * i, Math.round(31500 * Math.max(-1, Math.min(1, x))), true),
  )
  return new Uint8Array(file.buffer)
}
