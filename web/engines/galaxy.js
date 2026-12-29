// Independent Cronus worlds. The survey reads their state and never consumes a world draw.
import { universe, advance, survey } from './cronus.js'
import { freeze, thaw } from './cronus-archive.js'
export const planets = 12
export const lastGalaxy = Math.floor(4294967295 / planets)
export function cluster(number = 1) {
  if (!Number.isInteger(number) || number < 1 || number > lastGalaxy) throw RangeError('Unknown galaxy')
  return {
    number,
    worlds: Array.from({ length: planets }, (_, i) => {
      // Stride 1009 is coprime to 2^32 - 1. Each address has a different nonzero seed.
      const seed = 1 + ((416 + ((number - 1) * planets + i) * 1009) % 4294967295)
      return { sky: universe(seed), peak: 0, depth: 0, step: 20, trend: [], gaps: [], firstChoice: null }
    }),
  }
}
export function tickPlanet(p) {
  const w = advance(p.sky)
  p.peak = Math.max(p.peak, w.life.length)
  for (const a of w.life) p.depth = Math.max(p.depth, a.depth)
  if (w.time % p.step === 0) {
    const s = survey(w)
    p.trend.push([s.bodies, s.joined])
    if (p.trend.length >= 600) {
      p.trend = p.trend.filter((_, index) => index % 2)
      p.step *= 2
    }
  }
  if (w.quiet === w.time) {
    p.gaps.push([w.time, null])
    if (p.gaps.length > 64) p.gaps.shift()
  } else if (p.gaps.length && p.gaps.at(-1)[1] === null && w.quiet === null) {
    p.gaps.at(-1)[1] = w.time
  }
  if (w.first.across && !p.firstChoice)
    p.firstChoice = w.first.across.decision.d === w.first.across.decision.answer ? 'matched' : 'missed'
  return p
}
export function step(galaxy) {
  for (const world of galaxy.worlds) tickPlanet(world)
  return galaxy
}
export function pack(g) {
  return JSON.stringify({
    galaxy: 1,
    number: g.number,
    worlds: g.worlds.map(({ sky, ...measurements }) => ({
      ...measurements,
      sky: JSON.parse(freeze(sky)),
    })),
  })
}
export function unpack(data) {
  const obj = JSON.parse(data)
  const g = cluster(obj.number)
  if (obj.galaxy !== 1 || !Array.isArray(obj.worlds) || obj.worlds.length !== planets)
    throw Error('Unknown survey')
  const natural = (x) => Number.isSafeInteger(x) && x >= 0
  for (const [i, p] of obj.worlds.entries()) {
    const sky = thaw(JSON.stringify(p.sky))
    if (
      sky.seed !== g.worlds[i].sky.seed ||
      (sky.first.across && !sky.first.across.decision) ||
      (i && sky.time !== g.worlds[0].sky.time) ||
      !natural(p.peak) ||
      !natural(p.depth) ||
      !natural(p.step) ||
      p.step < 20 ||
      !Array.isArray(p.trend) ||
      p.trend.length !== Math.floor(sky.time / p.step) ||
      p.trend.length >= 600 ||
      !p.trend.every((pair) => Array.isArray(pair) && pair.length === 2 && pair.every(natural)) ||
      !Array.isArray(p.gaps) ||
      p.gaps.length > 64 ||
      !p.gaps.every(
        (pair) =>
          Array.isArray(pair) &&
          pair.length === 2 &&
          natural(pair[0]) &&
          pair[0] <= sky.time &&
          (pair[1] === null || (natural(pair[1]) && pair[1] >= pair[0] && pair[1] <= sky.time)),
      )
    )
      throw Error('Inconsistent survey')
    g.worlds[i] = { ...p, sky }
  }
  return g
}
