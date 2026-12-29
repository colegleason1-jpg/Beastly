import { duration as studyDawns } from './engines/noesis.js'
import {
  sow,
  dawn,
  plots,
  season,
  census,
  maxDawns,
  maxEvents,
  intervene,
  twoSkies,
  chorus,
  fromStroke,
  restore,
  encode,
  predict,
} from './engines/binah.js'
import { cacheGarden, scene, tapestry, plotAt, readTapestry } from './engines/binah-art.js'
import { exampleSong } from './engines/echo-voice.js'
import { midi } from './engines/midi.js'
import { voice, instrument } from './engines/vesper.js'
import { readArtwork } from './engines/tide.js'
import { listenTo } from './engines/orpheus.js'

const layout = `<style>
:host{display:block;min-height:100vh;background:radial-gradient(ellipse at 18% 0,#28223d,transparent 58%),#0a0f20;color:#ffefcf;line-height:1.48;font-family:system-ui,sans-serif;font-size:15px;color-scheme:dark;
 --pale:#bebfd4;--leaf:#95e3c8;--honey:#ffd58f;--rule:#edbf7b40}
*{box-sizing:border-box}
[hidden]{display:none!important}
.shell{max-width:1320px;margin:auto;padding:0 clamp(14px,4vw,58px) 20px}
header,nav,.tools,.row,.pair,.counts,.actions{display:flex;align-items:center;gap:9px}
header{padding:18px 0;border-bottom:1px solid var(--rule)}
.logo{width:39px;height:43px;margin-right:4px}
h1,h2,h3,p,figure{margin:0}
h1,h2,h3,.big{font:normal 38px/1.08 Georgia,serif;letter-spacing:-.045em}
h1{margin-right:auto;font-size:clamp(27px,3vw,42px)}
h2{font-size:clamp(37px,4.1vw,56px)}
h3{font-size:32px}
em{font-weight:normal;color:var(--honey)}
small,p{color:var(--pale)}
p{line-height:1.62;text-wrap:pretty}
button,a,select{appearance:none;min-height:42px;padding:11px 16px;border-radius:26px;font:550 14px/1.15 system-ui,sans-serif;white-space:nowrap;background:#20263d;border:1px solid #b6c8ff33;color:#fff1d6;cursor:pointer;text-decoration:none}
button:hover,a:hover,select:hover{border-color:var(--honey)}
button[aria-pressed=true]{color:var(--leaf);border-color:#72d3bd;background:#1c3b3a}
button:disabled{opacity:.45;cursor:default}
.hot{color:#22162a;background:#ffd391;border-color:#ffcd90}
#burn{color:#ffc1a1;border-color:#ee8c619c;background:#3c232f}
main{display:grid;grid-template-columns:minmax(0,1.32fr) minmax(380px,1fr);gap:clamp(26px,4vw,58px);align-items:center;margin-top:25px}
figure{min-width:0}
canvas{display:block;width:100%;height:auto}
#land{touch-action:none;cursor:crosshair;aspect-ratio:1;box-shadow:0 14px 55px #0006}
nav{margin:16px 0 9px;justify-content:center}
#hint{min-height:24px;color:var(--honey);font-size:13px;text-align:center}
.eyebrow{font-size:11px;letter-spacing:.19em;text-transform:uppercase;color:var(--leaf)}
.row{justify-content:space-between}
#watch{font-size:13px;color:var(--pale)}
#dawn{margin-top:10px;font-variant-numeric:tabular-nums}
.counts{gap:0;padding:17px 0;border-block:1px solid var(--rule);margin:19px 0;justify-content:space-between}
.big{display:block;font-size:34px;font-variant-numeric:tabular-nums}
.counts small{font-size:12px}
#focus{font:italic 26px Georgia,serif}
#place{border-color:var(--rule);background:transparent;color:var(--honey);min-height:38px;padding:8px 14px}
#story{min-height:77px;margin:10px 0 6px}
#curve{margin:8px 0;height:auto;background:#090f2173;border-radius:9px}
#axis{font-size:12px}
#axis span{color:var(--leaf)}
#axis small{font-size:12px;color:var(--honey)}
#bank{font-size:13px;margin:12px 0 7px}
.actions{margin:16px 0 8px;flex-wrap:wrap}
#memory{min-height:40px;color:var(--pale);font-size:13px}
#memory button{background:none;color:var(--leaf);padding:4px;border:0;min-height:32px;text-decoration:underline}
dialog{background:#13192e;color:#fff3d9;width:min(530px,94vw);max-height:90dvh;padding:22px;border-radius:19px;border:1px solid #c09a70}
dialog::backdrop{background:#030717bf}
dialog p{margin:13px 0;font-size:14px}
dialog .actions{margin:12px 0 0}
dialog img{display:block;width:min(100%,44vh);margin:18px auto 10px}
dialog .pair{justify-content:space-between}
dialog strong{color:var(--honey)}
dialog canvas{background:#0b1123;border-radius:9px;margin-top:12px}
#file{display:none}
@media(max-width:880px){
 .shell{max-width:625px}header{padding:11px 0}
 main{display:block;margin-top:14px}
 #land{max-width:62dvh;margin:auto}
 nav{margin:11px 0 6px}
 section{margin:12px 0 22px;display:flex;flex-direction:column}section .actions{order:-1;margin:0 0 17px;justify-content:center}
 #dawn{margin-top:5px}
 .counts{padding:11px 0;margin:12px 0}
 #story,#hint{min-height:0}
 .big{font-size:28px}
 #focus{font-size:24px}
}
@media(max-width:560px){
 header{gap:6px}h1 span{display:none}.logo{width:29px;height:33px}
 button,a{font-size:13px;padding:10px 13px;min-height:40px}
 nav,.actions{gap:6px}
 #story,p{font-size:14px}
 dialog{padding:16px}
 .counts small{font-size:11px}
}
@media(max-width:380px){
 button,a{padding-inline:9px;font-size:12px}.big{font-size:24px}
 .logo{width:23px;margin:0}
 .counts small{font-size:10px}
 .eyebrow{font-size:10px}
 h3{font-size:26px}
}
</style>
<div class="shell">
<header><svg viewBox="0 0 46 50" class="logo" fill="none" stroke="#ffce81" stroke-width="1.45" aria-hidden="true"><path d="M23 1C12 11 3 20 3 33a20 13 0 0 0 40 0C43 20 34 11 23 1ZM23 1v46M9 39l14-16 14 16M12 16l11 16 11-16M4 32h38"/><circle cx="23" cy="22" r="9"/></svg>
<h1><span>House of </span>Binah</h1><button id="guide">Guide</button><button id="read">Read</button><button class="hot" id="keep">Keep</button></header>
<main>
<figure>
<canvas id="land" width="1000" height="1000" aria-label="Fifteen living plots. Tap a plot to follow its family or draw a melody."></canvas>
<nav><button id="play">Pause</button><button id="audio" aria-pressed="false">Sound</button><button id="next">One dawn</button><button id="skip">+48 days</button></nav>
<p id="hint" role="status">Tap a tree to pause. Draw a line to plant a new garden.</p>
</figure>
<section>
<div class="row"><div class="eyebrow">✦ Athanor · Living forest</div><span id="watch"></span></div>
<h2 id="dawn">Dawn <em id="day"></em></h2>
<div class="counts"><div><span id="alive" class="big"></span><small>Living trees</small></div><div><span id="families" class="big"></span><small>Families</small></div><div><span id="seeds" class="big"></span><small>Seeds below</small></div><div><span id="dead" class="big"></span><small>Lives ended</small></div></div>
<div class="row"><div id="focus"></div><select id="place" aria-label="Plot to follow"></select></div>
<p id="story"></p>
<canvas id="curve" width="900" height="174" aria-label="A tree’s forecast of tomorrow’s rain for each value of today’s rain"></canvas>
<div class="row" id="axis"><span></span><small></small></div>
<p id="bank"></p>
<div class="actions"><button class="hot" id="twins">Two skies</button><button id="burn">Burn here</button><button id="send">To Anima</button><button id="study" hidden>Noesis</button><button id="undo" hidden>Undo</button></div>
<div id="memory"></div>
</section></main>
<dialog aria-labelledby="heading"><div class="row"><h3 id="heading"></h3><button id="close">Close</button></div><div id="body"></div></dialog>
<input type="file" id="file" accept=".png,.jpg,.jpeg,.mp4,.bin,.svg">
</div>`
const names = [
  'Myrrh',
  'Cedar',
  'Lotus',
  'Fennel',
  'Cypress',
  'Saffron',
  'Willow',
  'Iris',
  'Rue',
  'Laurel',
  'Poppy',
  'Indigo',
  'Aster',
  'Myrtle',
  'Olive',
]
const pct = (x) => Math.round(x * 100) + '%'
const name = (t) => names[t.family] + ' ' + t.id
const number = (n) => String(n).padStart(2, '0')
const describe = (event) =>
  name(event) +
  (event.kind === 'seed'
    ? ' released a seed.'
    : event.kind === 'birth'
      ? ' broke the surface.'
      : event.kind === 'fire'
        ? ' fell in the fire.'
        : event.kind === 'hunger'
          ? ' ran out of energy.'
          : ' returned to the soil.')
