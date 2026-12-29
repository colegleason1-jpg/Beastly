// A tiny query/document pair scorer. The output may order suggestions, never run one.
const words = (text) =>
  text
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu)
    ?.filter((w) => w.length > 1 && !stops.has(w)) || []
const stops = new Set(
  'an and are as at be build by can create do for from give how in into is it let like make me of on or show that the to tool use want web with'.split(
    ' ',
  ),
)
const grams = (w) => Array.from({ length: w.length - 2 }, (_, i) => w.slice(i, i + 3))
function compare(q, d) {
  if (!q.length || !d.length) return [0, 0, 0, 0]
  const exact = q.filter((w) => d.includes(w)).length
  const prefix = q.filter((w) => d.some((k) => k.startsWith(w) || w.startsWith(k))).length
  const chars = q.flatMap(grams)
  const vocab = new Set(d.flatMap(grams))
  return [
    exact / q.length,
    exact / d.length,
    prefix / q.length,
    chars.filter((g) => vocab.has(g)).length / (chars.length || 1),
  ]
}
export function features(query, item) {
  const q = [...new Set(words(query))].slice(0, 50)
  return [item.title, item.tags || '', item.subtitle || '', item.prompt.slice(0, 800)].flatMap((s) =>
    compare(q, words(s)),
  )
}
export function forward(x, w) {
  const hidden = Array.from({ length: 16 }, (_, h) => {
    let a = w[256 + h]
    for (let j = 0; j < 16; j++) a += x[j] * w[16 * h + j]
    return Math.tanh(a)
  })
  const z = hidden.reduce((sum, v, i) => sum + v * w[272 + i], w[288])
  return { hidden, score: 1 / (1 + Math.exp(-z)) }
}

export { default as weights } from './weights.js'
