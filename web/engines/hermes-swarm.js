import { meanField, advancePhase } from './monsoon.js'
import { evaluate, unpackModel } from './hermes-core.js'
import { steering } from './hermes-steering.js'

// Normalized observations in a coordinate frame rotating with the fireflies.
// No pilot can see the future speeds or phases of an individual insect.
export function observe(flies, target) {
  const { a, b, synchrony: r } = meanField(flies)
  const direction = Math.atan2(b, a)
  let drift = 0,
    response = 0,
    spread = 0
  for (const [, , phase, speed] of flies) {
    const sin = Math.sin(phase - direction)
    drift -= sin * (speed - 0.5)
    response += sin * sin
    spread += Math.cos(phase - direction) * (speed - 0.5) ** 2
  }
  const n = flies.length || 1
  return [target - r, r, (drift * 5) / n, (response * 2) / n, (spread * 8) / n]
}

let weights
export function steer(flies, target) {
  if (!Number.isFinite(target) || target < 0 || target > 1)
    throw RangeError('Expected synchrony from 0 to 1')
  return 10 * evaluate(observe(flies, target), (weights ??= unpackModel(steering))) - 4
}

export function advance(flies, coupling, ticks = 5) {
  for (let t = 0; t < ticks; t++) {
    const field = meanField(flies)
    for (const f of flies) f[2] = advancePhase(f[2], f[3], field, 0.05, coupling)
  }
  return meanField(flies).synchrony
}
export function swarm(seed = 729, n = 64) {
  let state = (seed >>> 0) % 2147483647 || 1
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  return Array.from({ length: n }, () => [random(), random(), random() * 2 * Math.PI, random()])
}