function graph(canvas, rows) {
  const c = canvas.getContext('2d'),
    { width, height } = canvas
  c.clearRect(0, 0, width, height)
  const pos = (i, n, v) => [19 + (i / (n - 1)) * (width - 38), height - 17 - v * (height - 34)]
  for (let j = 0; j < 5; j++) {
    c.beginPath()
    c.moveTo(...pos(0, 2, j / 4))
    c.lineTo(...pos(1, 2, j / 4))
    c.strokeStyle = '#cfeaff26'
    c.lineWidth = 1.4
    c.stroke()
  }
  for (const [values, color, mark] of rows) {
    if (values.length < 2) continue
    c.beginPath()
    values.forEach((v, j) => c.lineTo(...pos(j, values.length, v)))
    c.strokeStyle = c.fillStyle = color
    c.lineWidth = 3.6
    c.lineJoin = 'round'
    c.stroke()
    if (values.length <= 7)
      for (let j = 0; j < values.length; j++) {
        const [x, y] = pos(j, values.length, values[j])
        c.beginPath()
        c.arc(x, y, 6, 0, 2 * Math.PI)
        c.fill()
      }
    if (mark) {
      const [x, y] = pos(mark[0], 2, mark[1])
      c.beginPath()
      c.arc(x, y, 10, 0, Math.PI * 2)
      c.fillStyle = '#fff1b0'
      c.fill()
    }
  }
}

