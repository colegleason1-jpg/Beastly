// Treat a sandbox's message exclusively as musical data. Only replace the score
// of a known Vesper source, and never run code supplied by a message.
const marker = '<script type="application/json" id="vesper-score">'
const index = (n) => Number.isInteger(n) && n >= 0 && n < 8
const coordinate = (x) => Number.isFinite(x) && x >= -1 && x <= 2

export function scoredCopy(html, data) {
  const score = readScore(data)
  const begin = html.indexOf(marker)
  if (!score || begin < 0) return
  const end = html.indexOf('</script>', begin + marker.length)
  if (end < 0) return
  return html.slice(0, begin + marker.length) + JSON.stringify(score) + html.slice(end)
}

export function readScore(data) {
  if (!index(data?.start) || !Array.isArray(data.edges) || data.edges.length > 64) return
  const used = new Set(),
    edges = []
  for (const edge of data.edges) {
    if (!Array.isArray(edge) || edge.length !== 4) return
    const [from, to, ticks, points] = edge
    if (!index(from) || !index(to) || !Number.isInteger(ticks) || ticks < 1 || ticks > 12) return
    const key = 8 * from + to
    if (used.has(key) || !Array.isArray(points) || points.length > 48) return
    used.add(key)
    const path = []
    for (const p of points) {
      if (!Array.isArray(p) || p.length !== 2 || !coordinate(p[0]) || !coordinate(p[1])) return
      path.push([p[0], p[1]])
    }
    edges.push([from, to, ticks, path])
  }
  return { start: data.start, edges }
}
