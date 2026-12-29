// Symplectic Euler step in normalized units with GM=1.
export function step(x, y, vx, vy, dt = 0.0025) {
  const r3 = Math.hypot(x, y) ** 3
  vx -= (dt * x) / r3
  vy -= (dt * y) / r3
  return [x + vx * dt, y + vy * dt, vx, vy]
}
