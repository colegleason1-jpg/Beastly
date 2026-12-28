import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Exercise the numerical kernel from the actual single-file instrument.
const source = readFileSync(new URL('../web/spells/aurelia.html', import.meta.url), 'utf8')
const kernel = source.slice(source.indexOf('const {sin'), source.indexOf('function reset'))
function simulate(code) {
  return runInNewContext(kernel + '\n' + code, { $: () => ({}), chime() {} })
}

test('Aurelia drivers have unit RMS and power proportional to f^(-alpha)', () => {
  const signals = simulate('signals')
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
    const { peak, later, trace, kept } = simulate(`
      mode=${alpha}
      const advance = n => { for(let i=0;i<n;i++)step(1/120) }
      advance(600)
      pluck(.3)
      advance(1)
      const peak=energy, trace=memory.slice()
      advance(1200)
      ;({peak,later:energy,trace,kept:memory})
    `)
    assert.ok(peak > 3 && later < 0.2 * peak)
    assert.ok(trace.some((x) => Math.abs(x) > 0.08))
    assert.deepEqual(kept, trace)
  }
})
