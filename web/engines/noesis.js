// Noesis · an action and its echo. The learner sees only chosen keys
// and observed drops. World generation and paired evaluation live outside it.
import { census, dawn, growth, maxDawns, maxEvents, waterGrove } from './binah.js'

export const probes = 18
export const gifts = 30
export const interval = 60
export const follow = 48
export const duration = probes + gifts + interval + follow
const routes = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]
const reliabilities = [0.55, 0.75, 0.95]
const zero = () => [0, 0, 0]
const index = (i) => Number.isInteger(i) && i >= 0 && i < 3

// Half the prior is on independent rain. The other half covers every
// permutation, each at three possible signal strengths. Update against the
// uniform likelihood to avoid tiny products without taking logarithms.
export function infer(pairs, goal = 1) {
  if (!index(goal) || !Array.isArray(pairs) || pairs.length > probes) throw Error('Invalid observations')
  const scores = routes.map(() => reliabilities.map(() => 1 / (routes.length * reliabilities.length)))
  for (const pair of pairs) {
    if (!Array.isArray(pair) || pair.length !== 2 || !index(pair[0]) || !index(pair[1]))
      throw Error('Expected a key and a grove')
    const [key, grove] = pair
    routes.forEach((w, i) =>
      reliabilities.forEach((q, j) => {
        scores[i][j] *= w[key] === grove ? 3 * q : 1.5 * (1 - q)
      }),
    )
  }
  // The null has weight one and predicts a third for each grove.
  let total = 1
  const response = routes[0].map(() => [1 / 3, 1 / 3, 1 / 3])
  const support = zero()
  scores.forEach((row, i) =>
    row.forEach((mass, j) => {
      total += mass
      const q = reliabilities[j]
      routes[i].forEach((site, key) => {
        if (site === goal) support[key] += mass
        for (let k = 0; k < 3; k++) response[key][k] += mass * (site === k ? q : (1 - q) / 2)
      })
    }),
  )
  const best = support.indexOf(Math.max(...support))
  const certainty = support[best] / total
  return {
    agency: 1 - 1 / total,
    certainty,
    key: certainty >= 0.8 ? best : null,
    response: response.map((row) => row.map((x) => x / total)),
  }
}

function random(seed) {
  let x = seed >>> 0
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    let y = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d)
    y = Math.imul(y ^ (y >>> 12), 0x297a2d39)
    return ((y ^ (y >>> 15)) >>> 0) / 4294967296
  }
}
function schedule(draw, n) {
  return Array.from({ length: n / 3 }, () => routes[Math.floor(draw() * 6)]).flat()
}
const note = (key, grove) => (1 << key) | (1 << [6, 5, 4][grove])

// The two trials see the very same drops during the first 18 decisions.
// The echo's key sequence is independently randomized within triplets.
// Both receive the same test conditions. They can freeze the learned model
// or keep updating it with the last 18 observations (bounded memory).
export function trial({ seed = 417, goal = 1, wind = 30, reconsider = false, turn = false } = {}) {
  if (
    !Number.isInteger(seed) ||
    seed < 1 ||
    seed > 0xffffffff ||
    !index(goal) ||
    !Number.isFinite(wind) ||
    wind < 0 ||
    wind > 100 ||
    typeof turn !== 'boolean' ||
    typeof reconsider !== 'boolean'
  )
    throw Error('Invalid trial settings')
  const draw = random(seed)
  const ports = routes[Math.floor(draw() * 6)]
  const active = schedule(draw, probes),
    replay = schedule(draw, probes),
    balanced = schedule(draw, gifts)
  let x = 0.05 + 0.9 * draw()
  const cutoff = Math.sin((wind * Math.PI) / 200) ** 2
  const weather = Array.from({ length: probes + gifts }, () => {
    x = 4 * x * (1 - x)
    // A gust replaces the action with a shared external outcome. The
    // threshold compensates for the logistic map's nonuniform density.
    return { wind: x < cutoff || wind === 100, grove: Math.floor(draw() * 3) }
  })
  const destination = (i, k) => (ports[k] + (turn && i >= probes ? 1 : 0)) % 3
  const flow = (i, k) => (weather[i].wind ? weather[i].grove : destination(i, k))
  // This table is for the experimenter alone. What would each action
  // have done at the same instant with identical exogenous weather?
  const alternatives = weather.map((_, i) => [0, 1, 2].map((key) => flow(i, key)))
  const observations = active.map((k, i) => flow(i, k))
  function policy(keys) {
    const log = [],
      pairs = [],
      water = zero()
    let model = infer(pairs, goal)
    for (let i = 0; i < probes + gifts; i++) {
      const exploring = i < probes
      const key = exploring ? keys[i] : (model.key ?? balanced[i - probes])
      const site = exploring ? observations[i] : flow(i, key)
      const predicted = model.response[key][site]
      if (!exploring) water[site]++
      if (exploring || reconsider) {
        if (pairs.length === probes) pairs.shift()
        pairs.push([key, site])
        model = infer(pairs, goal)
      }
      log.push({ key, site, predicted, model, water: water.slice(), note: note(key, site) })
    }
    return { log, model, water, song: log.map((step) => step.note) }
  }
  return {
    seed,
    wind,
    reconsider,
    turn,
    goal,
    alternatives,
    linked: policy(active),
    echo: policy(replay),
    gusts: weather.map((f) => f.wind),
    ports: ports.slice(),
  }
}

function cover(w, goal) {
  return w.sites.slice(goal * 5, goal * 5 + 5).reduce((a, s) => a + growth(s.tree), 0) / 5
}
// A third copy receives the exact same thirty measures split evenly.
// All copies advance from the same birth, soil state and calendar.
export function bequest(world, settings) {
  if (world.time + duration > maxDawns || world.changes.length + 3 > maxEvents)
    throw Error('This experiment needs 156 dawns and three free events. Start an earlier garden.')
  const run = trial(settings)
  const start = structuredClone(world)
  for (let i = 0; i < probes + gifts; i++) dawn(start)
  const seal = start.time
  const lastId = start.serial
  for (let i = 0; i < interval; i++) dawn(start)
  if (start.sites.some((s) => s.tree && s.tree.id <= lastId)) throw Error('A donor is still standing.')
  function grow(water) {
    const w = structuredClone(start)
    water.forEach((n, j) => {
      if (n) waterGrove(w, j, n)
    })
    const curve = [],
      whole = []
    for (let i = 0; i < follow; i++) {
      dawn(w)
      curve.push(cover(w, run.goal))
      whole.push(census(w).biomass / w.sites.length)
    }
    const mean = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length
    return { world: w, curve, cover: mean(curve), forest: mean(whole) }
  }
  return {
    ...run,
    seal,
    opened: start.time,
    donorsThrough: lastId,
    heirs: { linked: grow(run.linked.water), echo: grow(run.echo.water), even: grow([10, 10, 10]) },
  }
}
