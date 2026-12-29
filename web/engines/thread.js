// Sample one member of the flock on a normalized path at time t in seconds.
export function flight(points, t, w, h, j = 0, offset = 0, z = 1) {
  const { floor, min, sin } = Math
  if (points.length < 2) return
  const u = (0.2 + 0.077 * t + offset * 0.22 + j * 0.041) % 1
  const i = floor(u * (points.length - 1)),
    f = u * (points.length - 1) - i
  const [x, y] = points[i],
    [X, Y] = points[i + 1],
    a = Math.atan2((Y - y) * h, (X - x) * w)
  const s = z * (0.45 + 1.2 * (1 - j / 10)) * min(1, u * 14, (1 - u) * 14)
  return [(x + (X - x) * f) * w, (y + (Y - y) * f) * h + sin(j * 7.1 + t) * 13 * z, s, a, t, j % 3 === 0]
}
