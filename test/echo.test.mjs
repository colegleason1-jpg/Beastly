import test from 'node:test'
import assert from 'node:assert/strict'
import {
  answerTo,
  exampleSong,
  echoRate,
  humFrames,
  transcribe,
  vocalise,
  voiceWave,
  hearPitch,
} from '../web/engines/echo-voice.js'

test('the synthetic call survives breath, pitch drift, rhythm and five keys', () => {
  const song = exampleSong()
  for (const step of [0, -12, -5, 3, 5]) {
    const result = transcribe(humFrames(vocalise(song, echoRate, step)))
    assert.deepEqual(result.song, song)
    const answer = answerTo(song, result.tones)
    assert.equal(answer.matched, 9)
    assert.ok(Math.abs(answer.shift - step) < 0.15)
    result.tones[1].note += 3
    const off = answerTo(song, result.tones)
    assert.equal(off.matched, 8)
    assert.ok(off.offsets[1] > 2)
  }
})
test('quiet, noisy, short and absent signals yield no score', () => {
  let seed = 897
  for (const signal of [
    new Float32Array(100),
    new Float32Array(12000),
    Float32Array.from({ length: 12000 }, () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5),
  ]) {
    assert.equal(transcribe(humFrames(signal)), undefined)
  }
  assert.equal(answerTo(exampleSong(), []), undefined)
})
test('an independent A440 tone is detected at multiple sampling rates', () => {
  for (const rate of [12000, 44100, 48000]) {
    const signal = Float32Array.from(
      { length: rate / 10 },
      (_, i) => 0.4 * Math.sin((880 * Math.PI * i) / rate),
    )
    assert.ok(Math.abs(hearPitch(signal, rate).note - 69) < 0.1)
  }
})
test('the synthesized WAV is mono, 24 kHz, 16-bit PCM and self-contained', () => {
  const wav = voiceWave(exampleSong()),
    v = new DataView(wav.buffer)
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF')
  assert.equal(v.getUint16(22, true), 1)
  assert.equal(v.getUint32(24, true), 24000)
  assert.equal(v.getUint16(34, true), 16)
  assert.equal(v.getUint32(40, true), wav.length - 44)
})
