// 5 inputs, 12 tanh units and one logistic output. Hidden weights, biases,
// output weights and final bias live in one 85-element array.
export function evaluate(x, w, h = new Float64Array(12)) {
  let sum = w[84]
  for (let j = 0; j < 12; j++) {
    let a = w[60 + j]
    for (let k = 0; k < 5; k++) a += x[k] * w[5 * j + k]
    h[j] = Math.tanh(a)
    sum += h[j] * w[72 + j]
  }
  return 1 / (1 + Math.exp(-sum))
}
export function unpackModel(encoded) {
  const raw = atob(encoded)
  if (raw.length !== 89) throw Error('Expected 85 parameters and a scale')
  const scale = new DataView(Uint8Array.from(raw.slice(85), (c) => c.charCodeAt(0)).buffer).getFloat32(
    0,
    true,
  )
  if (!Number.isFinite(scale) || scale <= 0) throw Error('Invalid scale')
  return Float32Array.from(raw.slice(0, 85), (c) => ((c.charCodeAt(0) << 24) >> 24) * scale)
}
