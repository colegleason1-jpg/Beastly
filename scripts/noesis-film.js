// The changing pipes in trial 417, two beats a second. Keep the last
// plate unobstructed so a Binah reader can continue this exact branch.
import { sow, encode } from '../web/engines/binah.js'
import { tapestry } from '../web/engines/binah-art.js'
import { exampleSong } from '../web/engines/echo-voice.js'
import { bequest, trial } from '../web/engines/noesis.js'
import { backdrop, render } from '../web/engines/noesis-art.js'
import { voice, instrument } from '../web/engines/vesper.js'

const run = bequest(sow(exampleSong()), { turn: true, reconsider: true })
const frozen = trial({ turn: true })
const world = run.heirs.linked.world
function plate() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 900
  const c = cv.getContext('2d')
  c.scale(0.9, 0.9)
  return c
}
const c = plate(),
  cache = plate(),
  garden = plate()
backdrop(cache, run.seed)
tapestry(garden, world)
window.collect = () => [Array.from(encode(world)), garden.canvas.toDataURL().split(',')[1]]
const caption = [
  [0, 'Two learners watch the same rain.'],
  [3, 'Only the left can move it.'],
  [6, 'The left learns to trust the Moon.'],
  [9, 'Both get a turn. The pipes have moved.'],
  [12, 'The Moon fails. Other keys get a chance.'],
  [15, 'The left finds a new route through the Star.'],
  [18, 'The right had less to unlearn.'],
  [21, 'A fixed belief sent just ' + frozen.linked.water[1] + ' drops to the Vale.'],
  [24, 'Sixty dawns later, another forest drinks.'],
]
window.recordFrame = (i) => {
  const t = i / 12,
    step = Math.min(48, 1 + Math.floor(t * 2))
  const left = run.linked.log[step - 1],
    right = run.echo.log[step - 1]
  render(c, run, step, t >= 24 ? 1 : (t * 2) % 1, cache.canvas)
  const shade = c.createLinearGradient(0, 812, 0, 985)
  shade.addColorStop(0, '#080e2300')
  shade.addColorStop(0.4, '#080e23')
  shade.addColorStop(1, '#080e23')
  c.fillStyle = shade
  c.fillRect(50, 812, 900, 145)
  c.textAlign = 'center'
  const title = (entry) =>
    step <= 18 ? Math.round(entry.model.agency * 100) + '% belief' : entry.water[1] + ' to Vale'
  c.font = 'bold 25px sans-serif'
  c.fillStyle = '#99f3da'
  c.fillText('Linked  ·  ' + title(left), 233, 882)
  c.fillStyle = '#ffacb6'
  c.fillText('Echo  ·  ' + title(right), 767, 882)
  c.fillStyle = '#ffcf8d'
  c.fillText('N O E S I S', 500, 882)
  c.font = 'italic 40px Georgia'
  c.fillStyle = '#ffefcf'
  c.fillText(caption.findLast(([start]) => start <= t)[1], 500, 938, 848)
  if (t >= 26) {
    c.globalAlpha = Math.min(1, t - 26)
    c.drawImage(garden.canvas, 0, 0, 1000, 1000)
    c.globalAlpha = 1
  }
  return c.canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
}
window.soundtrack = async () => {
  const ac = new OfflineAudioContext(2, 44100 * 32, 44100)
  const bus = instrument(ac)
  for (const [side, policy] of [
    [-0.86, run.linked],
    [0.86, run.echo],
  ]) {
    const pan = ac.createStereoPanner()
    pan.pan.value = side
    pan.connect(bus)
    policy.log.forEach(({ key, site }, i) => {
      voice(ac, pan, key, i * 0.5, 0.56)
      voice(ac, pan, 6 - site, i * 0.5 + 0.19, 0.42)
    })
  }
  // A short coda plays the first eight memories in the inheritor's current song.
  world.music.slice(0, 8).forEach((mask, i) => {
    for (let n = 0; n < 8; n++) if (mask & (1 << n)) voice(ac, bus, n, 24 + i * 0.48, 0.43)
  })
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