// Read the closing frame locally, without playing or uploading the film.
async function readImage(file) {
  if (file.size > 96 * 1024 * 1024) throw Error('Use an image or a film under 96 MB.')
  const cv = document.createElement('canvas')
  const grab = (src, width, height) => {
    cv.width = Math.min(width, 1800)
    cv.height = Math.round((height * cv.width) / width)
    if (cv.width !== cv.height) throw Error('Use a square print.')
    const c = cv.getContext('2d', { willReadFrequently: true })
    c.drawImage(src, 0, 0, cv.width, cv.height)
    return readTapestry(c.getImageData(0, 0, cv.width, cv.height))
  }
  if (file.name.toLowerCase().endsWith('.mp4')) {
    const v = document.createElement('video'),
      url = URL.createObjectURL(file)
    v.preload = 'auto'
    v.playsInline = v.muted = true
    function wait(event) {
      return new Promise((resolve, reject) => {
        const stop = () => {
          clearTimeout(timer)
          v.onloadedmetadata = v.onseeked = v.onerror = null
        }
        const fail = () => {
          stop()
          reject(Error('Cannot read this film.'))
        }
        const timer = setTimeout(fail, 9000)
        v.onerror = fail
        v['on' + event] = () => {
          stop()
          resolve()
        }
      })
    }
    try {
      const ready = wait('loadedmetadata')
      v.src = url
      await ready
      if (!Number.isFinite(v.duration) || v.duration <= 0) throw Error()
      const seek = wait('seeked')
      v.currentTime = v.duration * 0.975
      await seek
      return grab(v, v.videoWidth, v.videoHeight)
    } finally {
      v.removeAttribute('src')
      v.load()
      URL.revokeObjectURL(url)
    }
  }
  const source = await createImageBitmap(file)
  try {
    return grab(source, source.width, source.height)
  } finally {
    source.close()
  }
}

