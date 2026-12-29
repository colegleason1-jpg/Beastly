// Portable, data-only state. The rolling sum detects accidental damage.
// The schema bound also applies to local storage and station snapshots.
import { version, universe, size, zones } from './cronus.js'
import { bounds } from './cronus-mind.js'
export const maxBytes = 3000000
function check(ok) {
  if (!ok) throw Error('Incomplete or incompatible Cronus record.')
}
function checksum(text) {
  let n = 0
  for (let i = 0; i < text.length; i++) n = (Math.imul(31, n) + text.charCodeAt(i)) >>> 0
  return n
}
export function freeze(w) {
  const json = JSON.stringify(w)
  return JSON.stringify({ cronus: version, sum: checksum(json), world: w })
}
const num = (v, low = 0, high = 1) => Number.isFinite(v) && v >= low && v <= high
const nat = (v, limit = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= limit
const array = (v, n) => Array.isArray(v) && v.length === n
const vector = (a, n, lo, hi) => array(a, n) && a.every((x) => num(x, lo, hi))
const rule = (r) => array(r, 4) && r.every((v, i) => num(v, ...bounds[i]))
const sign = (x) => x === 1 || x === -1
const event = (e) =>
  nat(e.time) &&
  [e.title, e.type, e.detail].every((v) => typeof v === 'string' && v.length < 600) &&
  (!e.decision ||
    (nat(e.decision.at, size - 1) &&
      nat(e.decision.body) &&
      (!e.decision.muted || vector(e.decision.muted, 2, 0, 3)) &&
      sign(e.decision.d) &&
      sign(e.decision.answer) &&
      vector(e.decision.forecast, 2, 0, 3) &&
      vector(e.decision.immediate, 2, 0, 2)))
export function thaw(text) {
  check(typeof text === 'string' && text.length <= maxBytes)
  const { world: w, sum, cronus } = JSON.parse(text)
  check(cronus === version && w.version === version && checksum(JSON.stringify(w)) === sum)
  check(nat(w.time) && nat(w.serial) && nat(w.state, 4294967295) && w.state > 0)
  const template = universe(w.seed)
  for (const k of Object.keys(template.totals)) check(nat(w.totals[k]))
  check([w.quiet, w.lastSilence].every((t) => t === null || nat(t, w.time)))
  check(Array.isArray(w.life) && w.life.length <= 360)
  const m = w.medium
  check(
    num(m.light) &&
      vector(m.phase, size, 0, 7) &&
      vector(m.dust, size, 0, 1e9) &&
      vector(m.charge, size, 0, 2) &&
      vector(m.climate, 3, 0, 1),
  )
  check(array(m.polarity, zones) && m.polarity.every(sign))
  check(
    array(m.tablets, zones) &&
      m.tablets.every(
        (r) =>
          r === null ||
          (num(r.value, -1, 1) && nat(r.at, w.time) && nat(r.by, w.serial) && nat(r.departed, w.time)),
      ),
  )
  for (const a of w.life) {
    check(
      nat(a.id, w.serial) &&
        nat(a.at, size - 1) &&
        nat(a.age, 82) &&
        nat(a.depth) &&
        num(a.energy, 0, 1e6) &&
        sign(a.drift),
    )
    check(num(a.horizon) && num(a.affinity) && nat(a.edits) && rule(a.rule))
    check(
      !a.revision ||
        (nat(a.revision.at, w.time) &&
          rule(a.revision.rule) &&
          rule(a.revision.old) &&
          num(a.revision.before, 0, 4) &&
          num(a.revision.after, 0, 4)),
    )
    check(
      !a.last ||
        (num(a.last.intake, 0, 3) &&
          nat(a.last.from, size - 1) &&
          sign(a.last.direction) &&
          vector(a.last.forecast, 2, 0, 3) &&
          vector(a.last.immediate, 2, 0, 2)),
    )
    check(
      Array.isArray(a.trace) &&
        a.trace.length <= 24 &&
        a.trace.every((r) => nat(r.zone, zones - 1) && sign(r.sign)),
    )
    check(Array.isArray(a.cells) && num(a.cells.length, 1, 4))
    for (const c of a.cells)
      check(
        nat(c.kin, w.serial) &&
          num(c.read) &&
          num(c.speed) &&
          num(c.link, -1, 1) &&
          num(c.pulse, -1, 1) &&
          vector(c.map, zones, -1, 1),
      )
  }
  check(Array.isArray(w.events) && w.events.length <= 48 && w.events.every(event))
  check(
    w.first &&
      Object.getPrototypeOf(w.first) === Object.prototype &&
      Object.values(w.first).every(event),
  )
  check(
    Array.isArray(w.history) &&
      w.history.length <= 144 &&
      w.history.every(
        (s) => nat(s.time, w.time) && nat(s.bodies) && nat(s.cells) && nat(s.joined) && nat(s.records),
      ),
  )
  return w
}
