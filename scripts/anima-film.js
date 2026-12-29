// Twin gardens · one brood, two counterfactuals, two ears.
import { hatch, tick, measure, lifespan, twinGardens } from '../web/engines/anima.js'
import { lagoon, procession, portrait } from '../web/engines/anima-art.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { voice, instrument } from '../web/engines/vesper.js'
import { midi } from '../web/engines/midi.js'

const birth = hatch(exampleSong())
for (let i = 0; i < lifespan; i++) tick(birth)
const { awake, dreams } = twinGardens(birth)
const stories = [awake, dreams]
const states = stories.map((s, i) => {
  const w = structuredClone(birth)
  w.options.replay = Boolean(i)
  return Array.from({ length: lifespan }, (_, beat) => {
    const brood = w.moths
    if (tick(w) !== s.music[beat]) throw Error('Song drift')
    const scene = { moths: brood, season: w.season, food: w.food }
    return structuredClone({ ...scene, stats: measure(scene) })
  })
})
function sheet(size, ratio = 1) {
  const cv = document.createElement('canvas')
  cv.width = size
  cv.height = size * ratio
  return cv.getContext('2d')
}
const size = 800
const base = sheet(size)
base.scale(0.8, 0.8)
lagoon(base)
const c = sheet(size, 2)
c.scale(0.8, 0.8)
const card = sheet(1600)
portrait(card, birth, dreams.song, 1600)
window.collectPrint = () => [
  card.canvas.toDataURL().split(',')[1],
  Array.from(midi({ chords: dreams.song })),
]
const smooth = (n) => Math.min(1, Math.max(0, n)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, n)))
function text(str, x, y, style, color, align = 'left') {
  c.fillStyle = color
  c.textAlign = align
  c.font = style
  c.fillText(str, x, y)
}
const gold = '#ffdb8d',
  mint = '#9eefd8',
  white = '#fff6df'
function panel(side, t) {
  const color = side ? mint : gold
  const age = t * 3
  const beat = Math.min(95, Math.floor(age))
  const state = states[side][beat]
  c.save()
  c.translate(0, side * 1000)
  c.beginPath()
  c.rect(0, 0, 1000, 1000)
  c.clip()
  c.drawImage(base.canvas, 0, 0, 1000, 1000)
  procession(c, state, t, Math.min(1, (age - beat) * 1.1))
  const shade = c.createLinearGradient(0, 0, 0, 1000)
  for (const [y, a] of [
    [0, 0.96],
    [0.1, 0.7],
    [0.2, 0],
    [0.815, 0],
    [0.934, 0.92],
    [1, 1],
  ])
    shade.addColorStop(y, 'rgba(7,12,34,' + a + ')')
  c.fillStyle = shade
  c.fillRect(0, 0, 1000, 1000)
  text(side ? 'Sleep replay' : 'Awake learning', 40, 74, 'italic 62px Georgia', white)
  text(side ? 'RIGHT  ♫' : 'LEFT  ♫', 955, 69, 'bold 32px sans-serif', color, 'right')
  const s = state.stats
  text(Math.round(100 * s.accuracy) + '% rich visits', 40, 948, '37px Georgia', white)
  text(s.harvest.toFixed(1) + ' nectar', 960, 948, '37px Georgia', color, 'right')
  text(String(beat + 1) + ' / 96', 500, 948, '31px sans-serif', white, 'center')
  for (let i = 0; i < 96; i++) {
    c.fillStyle = i === beat ? white : i < beat ? color : '#425064'
    c.fillRect(22 + 10 * i, 969, 7, stories[side].music[i] ? 12 : 3)
  }
  c.restore()
}
window.recordFrame = (frame) => {
  const t = frame / 24
  if (t < 33) {
    panel(0, t)
    panel(1, t)
  }
  if (t >= 32) {
    c.save()
    c.globalAlpha = smooth(t - 32)
    c.fillStyle = '#07152e'
    c.fillRect(0, 0, 1000, 2000)
    c.drawImage(card.canvas, 0, 500, 1000, 1000)
    text('A T H A N O R    ✧    A N I M A', 500, 200, '30px sans-serif', mint, 'center')
    text('Twin gardens', 500, 333, 'italic 104px Georgia', white, 'center')
    const changed = awake.music.filter((n, i) => n !== dreams.music[i]).length
    text('Two voices differ on ' + changed + ' of 96 beats.', 500, 415, '43px Georgia', gold, 'center')
    text('The rings carry the dreamers’ last phrase.', 500, 1635, '42px Georgia', white, 'center')
    text('Open this film in Orpheus to grow it.', 500, 1715, 'italic 45px Georgia', gold, 'center')
    c.restore()
  }
  return c.canvas.toDataURL('image/jpeg', 0.957).split(',')[1]
}
window.soundtrack = async () => {
  const ac = new OfflineAudioContext(2, 44100 * 38, 44100)
  const bus = instrument(ac)
  stories.forEach(({ music }, i) => {
    const pan = ac.createStereoPanner()
    pan.pan.value = i ? 0.88 : -0.88
    pan.connect(bus)
    music.forEach((mask, beat) => {
      const tones = Array.from({ length: 8 }, (_, j) => j).filter((j) => mask & (1 << j))
      for (const n of tones) voice(ac, pan, n, beat / 3, 0.72 / Math.sqrt(tones.length))
    })
  })
  const b = await ac.startRendering()
  const pcm = new Int16Array(b.length * 2)
  for (let j = 0; j < 2; j++) {
    const channel = b.getChannelData(j)
    for (let k = 0; k < b.length; k++)
      pcm[2 * k + j] = Math.min(32767, Math.max(-32767, channel[k] * 61500))
  }
  let data = ''
  const bytes = new Uint8Array(pcm.buffer)
  for (let j = 0; j < bytes.length; j += 8192) data += String.fromCharCode(...bytes.slice(j, j + 8192))
  return btoa(data)
}
