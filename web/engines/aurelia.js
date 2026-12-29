const { sin, cos, PI, exp, pow, sqrt, min, max } = Math,
  TAU = 2 * PI
export function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
// Synthesize the same random phases at each spectral slope, normalized to unit RMS.
export function spectrum(alpha, low, high) {
  const rand = random(2718)
  const re = new Float32Array(high + 1),
    im = new Float32Array(high + 1)
  let total = 0
  for (let k = low; k <= high; k++) {
    const a = k ** (-alpha / 2),
      p = TAU * rand()
    re[k] = a * cos(p)
    im[k] = a * sin(p)
    total += (a * a) / 2
  }
  for (let k = low; k <= high; k++) {
    re[k] /= sqrt(total)
    im[k] /= sqrt(total)
  }
  return { re, im }
}
export function table(alpha) {
  const { re, im } = spectrum(alpha, 1, 128)
  const samples = new Float32Array(2048)
  for (let i = 0; i < samples.length; i++) {
    for (let k = 1; k <= 128; k++) {
      const p = (TAU * k * i) / samples.length
      samples[i] += re[k] * cos(p) + im[k] * sin(p)
    }
  }
  return samples
}
export function chain(mode = 1) {
  const signals = [0, 1, 2].map(table)
  function drive(time, band) {
    const i = (time * 64 + band * 377) % 2048,
      j = Math.floor(i),
      s = signals[mode]
    return s[j] + (i - j) * (s[(j + 1) % 2048] - s[j])
  }
  // A closed chain with slowly plastic rest positions. Only excess motion is damped.
  const N = 144,
    angles = Array.from({ length: N }, (_, i) => (i * TAU) / N)
  const vector = () => new Float64Array(N)
  const x = vector(),
    v = vector(),
    memory = vector(),
    forcing = vector()
  let energy = 0,
    clock = 0,
    impulses = 0
  function step(h) {
    const a = drive(clock, 0),
      b = drive(clock, 1),
      d = drive(clock, 2)
    const drag = 0.98 + min(3.3, energy * 1.85)
    let sum = 0
    for (let i = 0; i < N; i++) {
      const p = angles[i]
      const neighbor = x[(i + N - 1) % N] + x[(i + 1) % N] - 2 * x[i]
      forcing[i] =
        1.3 * (a * cos(3 * p) + b * sin(5 * p) + d * cos(7 * p)) +
        310 * neighbor -
        34 * (x[i] - memory[i]) -
        drag * v[i]
    }
    for (let i = 0; i < N; i++) {
      v[i] += h * forcing[i]
      x[i] += h * v[i]
      sum += v[i] ** 2 + 34 * (x[i] - memory[i]) ** 2
    }
    energy = sum / N
    clock += h
  }
  function pluck(angle, strength = 1) {
    impulses++
    for (let i = 0; i < N; i++) {
      const p = angles[i] - angle,
        near = exp(4 * (cos(p) - 1))
      const wave = cos(5 * p) + 0.5 * sin(9 * p + clock)
      v[i] = max(-7, min(7, v[i] + strength * (4.8 * near + 1.9 * wave)))
      memory[i] = max(
        -0.18,
        min(0.18, memory[i] * (1 - 0.09 * strength) + strength * (0.08 * near + 0.033 * wave)),
      )
    }
  }
  function reset() {
    for (const arr of [x, v, memory]) arr.fill(0)
    clock = energy = impulses = 0
  }
  return {
    signals,
    N,
    angles,
    x,
    v,
    memory,
    step,
    pluck,
    reset,
    get energy() {
      return energy
    },
    get clock() {
      return clock
    },
    get impulses() {
      return impulses
    },
    get mode() {
      return mode
    },
    set mode(next) {
      if (!signals[next]) throw RangeError('Expected mode 0, 1 or 2')
      mode = next
    },
  }
}