export function mountBinah(container, { song = exampleSong(), replay, send, study, template } = {}) {
  const el = document.createElement('div')
  const root = el.attachShadow({ mode: 'open' })
  root.innerHTML = layout
  container.replaceChildren(el)
  const $ = (s) => root.querySelector(s)
  const on = (s, f) => ($(s).onclick = f)
  const text = (id, t) => ($('#' + id).textContent = t)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const land = $('#land'),
    ctx = land.getContext('2d'),
    dlg = $('dialog'),
    body = $('#body')
  const urls = []
  let w = replay ? restore(replay) : sow(song),
    focus = 7,
    playing = !reduced.matches,
    closed = false,
    frame,
    last = 0,
    elapsed = 0,
    clock = 0,
    stroke,
    undo,
    ac,
    bus,
    duetTimer,
    reading = false
  if (!replay) for (let j = 0; j < 12; j++) dawn(w)
  let cache = cacheGarden(land, w)
  $('#send').hidden = !send
  for (let i = 0; i < plots; i++) $('#place').add(new Option('Plot ' + number(i + 1) + ' ▾', String(i)))
  function draw() {
    scene(ctx, w, clock, elapsed / 0.45, focus, cache)
    if (stroke?.length) {
      ctx.beginPath()
      for (const [x, y] of stroke) ctx.lineTo(x * 1000, y * 1000)
      ctx.lineJoin = ctx.lineCap = 'round'
      ctx.lineWidth = 5
      ctx.strokeStyle = '#fff2aa'
      ctx.stroke()
    }
  }
  function update() {
    text('day', w.time)
    text('watch', 'Season ' + (Math.floor(w.time / season) + 1))
    const stats = census(w)
    for (const k of ['alive', 'families', 'seeds']) text(k, stats[k])
    text('dead', w.dead)
    text('play', playing ? 'Pause' : 'Play')
    $('#place').value = String(focus)
    $('#undo').hidden = !undo
    for (const key of ['#play', '#next', '#skip']) $(key).disabled = w.time >= maxDawns
    $('#study').disabled = w.changes.length > maxEvents - 3 || w.time + studyDawns > maxDawns
    $('#twins').disabled = $('#burn').disabled = w.changes.length >= maxEvents || w.time >= maxDawns
    const s = w.sites[focus],
      t = s.tree
    if (t) {
      text('focus', name(t))
      const z = t.trace
      const origin = t.parent ? 'Child of tree ' + t.parent + '. ' : 'Founder family. '
      text(
        'story',
        origin +
          (z
            ? 'I opened for ' +
              pct(z.guess) +
              ' rain. The sky gave ' +
              pct(z.rain) +
              '. Under that same sky now, I’d open for ' +
              pct(z.after) +
              '.'
            : 'I just surfaced. My first forecast is already in my seed.'),
      )
      graph($('#curve'), [
        [t.base, '#986f65'],
        [t.weights, '#7fe2bd', [w.rain, predict(t.weights, w.rain)]],
      ])
      $('#axis span').textContent = 'Leaf response · Generation ' + (t.depth + 1)
      $('#axis small').textContent = 'Next rain · ' + pct(predict(t.weights, w.rain))
    } else {
      text('focus', w.time - s.ash < 5 ? 'In the ash' : 'Beneath the soil')
      const lastLife = s.ghost
      text(
        'story',
        (lastLife
          ? name(lastLife) +
            ' died ' +
            (lastLife.kind === 'fire'
              ? 'in the fire'
              : lastLife.kind === 'age'
                ? 'of age'
                : 'of hunger') +
            ' at dawn ' +
            lastLife.at +
            '. '
          : '') +
          (s.bank.length
            ? 'Seeds are waiting for enough rain and fertile soil.'
            : 'An empty plot. A neighboring tree may send a seed.'),
      )
      graph($('#curve'), [[w.history.map((h) => h.biomass / plots), '#7fe2bd']])
      $('#axis span').textContent = 'Canopy · last 48 days'
      $('#axis small').textContent = pct(stats.biomass / plots) + ' grown'
    }
    text(
      'bank',
      (t ? 'Age ' + t.age + ' · ' : '') +
        'Soil ' +
        pct(s.soil) +
        ' · ' +
        s.bank.length +
        ' dormant seed' +
        (s.bank.length === 1 ? '' : 's') +
        ' here',
    )
    const event = w.events.at(-1)
    text(
      'memory',
      !stats.alive && !stats.seeds
        ? 'The last seed is gone. Draw a line to begin again.'
        : event
          ? 'Dawn ' + event.at + ' · ' + describe(event)
          : 'As a tree feeds, the soil beneath it changes.',
    )
    if (w.time === maxDawns)
      text('hint', 'This chronicle is full. Keep the print or draw a fresh beginning.')
    else if (w.changes.length === maxEvents)
      text('hint', 'All 24 changes are recorded. Keep a print or draw again.')
  }
  function strike(mask, when, out = bus) {
    const pitches = [0, 1, 7, 2, 6, 3, 5, 4].filter((j) => mask & (1 << j))
    pitches.forEach((n, j) => voice(ac, out, n, when + 0.024 * j, 0.63 / Math.sqrt(pitches.length)))
  }
  function mute() {
    clearTimeout(duetTimer)
    ac?.close().catch(() => {})
    ac = bus = null
    $('#audio').setAttribute('aria-pressed', 'false')
    if ($('#hear')) text('hear', 'Hear duet')
  }
  function wake() {
    mute()
    try {
      ac = new AudioContext()
      bus = instrument(ac)
      ac.resume().catch(() => {})
      return true
    } catch {
      mute()
      text('hint', 'Sound is unavailable in this browser.')
    }
  }
  function step() {
    if (w.time >= maxDawns) return
    const note = dawn(w)
    if (ac) strike(note, ac.currentTime)
    if (w.time === maxDawns) stop()
  }
  function animate(ms) {
    if (!playing || document.hidden || dlg.open || closed) return
    if (ms - last >= 44) {
      const dt = Math.min(0.14, (ms - last) / 1000)
      last = ms
      elapsed += dt
      clock += dt
      if (elapsed >= 0.45) {
        step()
        elapsed -= 0.45
        update()
      }
      draw()
    }
    if (playing) frame = requestAnimationFrame(animate)
  }
  function resume() {
    cancelAnimationFrame(frame)
    last = performance.now()
    if (playing && !closed && !document.hidden) frame = requestAnimationFrame(animate)
    update()
    draw()
  }
  function stop() {
    playing = false
    cancelAnimationFrame(frame)
    mute()
    text('play', 'Play')
  }
  on('#play', () => {
    if (playing) stop()
    else playing = true
    resume()
  })
  on('#audio', () => {
    if (ac && playing) return mute()
    if (wake()) {
      $('#audio').setAttribute('aria-pressed', 'true')
      strike(w.music[(w.time + 47) % 48], ac.currentTime)
      playing = w.time < maxDawns
      resume()
    }
  })
  on('#next', () => {
    stop()
    step()
    elapsed = 0
    clock += 0.45
    resume()
  })
  function remember() {
    undo = { w: structuredClone(w), focus }
  }
  function install(world, message, autoplay = false) {
    stop()
    w = world
    playing = autoplay && !reduced.matches && w.time < maxDawns
    cache = cacheGarden(land, w)
    clock = w.time * 0.45
    elapsed = 0
    text('hint', message)
    resume()
  }
  on('#undo', () => {
    if (!undo) return
    const copy = undo
    undo = null
    focus = copy.focus
    install(copy.w, 'The previous garden is back.')
  })
  on('#skip', () => {
    remember()
    stop()
    for (let i = 0; i < season; i++) step()
    elapsed = 0
    clock = w.time * 0.45
    text('hint', 'A season passed. Select a plot to see who lives here now.')
    resume()
  })
  on('#burn', () => {
    remember()
    intervene(w, focus)
    elapsed = 0
    text('hint', 'Fire has passed. Watch for new shoots after four dawns.')
    if (!reduced.matches) playing = true
    resume()
  })
  function inspect(i) {
    playing = false
    cancelAnimationFrame(frame)
    focus = i
    if (ac && w.sites[i].tree)
      strike(1 << [0, 1, 7, 2, 6, 3, 5, 4][w.sites[i].tree.pitch], ac.currentTime)
    update()
    draw()
  }
  $('#place').onchange = (e) => inspect(Number(e.target.value))
  function point(e) {
    const b = land.getBoundingClientRect()
    return [
      Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)),
      Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)),
    ]
  }
  land.onpointerdown = (e) => {
    if (!e.isPrimary) return
    land.setPointerCapture(e.pointerId)
    stroke = [point(e)]
  }
  land.onpointermove = (e) => {
    if (!stroke || !land.hasPointerCapture(e.pointerId) || stroke.length >= 512) return
    stroke.push(point(e))
    if (!playing) draw()
  }
  land.onpointercancel = () => {
    stroke = null
    draw()
  }
  land.onpointerup = (e) => {
    if (!stroke || !e.isPrimary) return
    const path = [...stroke, point(e)]
    stroke = null
    if (!path.some(([x, y]) => Math.hypot(x - path[0][0], y - path[0][1]) > 0.09)) {
      inspect(plotAt(path[0][0] * 1000))
      return
    }
    remember()
    const garden = sow(fromStroke(path))
    install(garden, 'Your line became a melody for fifteen families.', true)
  }
  function release() {
    mute()
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u))
  }
  function modal(title) {
    stop()
    release()
    body.replaceChildren()
    text('heading', title)
    dlg.showModal()
  }
  dlg.onclose = release
  on('#close', () => dlg.close())
  on('#guide', () => {
    modal('The living forest')
    body.innerHTML =
      '<p>One melody starts fifteen families. Tap a tree or choose a plot to read its story. Draw across the landscape to replace the melody. Undo returns to your previous world.</p>' +
      '<p>Every dawn a tree adjusts two of its seven weights after seeing the rain. The brown line shows its family’s starting forecast, the green line its current one. Left is a dry day, right is wet. The gold dot gives tomorrow’s prediction.</p>' +
      '<p>Soil glows beneath each tree. Gold beads are dormant seeds. Bright lines below the roots trace the last 48 days of growth. Mature trees can send seeds to neighbors. A seed carries 88% of the parent’s current forecast, a trace of its original family and a small mutation.</p>' +
      '<p>Burn here clears up to seven plots. Ash feeds the soil. Lightning also strikes every 144 days. An entire lineage can disappear. Two skies lets you hear the effect of changing the weather.</p>' +
      '<p>Use Keep before leaving. Read a square Binah print, its film or a saved seed to continue exactly. Anima and Orpheus prints start a new forest. Each chronicle holds up to 24 interventions and 24,000 dawns.</p>'
  })
  function compare(change) {
    const fire = Number.isInteger(change),
      shuffle = change === 'shuffle'
    mute()
    const result = twoSkies(w, Math.min(96, maxDawns - w.time), change)
    const { a, b, days, diverged, changed } = result
    const summary = (world) => {
      const s = census(world)
      return s.alive + ' trees · ' + s.families + ' families · ' + world.dead + ' deaths'
    }
    const line = (key) => days.map((d) => d[key])
    body.innerHTML =
      '<p>Two copies of this garden live through the next ' +
      days.length +
      ' dawns. The original stays here.</p>' +
      '<div class="actions"><button id="small">One billionth</button><button id="mix">Shuffle rain</button><button id="testFire">Fire</button></div>' +
      '<p id="method"></p><div class="eyebrow" id="metric"></div><canvas width="896" height="190" aria-labelledby="metric"></canvas>' +
      '<p id="report"></p><p style="color:#7ce2bf">A · ' +
      summary(a) +
      '</p><p style="color:#ffaf88">B · ' +
      summary(b) +
      '</p>' +
      '<div class="actions"><button id="hear">Hear duet</button><button class="hot" id="adopt">Follow sky B</button></div>'
    text(
      'method',
      fire
        ? 'The same rain falls on both gardens. Only B burns a clearing around plot ' +
            number(focus + 1) +
            '.'
        : shuffle
          ? 'Both skies receive the same rain in each complete 48-day block. Sky B rearranges the days.'
          : 'Sky B starts one billionth wetter. Both skies follow the same equation.',
    )
    text('metric', fire ? 'Living canopy' : 'Rainfall')
    $('#testFire').setAttribute('aria-pressed', fire)
    $('#small').setAttribute('aria-pressed', !shuffle && !fire)
    $('#mix').setAttribute('aria-pressed', shuffle)
    text(
      'report',
      (fire
        ? 'The curves show how much canopy remains. '
        : diverged
          ? 'Rain first differs by over 10 points after ' + diverged + ' dawns. '
          : 'Rain stays within 10 points. ') +
        changed +
        ' of ' +
        days.length +
        ' chords differ. A is on the left, B on the right.',
    )
    graph($('#body canvas'), [
      [fire ? line('lifeA').map((v) => v / plots) : line('a'), '#7ce2bf'],
      [fire ? line('lifeB').map((v) => v / plots) : line('b'), '#ffaf88'],
    ])
    on('#testFire', () => compare(focus))
    on('#small', () => compare('nudge'))
    on('#mix', () => compare('shuffle'))
    on('#hear', () => {
      if (ac) return mute()
      if (!wake()) return
      text('hear', 'Stop')
      const start = ac.currentTime + 0.08
      for (const [side, key] of [
        [-0.92, 'chordA'],
        [0.92, 'chordB'],
      ]) {
        const pan = ac.createStereoPanner()
        pan.pan.value = side
        pan.connect(bus)
        days.forEach((d, j) => strike(d[key], start + j / 3, pan))
      }
      duetTimer = setTimeout(mute, (days.length * 1000) / 3 + 2400)
    })
    on('#adopt', () => {
      remember()
      dlg.close()
      install(b, 'Sky B is now your garden. Undo returns to the fork.')
    })
  }
  on('#twins', () => {
    if (w.scrambled) {
      modal('Return to order')
      body.innerHTML =
        '<p>The days in this garden are shuffled. Restore the original weather rule from this moment to compare skies again.</p><button id="order">Restore the rule</button>'
      on('#order', () => {
        remember()
        intervene(w, plots + 1)
        dlg.close()
        resume()
      })
    } else {
      modal('Two skies')
      compare('nudge')
    }
  })
  on('#keep', async () => {
    modal('Keep this world')
    const card = document.createElement('canvas')
    card.width = card.height = 1600
    const c = card.getContext('2d')
    c.scale(1.6, 1.6)
    tapestry(c, w)
    const img = document.createElement('img')
    img.alt = 'Binah’s woven replay'
    img.src = card.toDataURL()
    body.append(img)
    const p = document.createElement('p')
    p.textContent =
      'The border holds this garden at dawn ' +
      w.time +
      '. Read the uncropped picture to continue. The live page runs by itself.'
    body.append(p)
    const buttons = document.createElement('div')
    buttons.className = 'actions'
    body.append(buttons)
    function file(label, ext, type, data) {
      const a = document.createElement('a')
      a.download = 'Binah-' + w.time + '.' + ext
      a.href = URL.createObjectURL(new Blob([data], { type }))
      urls.push(a.href)
      a.textContent = label
      buttons.append(a)
    }
    const data = encode(w),
      song = chorus(w)
    const picture = await new Promise((resolve) => card.toBlob(resolve))
    if (!buttons.isConnected || !dlg.open) return
    file('Print', 'png', 'image/png', picture)
    file('Seed', 'bin', 'application/octet-stream', data)
    file('MIDI', 'mid', 'audio/midi', midi({ chords: song }))
    try {
      const page = await template()
      if (!buttons.isConnected || !dlg.open) return
      if (!page.includes('data-binah=""')) throw Error()
      file(
        'Live page',
        'html',
        'text/html',
        page.replace('data-binah=""', 'data-binah="' + btoa(String.fromCharCode(...data)) + '"'),
      )
    } catch {
      p.textContent = 'Keep the print or seed to continue. The live page template could not be loaded.'
    }
  })
  on('#send', () => {
    stop()
    send(chorus(w), encode(w))
  })
  if (study) {
    $('#study').hidden = false
    on('#study', () => {
      stop()
      study(structuredClone(w), encode(w))
    })
  }
  on('#read', () => {
    stop()
    $('#file').click()
  })
  $('#file').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file || reading) return
    try {
      reading = true
      modal('Reading the border')
      body.innerHTML = '<p>Following the first rain to the last.</p>'
      $('#close').disabled = true
      let garden,
        desc = 'The world in the border is back.'
      if (file.name.toLowerCase().endsWith('.bin')) {
        if (file.size !== 144) throw Error()
        garden = restore(new Uint8Array(await file.arrayBuffer()))
        desc = 'The seed has restored your garden.'
      } else {
        if (file.size > 96 * 1024 * 1024) throw Error()
        try {
          garden = await readImage(file)
        } catch {
          const art = await readArtwork(file)
          garden = sow(art.song || listenTo(art.score))
          desc = 'A song from the picture has seeded fifteen families.'
        }
      }
      if (closed || !dlg.open) return
      remember()
      install(garden, desc)
    } catch {
      text('hint', 'Could not read this file. Try an uncropped Binah print or a 144-byte seed.')
    } finally {
      reading = false
      $('#close').disabled = false
      if (dlg.open) dlg.close()
    }
  }
  dlg.oncancel = (e) => {
    if (reading) e.preventDefault()
  }
  function visibility() {
    if (document.hidden) {
      mute()
      cancelAnimationFrame(frame)
    } else resume()
  }
  document.addEventListener('visibilitychange', visibility)
  resume()
  return () => {
    closed = true
    stop()
    document.removeEventListener('visibilitychange', visibility)
    release()
    el.remove()
  }
}
