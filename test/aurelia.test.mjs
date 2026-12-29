import test from 'node:test'
import assert from 'node:assert/strict'
import { chain } from '../web/engines/aurelia.js'

test('Aurelia drivers have unit RMS and power proportional to f^(-alpha)', () => {
  const { signals } = chain()
  for (const [alpha, samples] of signals.entries()) {
    const n = samples.length
    const power = samples.reduce((s, x) => s + x * x, 0) / n
    assert.ok(Math.abs(power - 1) < 1e-5)
    function bin(k) {
      let a = 0,
        b = 0
      samples.forEach((x, i) => {
        a += x * Math.cos((2 * Math.PI * i * k) / n)
        b += x * Math.sin((2 * Math.PI * i * k) / n)
      })
      return a * a + b * b
    }
    for (const k of [1, 4, 12, 32, 64]) {
      assert.ok(Math.abs(Math.log2(bin(2 * k) / bin(k)) + alpha) < 1e-4)
    }
  }
})

test('A shock subsides, while the change to the resting shape survives', () => {
  for (let alpha = 0; alpha < 3; alpha++) {
    const ring = chain(alpha)
    const advance = (n) => {
      for (let i = 0; i < n; i++) ring.step(1 / 120)
    }
    advance(600)
    ring.pluck(0.3)
    advance(1)
    const peak = ring.energy,
      trace = ring.memory.slice()
    advance(1200)
    const { energy: later, memory: kept } = ring
    assert.ok(peak > 3 && later < 0.2 * peak)
    assert.ok(trace.some((x) => Math.abs(x) > 0.08))
    assert.deepEqual(kept, trace)
  }
})
