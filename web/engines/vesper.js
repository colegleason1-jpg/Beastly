export function sequencer() {
  let tick = 0
  const flying = [],
    next = new Set()
  function fire(index) {
    next.add(index)
  }
  function step(edges) {
    tick++
    for (let i = flying.length - 1; i >= 0; i--) {
      if (flying[i].arrival === tick) {
        next.add(flying[i].edge[1])
        flying.splice(i, 1)
      }
    }
    const hits = [...next]
    for (const edge of edges) if (next.has(edge[0])) flying.push({ edge, arrival: tick + edge[2] })
    next.clear()
    return hits
  }
  return {
    fire,
    step,
    flying,
    get tick() {
      return tick
    },
  }
}

export const notes = [146.83, 220, 293.66, 440, 587.33, 493.88, 369.99, 246.94]

export function voice(ac, out, n, when, strength) {
  const freq = notes[n]
  for (const [ratio, volume, decay] of [
    [1, 0.134, 3.8],
    [2.006, 0.052, 1.73],
    [3.004, 0.03, 1.45],
    [5.012, 0.013, 0.61],
    [0.5, 0.045, 3.1],
  ]) {
    const tone = ac.createOscillator(),
      gain = ac.createGain()
    tone.frequency.value = freq * ratio
    gain.gain.setValueAtTime(0, when)
    gain.gain.linearRampToValueAtTime(volume * strength, when + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.00003, when + decay)
    tone.connect(gain).connect(out)
    tone.start(when)
    tone.stop(when + decay + 0.02)
  }
}
export function instrument(ac) {
  const input = ac.createGain(),
    echo = ac.createDelay(1),
    wet = ac.createGain()
  const filter = ac.createBiquadFilter(),
    compress = ac.createDynamicsCompressor()
  filter.frequency.value = 2800
  wet.gain.value = 0.31
  echo.delayTime.value = 0.5
  input.connect(echo).connect(filter).connect(wet).connect(echo)
  wet.connect(compress)
  input.connect(compress)
  compress.connect(ac.destination)
  return input
}
