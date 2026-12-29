import {
  sow,
  dawn,
  season,
  census,
  intervene,
  twoSkies,
  predict,
  weather,
} from '../web/engines/binah.js'
import { exampleSong } from '../web/engines/echo-voice.js'

const song = exampleSong()
const scenarios = {
  both: {},
  soilAlone: { inherit: false },
  memoryAlone: { compost: false },
  neither: { inherit: false, compost: false },
  fixed: { learn: false, inherit: false },
  shuffled: { scramble: true },
  shuffledFixed: { scramble: true, learn: false, inherit: false },
}
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
const average = (xs) =>
  Object.fromEntries(
    Object.keys(xs[0]).map((key) => {
      const numbers = xs.map((x) => x[key]).filter(Number.isFinite)
      return [key, numbers.length ? +mean(numbers).toFixed(4) : null]
    }),
  )
function run(seed, options) {
  const w = sow(song, { seed, ...options })
  let first = 0,
    late = 0,
    lateCount = 0,
    area = 0,
    recovered = 0,
    previous = 0,
    forecasts = 0
  let branches = {}
  for (let step = 0; step < season * 10; step++) {
    if (step === 48 || step === 336) intervene(w, 7)
    if (step === 48 && !Object.keys(options).length) {
      const twin = twoSkies(w)
      branches = { splitAt: twin.diverged || null, notes: twin.changed }
    }
    if (step === season * 8) {
      previous = w.loss
      forecasts = w.forecastCount
    }
    dawn(w)
    if (w.time === season) first = census(w).rmse
    if (step >= 336 && step < 360) recovered += w.history.at(-1).biomass / 24
    area += w.history.at(-1).biomass / (season * 10)
  }
  lateCount = w.forecastCount - forecasts
  late = lateCount ? Math.sqrt((w.loss - previous) / lateCount) : null
  const { families, alive, seeds } = census(w)
  return { first, late, area, recovered, families, lost: +(alive + seeds === 0), ...branches }
}
const rows = Array.from({ length: 64 }, (_, i) =>
  Object.fromEntries(Object.entries(scenarios).map(([key, settings]) => [key, run(3001 + i, settings)])),
)
console.table(Object.fromEntries(Object.keys(scenarios).map((k) => [k, average(rows.map((r) => r[k]))])))
for (const k of Object.keys(scenarios)) {
  const v = rows.map((r) => r[k])
  const paired = rows.filter((r) => r[k].late !== null && r.both.late !== null)
  console.log(
    k,
    'extinct',
    v.filter((r) => r.lost).length,
    'with late observations',
    v.filter((r) => r.late !== null).length,
    'both wins on recovery',
    rows.filter((r) => r.both.recovered > r[k].recovered).length,
    'both lower late error',
    paired.filter((r) => r.both.late < r[k].late).length,
    'of',
    paired.length,
  )
}
console.log(
  'both improved within world',
  rows.filter((r) => r.both.late !== null && r.both.late < r.both.first).length,
)
console.log('diverged', rows.filter((r) => r.both.splitAt !== null).length)

// Evaluate inherited predictions against exactly the same grid for every tree.
// A child has not yet seen one observation at age zero.
function probe(tree) {
  const inputs = Array.from({ length: 121 }, (_, j) => (j + 0.5) / 121)
  return Math.sqrt(mean(inputs.map((x) => (predict(tree.weights, x) - weather(x)) ** 2)))
}
function clearing(seed) {
  const w = sow(song, { seed })
  const initial = mean(w.sites.map((s) => probe(s.tree)))
  const newborn = []
  for (let i = 0; i < 336; i++) {
    if (i === 48) intervene(w, 7)
    dawn(w)
    if (i >= 240)
      for (const s of w.sites) if (s.tree?.age === 0 && s.tree.parent) newborn.push(probe(s.tree))
  }
  const { a, b, days } = twoSkies(w, 96, 7)
  return {
    initial,
    newborn: mean(newborn),
    a: census(a),
    b: census(b),
    avgA: mean(days.map((d) => d.lifeA)),
    avgB: mean(days.map((d) => d.lifeB)),
  }
}
const checks = Array.from({ length: 64 }, (_, i) => clearing(3001 + i))
console.log(
  'Grid RMSE',
  average(checks.map((c) => ({ initial: c.initial, newborn: c.newborn }))),
  'improved',
  checks.filter((c) => c.initial > c.newborn).length,
)
for (const key of ['biomass', 'families', 'seeds', 'soil']) {
  const pairs = checks.map((c) => ({ unburned: c.a[key], burned: c.b[key] }))
  console.log(
    '96 dawns later',
    key,
    average(pairs),
    'burned higher',
    pairs.filter((c) => c.burned > c.unburned).length,
    'lower',
    pairs.filter((c) => c.burned < c.unburned).length,
  )
}
console.log(
  'During recovery',
  average(checks.map((c) => ({ unburned: c.avgA, burned: c.avgB }))),
  'burned higher',
  checks.filter((c) => c.avgB > c.avgA).length,
)
