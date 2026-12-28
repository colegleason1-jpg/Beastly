import { grow, bloomScore } from './physis.js'
import { bells } from './amphion.js'

// A season is the first 16 seconds heard from the starting bell.
// Only sounding pitches and their timing enter the new tree.
export const seasonLength = 48
const heights = [-12, -5, 0, 7, 12, 9, 4, -3]
export function listenTo(score) {
  const clock = bells(score.start, score.edges)
  return Array.from({ length: seasonLength }, () => clock.step())
}

// Each attack pushes the tip of a flexible shoot. The two registers
// bend it in opposite directions. Rests let the shoot spring back.
// Two ticks leave one permanent section of wood in the Physis stroke.
export function germinate(song) {
  const mark = [[0, 500]],
    voices = Array(8).fill(0)
  let left = 0,
    right = 0,
    dx = 0,
    x = 0,
    attacks = 0
  for (let t = 0; t < seasonLength; t++) {
    let force = 0,
      n = 0
    for (let i = 0; i < 8; i++)
      if (song[t] & (1 << i)) {
        const pull = heights[i]
        if (pull > 0) right += pull
        else left -= pull
        force += pull
        n++
        voices[i]++
      }
    attacks += n
    dx = 0.68 * dx - 0.17 * x + (force * 10) / Math.max(1, Math.sqrt(n))
    x += dx
    if (t % 2)
      mark.push([
        Math.round(450 * Math.tanh(x / 450)),
        Math.round(500 - (1000 * (t + 1)) / seasonLength),
      ])
  }
  const bias = Math.round((8200 * (right - left)) / (right + left + 16)) / 10000
  const tree = grow({ mark, age: 0, bias })
  return { tree, song, voices, attacks, fruit: bloomScore(tree) }
}

export function orchard(score) {
  return germinate(listenTo(score))
}

export function lineage(data) {
  const song = data?.song
  const season = data?.season
  if (
    !Array.isArray(song) ||
    song.length !== seasonLength ||
    !Number.isSafeInteger(season) ||
    season < 1 ||
    season > 1e12
  )
    return
  const copy = []
  for (const mask of song) {
    if (!Number.isInteger(mask) || mask < 0 || mask > 255) return
    copy.push(mask)
  }
  return { season, song: copy }
}
export function groveCopy(source, data) {
  const state = lineage(data)
  const tag = '<script type="application/json" id="orpheus-seed">'
  const a = source.indexOf(tag)
  if (!state || a < 0) return
  const b = source.indexOf('</script>', a + tag.length)
  if (b < 0) return
  return source.slice(0, a + tag.length) + JSON.stringify(state) + source.slice(b)
}

// Keep only the heard chord masks. No geometry, age or clock state is
// inherited, so equality of two windows implies equality of every future.
export function* generations(song, limit = 512) {
  const seen = new Map(),
    songs = []
  for (let i = 0; i <= limit; i++) {
    const id = String.fromCharCode(...song)
    if (seen.has(id)) {
      const entry = seen.get(id)
      return { songs, entry, period: i - entry }
    }
    if (i === limit) break
    seen.set(id, i)
    songs.push(song)
    yield i
    song = listenTo(germinate(song).fruit)
  }
  return { songs, entry: null, period: null }
}

export function confluence(a, b) {
  const names = new Map(a.songs.map((s, i) => [String.fromCharCode(...s), i]))
  for (const [j, s] of b.songs.entries()) {
    const i = names.get(String.fromCharCode(...s))
    if (i !== undefined) return [i, j]
  }
}
