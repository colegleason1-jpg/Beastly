import {
  hatch,
  tick,
  measure,
  melody,
  twinGardens,
  changeSeason,
  saveWorld,
  loadWorld,
  lifespan,
} from './engines/anima.js'
import { lagoon, procession, portrait, skies } from './engines/anima-art.js'
import { exampleSong } from './engines/echo-voice.js'
import { midi } from './engines/midi.js'
import { voice, instrument } from './engines/vesper.js'
import { cast, readArtwork } from './engines/tide.js'
import { listenTo } from './engines/orpheus.js'

const ui = `<style>
:host{display:block;min-height:inherit;background:radial-gradient(ellipse at 20% 5%,#232346,#0a1024 70%);color:#ffedc8;font:15px/1.45 system-ui,sans-serif;letter-spacing:normal;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
.wrap{max-width:1280px;margin:auto;padding:0 clamp(15px,4vw,60px) 24px}
header,nav,.line,.voices,.figures,.acts,.legend{display:flex;align-items:center;gap:8px}
header{padding:18px 0;border-bottom:1px solid #f0c7aa47}
h1,h2,p,figure{margin:0}
h1,h2,.num{font:normal 42px/1.12 Georgia,serif;letter-spacing:-.04em}
h1{display:flex;gap:11px;align-items:center;margin-right:auto}
h1 span{font-size:32px;color:#faca7a}
h2{font-size:clamp(34px,3.7vw,55px)}
em{color:#ffca8a}
small,p{color:#c6c3df}
p{font-size:14px;line-height:1.6}
button,a{border-radius:24px;font:550 14px/1.1 system-ui,sans-serif;padding:11px 14px;min-height:40px;white-space:nowrap;cursor:pointer;color:#fff4d8;background:#1e2945;border:1px solid #e5e0ff38;text-decoration:none}
button:hover,a:hover{border-color:#fac68b}
button:disabled{opacity:.5}
button[aria-pressed=true]{color:#a0ffee;border-color:#72dfc4;background:#194053}
.primary{background:#ffd18e;color:#17172e;border-color:#ffd996}
main{display:grid;grid-template-columns:minmax(0,1.23fr) minmax(355px,1fr);align-items:center;gap:clamp(24px,4.2vw,64px);margin-top:26px}
figure{min-width:0}
#pond{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:48% 48% 4% 4% / 28% 28% 3% 3%;border:1px solid #ffce91a8;box-shadow:0 14px 50px #0005;touch-action:none;cursor:crosshair}
nav{justify-content:center;margin:16px 0}
.top{font-size:11px;letter-spacing:.21em;text-transform:uppercase;color:#a9f7e4;margin-bottom:11px}
.top:before{content:'✧ ';color:#ffcd89}
.figures{justify-content:space-between;padding:18px 0;border-block:1px solid #b6d4f83b;margin:17px 0}
.num{font-size:clamp(25px,3vw,36px);display:block;font-variant-numeric:tabular-nums}
.figures small{font-size:12px}
.voices{margin:12px 0;gap:6px}
.voices button{flex:1;padding:0;min-width:0;border-radius:10px;font-size:13px;border-color:var(--dye,#8b9fa7);background:#101831}
.voices #all{flex:1.6}
.voices button[aria-pressed=true]{background:var(--dye,#80f2db);color:#0b1121}
.line{justify-content:space-between;margin:6px 0}
#identity{font:italic 23px Georgia,serif}
#trace{margin:16px 0}
.trail{flex:1;min-width:0;height:5px;display:block;border-radius:8px;background:#354361;overflow:hidden}
.trail i{height:100%;display:block;border-radius:8px}
.line small{min-width:50px}
.line b{font-variant-numeric:tabular-nums;font-size:13px;min-width:44px;text-align:right}
.acts{margin-top:17px;flex-wrap:wrap}
#story{min-height:65px;text-wrap:pretty}
#feed{font-size:13px;min-height:41px;margin-top:10px;color:#a1e7da}
#note{font-size:13px;color:#ecbd84;text-align:center}
.pair{margin:15px 0}
.pair strong{margin-right:auto}
.pair canvas{display:block;width:100%;margin:7px 0}
.pair button,.pair a{padding:8px 12px;min-height:36px}
dialog{border:1px solid #e6b18072;color:#fff1ca;padding:20px;border-radius:18px;max-width:min(94vw,515px);background:#111933}
dialog::backdrop{background:#020616cd}
dialog h2{font-size:32px}
dialog p{margin:14px 0}
.legend{gap:13px;justify-content:center;flex-wrap:wrap;font-size:12px;margin-top:8px}
.legend span{display:inline-flex;align-items:center;gap:6px}
@media(max-width:850px){
 .wrap{max-width:590px}main{display:block;margin-top:14px}
 #pond{max-width:min(53dvh,510px);margin:auto}
 h1{font-size:32px}h1 span{font-size:24px}
 header{padding:10px 0;gap:6px}nav{margin:10px 0}
 button,a{font-size:13px;padding:9px 12px;min-height:38px}
 h2{font-size:34px}.figures{margin:12px 0;padding:10px 0}
 .top{margin:16px 0 6px}.acts{gap:6px;margin-top:10px}
 .voices{gap:5px}.voices button{min-height:36px}
 .num{font-size:26px}#story{min-height:0}
}
@media(max-width:400px){
 h1 span{display:none}nav,header{gap:4px}
 button,a{padding-inline:9px;font-size:12px}
 h1{font-size:28px}.figures small{font-size:11px}
}
@media(max-width:360px){
 header button,header a{padding-inline:6px}
 h1{font-size:24px}
 nav button{padding-inline:7px}
 dialog{padding:13px}dialog button,dialog a{padding-inline:8px}
}
</style>
<div class="wrap">
<header><h1><span>☽</span>Anima</h1><a id="home" href="#hermes">Hermes</a><button id="about">Guide</button><button id="open">Read</button><button class="primary" id="keep">Keep</button></header>
<main>
<figure><canvas id="pond" width="900" height="900" aria-label="Eight lantern moths among three floating flowers. Draw a path to begin a lineage."></canvas>
<nav><button id="pause">Pause</button><button id="hear" aria-pressed="false">Sound</button><button id="shift">Shift nectar</button><button id="next">Next brood</button></nav>
<p id="note" role="status">Draw on the water to start a family from your gesture.</p>
</figure>
<section>
<div class="top">Athanor · living music</div>
<h2>Eight voices, <em>one seed.</em></h2>
<div class="figures"><div><span class="num" id="gen"></span><small>Generation</small></div><div><span class="num" id="step"></span><small>Beat of 96</small></div><div><span class="num" id="weights"></span><small>Learned weights</small></div></div>
<div class="line"><span id="identity"></span><small id="parent"></small></div>
<div class="voices"><button id="all">All</button></div>
<p id="story"></p>
<div id="trace"></div>
<div class="line"><span>Richest flower visits</span><strong id="hits"></strong></div>
<div class="line"><span>Nectar gathered</span><strong id="harvest"></strong></div>
<p id="feed"></p>
<div class="acts"><button id="beat">One beat</button><button id="solo">Hear chorus</button><button id="twins">Twin gardens</button><button class="primary" id="grow">Grow in Orpheus</button><button id="forest">Plant in Binah</button></div>
</section>
</main>
<input type="file" hidden id="read" accept=".json,.png,.jpg,.jpeg,.mp4,.svg">
<dialog><div class="line"><h2 id="title"></h2><button id="close">Close</button></div><div id="content"></div></dialog>
</div>`
const pct = (v) => Math.round(v * 100) + '%'
const sites = ['Amber', 'Jade', 'Violet']
const skiesByName = ['copper', 'sea green', 'violet']

