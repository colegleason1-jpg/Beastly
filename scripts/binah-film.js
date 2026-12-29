// A score and the exact world that composed it. Each frame advances
// the same simulation called by the instrument.
import { sow, dawn, intervene, chorus, encode, twoSkies } from '../web/engines/binah.js'
import { cacheGarden, scene, tapestry } from '../web/engines/binah-art.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { voice, instrument } from '../web/engines/vesper.js'
import { midi } from '../web/engines/midi.js'

const w = sow(exampleSong())
const cv = document.createElement('canvas')
cv.width = cv.height = 960
const c = cv.getContext('2d')
c.scale(0.96, 0.96)
const cache = cacheGarden(cv, w)
const step = (world) => {
  const chord = dawn(world)
  if (world.time === 24) intervene(world, 7)
  return chord
}
const end = structuredClone(w)
const song = Array.from({ length: 96 }, () => step(end))
const plate = document.createElement('canvas')
plate.width = plate.height = 1600
const pen = plate.getContext('2d')
pen.scale(1.6, 1.6)
tapestry(pen, end)
window.collectPrint = () => [
  plate.toDataURL().split(',')[1],
  Array.from(midi({ chords: chorus(end) })),
  Array.from(encode(end)),
]
const cap = (x) => Math.min(1, Math.max(0, x))
const captions = [
  [0, 'Fifteen trees inherit a song.'],
  [4, 'Each leaf opens for the rain it expects.'],
  [8, 'Fire passes through the middle of the grove.'],
  [10.5, 'Seven lives return to the soil.'],
  [14, 'A seed inherits part of a forecast.'],
  [18.5, 'Its first rain changes what it knows.'],
  [23, 'What a tree learns can outlive its roots.'],
  [28, 'The border holds the entire garden.'],
]
window.recordFrame = (i) => {
  const t = i / 24
  while (w.time < Math.min(96, Math.floor(t * 3))) step(w)
  if (t < 33) {
    scene(c, w, t, (t * 3) % 1, -1, cache)
    c.save()
    const shade = c.createLinearGradient(0, 817, 0, 959)
    shade.addColorStop(0, 'rgba(8,12,33,0)')
    shade.addColorStop(0.44, 'rgba(8,12,33,.97)')
    shade.addColorStop(1, '#080c21')
    c.fillStyle = shade
    c.fillRect(50, 817, 900, 138)
    c.textAlign = 'center'
    c.fillStyle = '#ffcb86'
    c.font = 'bold 19px sans-serif'
    c.fillText('H O U S E   O F   B I N A H     ✧     D A W N   ' + w.time, 500, 879)
    c.fillStyle = '#fff0c1'
    c.font = 'italic 37px Georgia'
    c.fillText(captions.findLast(([start]) => t >= start)[1], 500, 927, 840)
    c.restore()
  }
  if (t >= 32) {
    c.globalAlpha = cap(t - 32)
    c.drawImage(plate, 0, 0, 1000, 1000)
    c.globalAlpha = 1
  }
  return cv.toDataURL('image/jpeg', 0.97).split(',')[1]
}
window.soundtrack = async (duet = false) => {
  const ac = new OfflineAudioContext(2, 44100 * 38, 44100)
  const bus = instrument(ac)
  const score = (chords, side) =>
    chords.forEach((mask, beat) => {
      const notes = [0, 1, 7, 2, 6, 3, 5, 4].filter((i) => mask & (1 << i))
      for (const [j, i] of notes.entries()) {
        const pan = ac.createStereoPanner()
        pan.pan.value = side ?? (i - 3.5) * 0.19
        pan.connect(bus)
        voice(ac, pan, i, beat / 3 + j * 0.027, 0.92 / Math.sqrt(notes.length))
      }
    })
  if (duet) {
    const family = sow(exampleSong())
    for (let i = 0; i < 12; i++) dawn(family)
    const { days } = twoSkies(family)
    score(
      days.map((d) => d.chordA),
      -1,
    )
    score(
      days.map((d) => d.chordB),
      1,
    )
  } else score(song)
  const b = await ac.startRendering()
  const pcm = new Int16Array(b.length * 2)
  let peak = 0.01
  for (let j = 0; j < 2; j++) for (const x of b.getChannelData(j)) peak = Math.max(peak, Math.abs(x))
  for (let j = 0; j < 2; j++) {
    const channel = b.getChannelData(j)
    for (let k = 0; k < b.length; k++) pcm[k * 2 + j] = (channel[k] * 29000) / peak
  }
  let data = ''
  const bytes = new Uint8Array(pcm.buffer)
  for (let j = 0; j < bytes.length; j += 8192) data += String.fromCharCode(...bytes.slice(j, j + 8192))
  return btoa(data)
}
