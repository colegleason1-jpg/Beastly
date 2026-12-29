import { evaluate } from '../web/engines/hermes-core.js'

// Seeded stochastic gradient descent with logistic cross-entropy. Only this
// build step needs the oracle, training inputs and full precision parameters.
export function fit(random, rounds, sample) {
  const w = Float64Array.from({ length: 85 }, () => random() * 1.1 - 0.55)
  const h = new Float64Array(12)
  for (let it = 0; it < rounds; it++) {
    const [x, target] = sample(random, it)

    const rate = 0.066 * (1 - (0.84 * it) / rounds)
    const delta = rate * (target - evaluate(x, w, h))
    for (let j = 0; j < 12; j++) {
      const g = delta * w[72 + j] * (1 - h[j] * h[j])
      for (let k = 0; k < 5; k++) w[j * 5 + k] += g * x[k]
      w[60 + j] += g
      w[72 + j] += delta * h[j]
    }
    w[84] += delta
  }
  const scale = Math.max(...w.map(Math.abs)) / 127
  const bytes = Buffer.alloc(89)
  for (let k = 0; k < w.length; k++) bytes.writeInt8(Math.round(w[k] / scale), k)
  bytes.writeFloatLE(scale, 85)
  return { w, encoded: bytes.toString('base64') }
}