export function mountAnima(container, { song = exampleSong(), replay, plant, forest } = {}) {
  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' })
  root.innerHTML = ui
  container.replaceChildren(host)
  const $ = (s) => root.querySelector(s),
    click = (s, f) => ($(s).onclick = f)
  const set = (id, value) => ($('#' + id).textContent = value)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pond = $('#pond'),
    c = pond.getContext('2d'),
    bg = document.createElement('canvas')
  bg.width = bg.height = 900
  const brush = bg.getContext('2d')
  brush.scale(0.9, 0.9)
  lagoon(brush)
  const dialog = $('dialog')
  const buttons = [$('#all')]
  const urls = []
  const bars = sites.map((name, j) => {
    const div = document.createElement('div')
    div.className = 'line'
    div.innerHTML = '<small>' + name + '</small><span class="trail"><i></i></span><b></b>'
    div.querySelector('i').style.background = skies[j]
    $('#trace').append(div)
    return div
  })
  let w = replay ? loadWorld(replay) : hatch(song),
    solo = -1,
    playing = !reduced.matches,
    frame,
    elapsed = 0,
    last = 0,
    now = 0,
    ac,
    bus,
    preview,
    timeout,
    stroke,
    removed = false
  $('#forest').hidden = !forest
  click('#forest', () => {
    pause()
    forest(melody(w, solo), saveWorld(w))
  })
  $('#home').hidden = $('#grow').hidden = !plant
  if (!replay) tick(w)
  else set('note', 'Continuing the brood from Hermes.')
  for (let i = 0; i < 8; i++) {
    const b = document.createElement('button')
    b.textContent = i + 1
    b.title = 'Inspect voice ' + (i + 1)
    $('.voices').append(b)
    buttons.push(b)
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        solo = i - 1
        stopPreview()
        show()
        paint()
      }),
  )
  function show() {
    const stats = measure(w)
    set('gen', w.generation)
    set('step', w.ticks % lifespan)
    set('weights', stats.weights)
    set('pause', playing ? 'Pause' : 'Play')
    set('hits', stats.trips ? pct(stats.accuracy) : '—')
    set('harvest', stats.harvest.toFixed(1))
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', i === solo + 1)
      if (i) b.style.setProperty('--dye', 'hsl(' + w.moths[i - 1].genes.hue + ' 76% 71%)')
    })
    let values
    if (solo < 0) {
      set('identity', 'The chorus')
      set('parent', skiesByName[w.season] + ' sky')
      set(
        'story',
        'Choose a moth to follow its decisions. The three bars show how much nectar remains at each flower. A crowd can empty even the richest bloom.',
      )
      values = w.food
    } else {
      const m = w.moths[solo],
        t = m.trace
      set('identity', 'Moth ' + m.id)
      set('parent', m.parent ? 'From moth ' + m.parent : 'Founder')
      const action = sites[m.action]
      const weight = t
        ? 'Fast weight ' +
          t.old.toFixed(2) +
          ' → ' +
          t.updated.toFixed(2) +
          '. Slow ' +
          t.slow.toFixed(2) +
          '.'
        : ''
      set(
        'story',
        m.asleep
          ? w.options.replay && w.options.learning
            ? 'Asleep. Recent visits update slow weights.'
            : 'Resting. No replay this time.'
          : !t
            ? 'A new voice. Its first decision comes next beat.'
            : 'Under a ' +
              skiesByName[t.season] +
              ' sky, ' +
              action +
              ' held ' +
              pct(t.food) +
              ' nectar. Energy ' +
              pct(t.before) +
              ' → ' +
              pct(m.energy) +
              '. ' +
              weight +
              ' Given the same inputs, its chance of choosing ' +
              action +
              ' changes from ' +
              pct(m.attention[m.action]) +
              ' to ' +
              pct(t.after) +
              '.',
      )
      values = m.attention
    }
    values.forEach((v, i) => {
      bars[i].querySelector('b').textContent = pct(v)
      bars[i].querySelector('i').style.width = pct(v)
    })
    $('#trace').setAttribute(
      'aria-label',
      solo < 0 ? 'Nectar remaining' : 'Flower probabilities at last decision',
    )
    const previous = w.history.at(-1)
    set(
      'feed',
      previous
        ? 'Last brood · ' +
            pct(previous.accuracy) +
            ' rich visits · ' +
            previous.harvest.toFixed(1) +
            ' nectar · ' +
            new Set(previous.parents).size +
            ' parents'
        : 'New connections grow when a moth encounters an unfamiliar combination of sky and need.',
    )
  }
  function paint() {
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(bg, 0, 0)
    c.setTransform(0.9, 0, 0, 0.9, 0, 0)
    procession(c, w, now, playing ? Math.min(1, elapsed / 0.46) : 1, solo)
    if (stroke) {
      c.beginPath()
      for (const p of stroke) c.lineTo(...p)
      c.strokeStyle = '#ffdf86'
      c.lineWidth = 5
      c.stroke()
    }
  }
  function chime(context, out, mask, time) {
    for (let i = 0; i < 8; i++) if (mask & (1 << i)) voice(context, out, i, time, 0.43)
  }
  function step() {
    if (w.ticks >= 48000) {
      pause()
      set('note', 'Replay limit reached. Keep the world or draw a new seed.')
      return
    }
    const i = w.ticks % 48,
      m = w.moths[solo]
    const chord = tick(w)
    if (ac) chime(ac, bus, m ? m.voice[i] : chord, ac.currentTime)
  }
  function animate(ms) {
    if (!playing || removed || document.hidden || dialog.open) return
    if (ms - last >= 42) {
      const dt = Math.min((ms - last) / 1000, 0.12)
      last = ms
      now += dt
      elapsed += dt
      if (elapsed >= 0.5) {
        elapsed -= 0.5
        step()
        show()
      }
      paint()
    }
    if (playing) frame = requestAnimationFrame(animate)
  }
  function resume() {
    cancelAnimationFrame(frame)
    last = performance.now()
    if (playing && !removed) frame = requestAnimationFrame(animate)
  }
  function pause() {
    playing = false
    cancelAnimationFrame(frame)
    show()
    paint()
  }
  function stopPreview() {
    clearTimeout(timeout)
    preview?.close().catch(() => {})
    preview = null
    if (playerButton) playerButton.textContent = 'Hear'
    playerButton = undefined
    set('solo', solo < 0 ? 'Hear chorus' : 'Hear voice')
  }
  function mute() {
    ac?.close().catch(() => {})
    ac = null
    $('#hear').setAttribute('aria-pressed', 'false')
  }
  click('#pause', () => {
    if (playing) return pause()
    stopPreview()
    playing = true
    show()
    resume()
  })
  click('#shift', () => {
    changeSeason(w)
    set('note', 'The nectar pattern has shifted. The sky looks the same.')
  })
  click('#beat', () => {
    stopPreview()
    pause()
    step()
    show()
    paint()
  })
  click('#next', () => {
    pause()
    stopPreview()
    if (w.ticks >= 48000) return
    const left = lifespan - (w.ticks % lifespan)
    for (let i = 0; i < left; i++) tick(w)
    elapsed = 0
    show()
    paint()
    set('note', 'New brood · the learned weights start at zero. Try One beat.')
  })
  click('#hear', async () => {
    if (ac) return mute()
    stopPreview()
    try {
      ac = new AudioContext()
      bus = instrument(ac)
      await ac.resume()
      if (!ac) return
      $('#hear').setAttribute('aria-pressed', 'true')
      playing = true
      show()
      resume()
    } catch {
      mute()
      set('note', 'Sound unavailable in this browser.')
    }
  })
  let playerButton
  function audition(button, notes) {
    const stop = playerButton === button
    stopPreview()
    if (stop) return
    mute()
    pause()
    try {
      preview = new AudioContext()
      const out = instrument(preview),
        start = preview.currentTime + 0.04
      notes.forEach((mask, i) => chime(preview, out, mask, start + i / 3))
      playerButton = button
      button.textContent = 'Stop'
      timeout = setTimeout(stopPreview, 1500 + (notes.length * 1000) / 3)
    } catch {
      stopPreview()
      set('note', 'Sound unavailable in this browser.')
    }
  }
  click('#solo', () => audition($('#solo'), melody(w, solo)))
  function twins(shared) {
    stopPreview()
    release()
    const { awake, dreams } = twinGardens(w, shared)
    const box = $('#content')
    const changed = awake.music.filter((chord, j) => chord !== dreams.music[j]).length
    box.innerHTML =
      '<p>Two copies of brood ' +
      awake.generation +
      ' start with identical traits, weather and luck. Both rest. Only one revisits its meals while asleep. The live pond stays paused.</p>' +
      '<div class="acts"><button id="shared">Shared blooms</button><button id="abundant">Endless nectar</button></div>' +
      '<p>' +
      (shared
        ? 'Crowds divide the nectar and can deplete a flower.'
        : 'Every visitor gets a full share. Flowers stay full.') +
      '</p>'
    $('#shared').setAttribute('aria-pressed', shared)
    $('#abundant').setAttribute('aria-pressed', !shared)
    click('#shared', () => twins(true))
    click('#abundant', () => twins(false))
    for (const [label, report] of [
      ['Awake learning', awake],
      ['Sleep replay', dreams],
    ]) {
      const row = document.createElement('div')
      row.className = 'pair'
      row.innerHTML =
        '<div class="line"><strong>' +
        label +
        '</strong><button>Hear</button><a>MIDI</a></div>' +
        '<canvas width="1152" height="112" aria-label="Music across 96 beats"></canvas><small>' +
        pct(report.accuracy) +
        ' rich visits · ' +
        report.harvest.toFixed(1) +
        ' nectar</small>'
      const grid = row.querySelector('canvas').getContext('2d')
      report.music.forEach((note, j) => {
        grid.fillStyle = j % 8 === 0 ? '#52566f' : '#1e2b45'
        grid.fillRect(j * 12, 0, 10, 112)
        ;[0, 1, 7, 2, 6, 3, 5, 4].forEach((n, k) => {
          if (note & (1 << n)) {
            grid.fillStyle = 'hsl(' + (36 + k * 23) + ' 85% 73%)'
            grid.fillRect(j * 12, 99 - k * 14, 10, 12)
          }
        })
      })
      row.querySelector('button').onclick = (e) => audition(e.currentTarget, report.music)
      const a = row.querySelector('a')
      a.href = URL.createObjectURL(new Blob([midi({ chords: report.music })], { type: 'audio/midi' }))
      urls.push(a.href)
      a.download = 'Anima-' + label.replace(' ', '-') + '-' + report.generation + '.mid'
      box.append(row)
    }
    const caption = document.createElement('p')
    caption.textContent = 'Their songs differ on ' + changed + ' of 96 beats.'
    box.append(caption)
  }
  click('#twins', () => {
    modal('Twin gardens')
    twins(w.options.crowding || w.options.depletion)
  })
  click('#grow', async () => {
    pause()
    try {
      await plant(melody(w, solo))
    } catch {
      set('note', 'Unable to open the orchard. Keep a portrait to try again.')
    }
  })
  function release() {
    for (const u of urls) URL.revokeObjectURL(u)
    urls.length = 0
  }
  function modal(title) {
    pause()
    stopPreview()
    set('title', title)
    $('#content').replaceChildren()
    dialog.showModal()
  }
  dialog.onclose = () => {
    stopPreview()
    release()
  }
  click('#close', () => dialog.close())
  click('#about', () => {
    modal('The lantern moths')
    $('#content').innerHTML =
      '<p>One melody gives eight moths their starting rhythms. Each chooses one flower per beat. The sky predicts which is richest, until the pattern changes. A depleted flower gives less.</p><p>Select a moth to see its three choice probabilities and fast and slow weights. One beat pauses the world and advances it once. Sleep replays recent visits. A brood lasts 96 beats.</p><p>Offspring inherit musical tendencies and learning traits. The most successful gatherers have better odds of becoming parents. The next generation learns its own weights. Twin gardens lets you hear two possible futures from the next birth.</p><p>Draw on the pond or read a musical picture to start fresh. Keep a picture to carry a song to Orpheus, or a replay to recover the entire garden. Read accepts both. Saving or reading pauses the clock. The song uses inherited notes until the first 48 beats are sung, and if the entire phrase falls silent.</p>'
  })
  click('#keep', () => {
    modal('Keep this generation')
    const song = melody(w, solo),
      cv = document.createElement('canvas')
    cv.width = cv.height = 1400
    portrait(cv.getContext('2d'), w, song, 1400)
    const box = $('#content')
    box.innerHTML =
      '<img style="display:block;width:min(100%,44vh);margin:12px auto" alt="The eight moths and two rings of music"><p>The portrait carries the selected melody. The replay restores all eight lives, including their memories.</p><div class="acts"></div>'
    const png = cv.toDataURL()
    box.querySelector('img').src = png
    function file(label, ext, href) {
      const a = document.createElement('a')
      a.download = 'Anima-' + w.generation + '.' + ext
      a.textContent = label
      a.href = href
      box.querySelector('.acts').append(a)
    }
    file('Portrait', 'png', png)
    for (const [name, ext, data, type] of [
      ['MIDI', 'mid', midi({ chords: song }), 'audio/midi'],
      ['Replay', 'json', saveWorld(w), 'application/json'],
    ]) {
      const u = URL.createObjectURL(new Blob([data], { type }))
      urls.push(u)
      file(name, ext, u)
    }
  })
  function install(world, msg) {
    mute()
    stopPreview()
    pause()
    w = world
    elapsed = 0
    now = w.ticks / 2
    solo = -1
    show()
    paint()
    set('note', msg)
  }
  click('#open', () => {
    stopPreview()
    pause()
    $('#read').click()
  })
  $('#read').onchange = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        if (file.size > 300000) throw Error()
        install(loadWorld(await file.text()), 'Restored the world and its learned connections.')
      } else {
        const art = await readArtwork(file)
        install(hatch(art.song || listenTo(art.score)), 'The picture has seeded eight new voices.')
      }
    } catch {
      set('note', 'Could not read this file. Try an upright portrait or an Anima replay.')
    }
  }
  function point(e) {
    const r = pond.getBoundingClientRect()
    return [(1000 * (e.clientX - r.left)) / r.width, (1000 * (e.clientY - r.top)) / r.height]
  }
  pond.onpointerdown = (e) => {
    if (!e.isPrimary) return
    pond.setPointerCapture(e.pointerId)
    stroke = [point(e)]
  }
  pond.onpointermove = (e) => {
    if (!stroke || !pond.hasPointerCapture(e.pointerId) || stroke.length >= 500) return
    stroke.push(point(e))
    if (!playing) paint()
  }
  pond.onpointercancel = () => {
    stroke = null
    paint()
  }
  pond.onpointerup = () => {
    if (!stroke) return
    const line = stroke
    stroke = null
    if (line.length < 5 || !line.some((p) => Math.hypot(p[0] - line[0][0], p[1] - line[0][1]) > 55)) {
      paint()
      return
    }
    const hits = Array.from({ length: 8 }, (_, j) => {
      const [x, y] = line[Math.round((j * (line.length - 1)) / 7)]
      return { j, k: x * 0.8 - y, t: 1 + (Math.floor(Math.abs(x + y) * 0.005) % 5) }
    }).sort((a, b) => a.k - b.k)
    let time = 0
    const score = cast(hits.map(({ j, t }) => [j, (time += 333 * t)]))
    install(hatch(listenTo(score)), 'Eight new voices follow your line.')
    if (!reduced.matches) {
      playing = true
      show()
      resume()
    }
  }
  function visibility() {
    if (document.hidden) {
      mute()
      stopPreview()
    }
    resume()
  }
  document.addEventListener('visibilitychange', visibility)
  show()
  paint()
  resume()
  return () => {
    removed = true
    cancelAnimationFrame(frame)
    release()
    mute()
    stopPreview()
    document.removeEventListener('visibilitychange', visibility)
    host.remove()
  }
}
