import { lagoon, lantern, skies } from './anima-art.js'
import { brushO } from './orpheus-art.js'
export { lagoon as backdrop }
const centers = [
  [214, 547],
  [500, 748],
  [786, 547],
]
export function paint(c, w, phase = 1, cache) {
  if (cache) c.drawImage(cache, 0, 0, 1000, 1000)
  else lagoon(c)
  const { line, dot, light, star } = brushO(c)
  const e = w.history.at(-1)
  if (!e) return
  const t = w.time + phase
  const gold = '#ffdb87'
  for (const [i, [x, y]] of centers.entries()) {
    light(x, y, 140 * w.food[i] + 26, skies[i] + 'b0')
    for (let n = 0; n < 32; n++) {
      const a = (n * Math.PI) / 16
      dot(
        x + 140 * Math.cos(a),
        y + 140 * Math.sin(a),
        n < 32 * w.food[i] ? 5 : 2,
        n < 32 * w.food[i] ? skies[i] : gold,
      )
    }
  }
  const sky = [500, 239]
  const at = (h) => centers[h?.site] ?? sky
  const prev = at(w.history.at(-2)),
    dest = at(e)
  const pos = dest.map((x, j) => prev[j] + (x - prev[j]) * phase)
  pos[1] -= 80 * Math.sin(phase * Math.PI) + 48
  for (const [i, h] of w.history.slice(-36).entries()) {
    const angle = (i / 36) * Math.PI * 2
    const x = 500 + 170 * Math.cos(angle),
      y = 213 + 170 * Math.sin(angle)
    star(x, y, h.self === null ? 6 : 12, h.asleep ? gold : skies[h.site])
  }
  if (e.asleep) {
    for (const [j, [x, y]] of centers.entries()) {
      line(
        [
          [500, 210],
          [500, 430, x, 320, x, y],
        ],
        null,
        skies[j],
        3,
      )
      c.save()
      c.translate(x, y - 30)
      c.scale(0.62, 0.62)
      c.globalAlpha = 0.65
      lantern(c, 80 + j * 100, t)
      c.restore()
    }
  }
  c.save()
  c.translate(...pos)
  light(0, 0, 198, '#fff4aeaa')
  dot(0, 0, 133, null, gold, 1.5)
  c.rotate(0.12 * Math.sin(t))
  c.scale(1.45, 1.45)
  lantern(c, (w.generation * 53 + e.control * 180) % 360, t, e.asleep ? 0.65 : 0)
  c.restore()
}
