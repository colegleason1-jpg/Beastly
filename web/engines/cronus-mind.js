// A finite language of learning rules. A rule can change the radius within which
// its own next variants are proposed. No source code is ever emitted.
const clip = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
export const bounds = [
  [0.04, 0.95],
  [-0.45, 0.45],
  [-0.45, 0.45],
  [0.05, 0.95],
]
export const blank = () => [0.27, 0, 0, 0.36]

// Seen sign and surprise determine how quickly to replace an old estimate.
export function learn(rule, old, sign) {
  const error = sign - old
  const step = clip(rule[0] + rule[1] * Math.abs(error) + rule[2] * Math.abs(old), 0.02, 0.98)
  return old + error * step
}

// Predict first, then observe, even in rehearsal. Test on the latter
// half of the trace after allowing both rules the same warmup.
export function errorOn(rule, trace, speed = 1) {
  if (trace.length < 2) return 0
  const model = []
  let loss = 0
  for (let i = 0; i < trace.length; i++) {
    const { zone, sign } = trace[i],
      p = model[zone] ?? 0
    if (i >= trace.length / 2) loss += (p - sign) ** 2
    model[zone] = p + speed * (learn(rule, p, sign) - p)
  }
  return loss / Math.floor(trace.length / 2)
}

export function revise(body, draw) {
  const rule = body.rule
  const evaluate = (r) =>
    body.cells.reduce((sum, c) => sum + errorOn(r, body.trace, c.speed), 0) / body.cells.length
  const before = evaluate(rule)
  let after = before,
    choice = rule
  for (let n = 0; n < 3; n++) {
    const proposal = rule.slice()
    // Every candidate changes a term of the estimator. The fourth term
    // sets the radius of this very search, and is inherited with it.
    const i = n
    proposal[i] = clip(rule[i] + rule[3] * (draw() - 0.5), ...bounds[i])
    proposal[3] = clip(rule[3] + rule[3] * (draw() - 0.5), ...bounds[3])
    const loss = evaluate(proposal)
    if (loss + 0.0001 < after) {
      choice = proposal
      after = loss
    }
  }
  body.rule = choice
  return { before, after, changed: rule !== choice, old: rule.slice(), rule: choice.slice() }
}

// Cells store different estimates. Their output is recurrent: a cell hears
// the previous signal of its neighbor before sending its next one.
// A body can test muted connections without changing any waking state.
export function signal(body, zone, record, coupled = true) {
  const cells = body.cells,
    n = cells.length
  let sum = 0
  for (let i = 0; i < n; i++) {
    const c = cells[i],
      neighbor = cells[(i + n - 1) % n]
    const personal = c.map[zone]
    const received = n > 1 && coupled ? c.link * neighbor.pulse : 0
    const publicSign = record ? c.read * record.value : 0
    sum += Math.tanh(1.45 * (personal + publicSign + received))
  }
  return sum / n
}

export function observe(body, zone, sign) {
  const cells = body.cells
  const next = []
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i]
    const old = c.map[zone]
    const incoming = cells[(i + cells.length - 1) % cells.length].pulse
    const error = sign - old
    if (cells.length > 1)
      c.link = clip(c.link + 0.055 * incoming * (error - c.link * incoming), -0.85, 0.85)
    c.map[zone] = old + c.speed * (learn(body.rule, old, sign) - old)
    next.push(Math.tanh(1.6 * c.map[zone] + 0.35 * c.link * incoming))
  }
  for (let i = 0; i < cells.length; i++) cells[i].pulse = next[i]
  body.trace.push({ zone, sign })
  if (body.trace.length > 24) body.trace.shift()
}

export const lanes = 3,
  span = 40,
  size = lanes * span,
  zones = size / 5
export const zoneOf = (site) => Math.floor(site / 5)
export function move(site, d) {
  return Math.floor(site / span) * span + (((site % span) + d + span) % span)
}
// The clock pattern is visible. The medium's hidden polarity isn't.
export const cue = (site, time) => ((Math.floor(time / 5) + Math.floor(site / 3)) % 2 ? 1 : -1)

// Enumerate left-left, left-right, right-left and right-right. The second
// harvest uses current reserves and public records, ignoring other foragers.
// No world update, true polarity or future energy sample is available here.
export function decide(
  body,
  medium,
  time,
  { records = true, coupled = true, look = true, mute = -1 } = {},
) {
  const at = body.at
  const estimate = (site, d, dt) => {
    const z = zoneOf(site),
      r = records && z !== mute ? medium.tablets[z] : null
    const belief = signal(body, z, r, coupled)
    const landing = move(site, d)
    const available = Math.min(1, medium.charge[landing] / (0.55 * body.cells.length))
    return available * (0.59 + 0.41 * d * cue(site, time + dt) * belief)
  }
  const immediate = [],
    forecast = []
  for (const d of [-1, 1]) {
    const now = estimate(at, d, 0),
      target = move(at, d)
    immediate.push(now)
    forecast.push(
      now + (look ? body.horizon * Math.max(estimate(target, -1, 1), estimate(target, 1, 1)) : 0),
    )
  }
  const choose = (pair) => (pair[1] === pair[0] ? body.drift : pair[1] > pair[0] ? 1 : -1)
  return { direction: choose(forecast), short: choose(immediate), immediate, forecast }
}
