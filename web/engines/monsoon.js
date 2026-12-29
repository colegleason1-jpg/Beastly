// Kuramoto mean field. Compute once per tick before advancing any phases.
// Each firefly holds [x, y, phase in radians, relative speed].
export function meanField(flies) {
  let a = 0,
    b = 0
  for (const f of flies) {
    a += Math.cos(f[2])
    b += Math.sin(f[2])
  }
  a /= flies.length || 1
  b /= flies.length || 1
  return { a, b, synchrony: Math.hypot(a, b) }
}
export function advancePhase(phase, speed, { a, b }, dt, coupling = 1.12) {
  return (
    phase + dt * (2.9 + (speed - 0.5) * 1.34 + coupling * (b * Math.cos(phase) - a * Math.sin(phase)))
  )
}
