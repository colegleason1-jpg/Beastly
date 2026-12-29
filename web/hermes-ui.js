import { midi } from './engines/midi.js'
import { specialists, plan, steer, advance, swarm } from './engines/hermes.js'
import { perform, drawFrame } from './engines/ensemble.js'
import { meanField } from './engines/monsoon.js'
import { instrument, voice } from './engines/vesper.js'
import { vocalise } from './engines/echo-voice.js'
import { brushO } from './engines/orpheus-art.js'

const recipes = [
  ['Fireflies', 'Gather fireflies at 72%'],
  ['Celestial city', 'Trace an orbit → Grow a tree → Paint a city → Write MIDI'],
  ['Lantern moths', 'Raise lantern moths → Make a moth portrait → Write MIDI'],
  ['Rain mirror', 'Guide the rainfall → Paint the rain mirror → Weave a tapestry → Write MIDI'],
  ['Living forest', 'Grow a learning forest → Weave a tapestry → Write MIDI'],
  ['A glass garden', 'Pluck pink noise → Grow a tree → Build a rose'],
  ['Songbird', 'Hum the melody → Make a songbird print'],
  ['Water music', 'Cast a canon → Make a koi print → Play the bells'],
]
const markup = `<style>
:host{display:block;--ink:#08191e;--light:#fff3d1;--green:#8bedd4;--gold:#efc27d;color-scheme:dark; color:#ffefcb;font:15px/1.5 system-ui,sans-serif;letter-spacing:normal;background:radial-gradient(ellipse at 22% 36%,#163744 0%,#091b24 46%,#05151a 88%);min-height:inherit}
*{box-sizing:border-box}
[hidden]{display:none!important}
.wrap{max-width:1240px;margin:auto;padding:0 clamp(18px,4vw,68px) 28px}
header,footer,.row,.actions,.gauge,.presets,#files,.line{display:flex;align-items:center;gap:10px}
header{height:88px;border-bottom:1px solid #dbbe7944}
.logo{width:44px;flex:none}
h1,h2,p{margin:0}
h1{font:38px/1 Georgia,serif;letter-spacing:-1.4px}
#local{margin-left:auto;font-size:12px;color:var(--green);white-space:nowrap}
#local:before{content:'';display:inline-block;width:7px;height:7px;background:#8bedd4;box-shadow:0 0 13px #78fde6;margin-right:8px;border-radius:50%}
button,a,select,textarea{font:inherit;color:inherit;outline-offset:3px}
button,select,a{cursor:pointer}
button,a{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border-radius:24px;border:1px solid #b3dcd945;background:#122d38;font-weight:550;font-size:14px;line-height:1.3;text-decoration:none}
button:hover:enabled,a:hover,select:hover{border-color:#f1cb79;color:#ffebbc}
button:disabled{opacity:.55;cursor:default}
#about,#back{background:none;font-weight:400}
.layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;gap:clamp(24px,5vw,70px);margin:34px 0}
figure{margin:0;min-width:0;text-align:center}
.art{position:relative;isolation:isolate;margin:auto;max-width:min(66vh,580px);aspect-ratio:1;box-shadow:0 15px 70px #01081080;border-radius:50%}
.art:before,.art:after{content:'';position:absolute;inset:-6px;border:1px solid #e7b36aad;pointer-events:none;z-index:2;border-radius:inherit}
.art:after{inset:-11px;border:1px dashed #ebbf6657}
.art.square{border-radius:8px;box-shadow:none}
canvas,img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;border-radius:inherit;background:#061733}
#live,#pen{background:none}
#pen{touch-action:none;cursor:crosshair}
.gauge{justify-content:center;gap:16px;margin:27px auto 0;max-width:485px;font-size:13px;color:#c9ddd8}
.gauge label,output{white-space:nowrap}
.gauge b,output{font-weight:500;color:var(--gold);font-variant-numeric:tabular-nums}
output{color:var(--green);min-width:93px}
input[type=range]{min-width:40px;flex:1;accent-color:#ffcf86;cursor:pointer}
#scatter{background:none;padding:7px 11px;font-size:12px}
#caption{font-size:13px;color:#cadcd9;margin-top:19px;text-wrap:balance}
.overline{display:flex;align-items:center;gap:10px;color:var(--gold);font-size:11px;letter-spacing:.2em;text-transform:uppercase}
.overline:after{content:'';height:1px;background:linear-gradient(90deg,#efc27d80,transparent);flex:1}
h2{font:clamp(38px,4vw,65px)/1.08 Georgia,serif;letter-spacing:-.045em;text-wrap:balance;margin:12px 0}
em{color:var(--gold)}
.sub{font-size:14px;color:#c1d7dc;line-height:1.6}
.presets{flex-wrap:wrap;gap:6px;margin:19px 0 12px}
.presets button{padding:7px 12px;font-size:12px;white-space:nowrap;font-weight:500;background:#08202a;color:#d5e5e4}
.presets button[aria-pressed=true]{background:#204640;border-color:#7ce8d592;color:#afefdc}
textarea{background:#041219aa;border-radius:12px;border:1px solid #98d4e055;padding:14px 15px;width:100%;resize:vertical;min-height:70px;line-height:1.48;display:block;outline-color:var(--gold)}
textarea:focus{border-color:var(--gold)}
#steps{margin:11px 0 14px}
.line{gap:12px;border-bottom:1px solid #d3e5e521;min-height:46px}
.line i{font:italic 18px Georgia,serif;color:var(--gold);flex:none}
.line small{color:var(--green);white-space:nowrap;font-size:12px}
.line select{border:0;background:var(--ink);border-radius:6px;flex:1;min-width:0;padding:7px;font-size:14px}
.line.unresolved select,.line.unresolved small,#warning{color:#ffb99c}
#warning{margin:8px 0;font-size:13px}
.primary{color:#16222b;background:linear-gradient(118deg,#ffdea2,#ecb76f);padding:13px 22px;font-size:15px;border:0;gap:12px}
.primary:hover:enabled{color:#0a2631;background:#ffe4a5}
#clear{border:none;background:none;color:#b4d8d4;margin-left:auto}
#clip{max-width:100%;margin:2px 0 15px}
#result{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:22px}
#result button,#files a{font-size:12px;padding:8px 12px}
#result .selected{color:#082429;background:#88e6cf}
#files{margin:13px auto 0;justify-content:center;flex-wrap:wrap;gap:7px}
#files:empty,#result:empty{display:none}
#files a{color:#ffe2ae}
footer{border-top:1px solid #dbbe7944;padding:18px 0;color:#94bcc0;font-size:12px;justify-content:space-between}
footer strong{font-weight:500;color:#e6cca5}
dialog{width:min(94vw,490px);max-height:90dvh;overflow:auto;background:#0c2531;color:var(--light);border:1px solid #e7b36a77;border-radius:18px;padding:24px;box-shadow:0 30px 90px #0008}
dialog::backdrop{background:#020c13b5}
dialog h2{font-size:32px}
dialog p{color:#c8dada;font-size:14px;margin:12px 0}
@media(max-width:800px){
.wrap{max-width:590px}
.layout{display:flex;flex-direction:column;margin:23px 0;gap:24px}
figure,section{width:100%}
.art{max-width:min(42vh,81vw,390px)}
header{height:64px;gap:5px}.logo{width:34px}h1{font-size:28px}
h2{font-size:36px;margin:6px 0}
#about,#back{font-size:12px;padding:7px 10px}
.gauge{gap:6px;font-size:12px;margin-top:18px}
output{min-width:76px}
#caption{margin-top:10px;font-size:12px}
.sub{font-size:13px}.overline{font-size:10px}
.presets{margin:12px 0 10px;flex-wrap:nowrap;overflow:auto;scrollbar-width:thin}
footer{flex-wrap:wrap}
}
@media(max-width:410px){#local{font-size:0}#clear{padding-inline:4px}button,a{font-size:13px;padding:10px 12px}.primary{font-size:14px;padding:12px 14px}#scatter{padding:6px 9px}}
</style>
<div class="wrap">
<header>
<svg class="logo" viewBox="0 0 50 58" fill="none" stroke="#efc27d" stroke-width="1.5"><circle cx="25" cy="26" r="14"/><path d="M13 2C14 15 36 15 37 2M25 40v15m-10-8h20M25 11L4 26l21 15 21-15z"/><path d="M25 16l2 8 6 2-6 2-2 8-2-8-6-2 6-2z" fill="#97efdd"/></svg>
<h1>Hermes</h1><span id="local">On this device</span>
<button id="about">How it works</button>
<a id="back" href="#forge">Forge</a>
</header>
<div class="layout">
<figure>
 <div class="art"><canvas id="picture" width="920" height="920"></canvas><img hidden alt="Generated artwork"><canvas id="live" width="620" height="620"></canvas><canvas id="pen" width="620" height="620" aria-label="Draw a path to seed the next run"></canvas></div>
 <div class="gauge" hidden><label for="target">Aim <b></b></label><input id="target" type="range" min="0" max="100"><output></output><button id="scatter">Scatter</button></div>
 <div id="result"></div><p id="caption" role="status"></p><div id="files"></div>
</figure>
<section>
  <div class="overline">Athanor · Pocket edition</div>
  <h2>One gesture. <em>Many forms.</em></h2>
  <p class="sub">Choose a phrase or write your own. Join steps with “then”. Draw on the picture to give them a shape.</p>
  <div class="presets"></div>
  <textarea id="brief" rows="2" maxlength="1000" aria-label="What would you like to make?" spellcheck="false"></textarea>
  <div id="steps"></div>
  <input id="clip" aria-label="Select a short recording" type="file" accept="audio/*,.m4a,.wav,.mp3" hidden>
  <p id="warning" role="alert"></p>
  <div class="actions"><button class="primary" id="run">Run locally <span>→</span></button><button id="listen">Listen</button><button id="clear" hidden>Clear line</button></div>
</section>
</div>
<footer><strong>${specialists.length} specialists · 1 swarm controller</strong><span>${((specialists.length + 1) * 85).toLocaleString('en-US')} parameters · No network required</span></footer>
</div>
<dialog aria-label="How Hermes works">
<h2>Small minds, shared work</h2>
<p>Each of ${specialists.length} tiny networks scores one step for its own engine. They recognize a limited English vocabulary. The numbers are match scores. Check a choice or change it in the menu before running.</p>
<p>Try “Trace an orbit then grow a tree then paint a city”. The orbit shapes the tree. Its branches write the music. Each musical delay sets the length of a bridge. Select a result to keep its files.</p>
<p>In Fireflies, a separate model watches the phases of 64 simulated insects and adjusts how strongly they follow each other. Aim sets their target synchrony. Scatter disrupts the swarm.</p>
<p>A drawing seeds the next run. A new orbit or wave replaces the path. Audio stays here. Downloads can carry the melody. The archive step only saves the text recipe.</p>
<button id="close">Back to Hermes</button>
</dialog>`

// Attach to the host editor or to the tiny standalone page. No global listeners
// or sound survive unmounting the instrument.
export function mountHermes(container, initial = '', seedAnima, seedForest) {
  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' })
  root.innerHTML = markup
  container.replaceChildren(host)
  const $ = (q) => root.querySelector(q),
    on = (q, fn) => ($(q).onclick = fn)
  const brief = $('#brief'),
    steps = $('#steps'),
    result = $('#result'),
    files = $('#files'),
    clip = $('#clip')
  const picture = $('#picture'),
    ink = $('#pen'),
    live = $('#live'),
    img = $('img'),
    range = $('#target')
  const pen = ink.getContext('2d'),
    ctx = live.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const hidden = () => document.hidden || !host.isConnected
  $('#back').hidden = !seedAnima

  let planSteps = [],
    frames = [],
    stroke,
    raw,
    audio,
    timer,
    showing,
    session,
    animation,
    studio,
    urls = [],
    seed = 1
  let target, flies, force, cycle, clock, last, carry
  const warn = (message) => ($('#warning').textContent = message)
  const caption = (message) => ($('#caption').textContent = message)
  function clearURLs() {
    for (const url of urls) URL.revokeObjectURL(url)
    urls = []
  }
  function url(blob) {
    const u = URL.createObjectURL(blob)
    urls.push(u)
    return u
  }
  function link(name, href) {
    const a = document.createElement('a')
    a.download = name
    a.href = href
    a.textContent = '↓ ' + name.split('.').at(-1).toUpperCase().replace(/^MID$/, 'MIDI')
    files.append(a)
  }
  function button(parent, name, fn) {
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = fn
    parent.append(b)
    return b
  }
  function validate() {
    const unresolved = planSteps.some((s) => !s.id)
    $('#run').disabled = !planSteps.length || unresolved
    clip.hidden = !planSteps.some((s) => s.id === 'echo-audio')
    if (planSteps.length) warn(unresolved ? 'Choose a module for the uncertain steps.' : '')
  }
  function cancel() {
    session?.abort()
    session = null
  }
  function read() {
    cancel()
    steps.replaceChildren()
    planSteps = []
    for (const b of root.querySelectorAll('.presets button'))
      b.setAttribute('aria-pressed', String(b.title === brief.value))
    try {
      planSteps = plan(brief.value)
      warn(planSteps.length ? '' : 'Write a phrase or choose an example.')
    } catch (e) {
      warn(e.message)
    }
    planSteps.forEach((s, i) => {
      const row = document.createElement('div')
      row.className = 'line' + (s.id ? '' : ' unresolved')
      const num = document.createElement('i')
      num.textContent = ('0' + (i + 1)).slice(-2)
      const select = document.createElement('select')
      select.setAttribute('aria-label', 'Engine for step ' + (i + 1))
      select.add(new Option('Choose a module…', ''))
      for (const { id, title } of specialists) select.add(new Option(title, id))
      select.value = s.id || ''
      const confidence = document.createElement('small')
      confidence.textContent = s.id ? 'Match ' + s.choices[0].score.toFixed(2) : 'Unsure'
      confidence.title = s.choices.map((d) => d.title + ' ' + d.score.toFixed(3)).join('\n')
      select.onchange = () => {
        cancel()
        s.id = select.value || null
        confidence.textContent = s.id ? 'Your pick' : 'Unsure'
        row.classList.toggle('unresolved', !s.id)
        validate()
      }
      row.append(num, select, confidence)
      steps.append(row)
    })
    validate()
  }
  brief.oninput = read
  brief.onkeydown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#run').click()
  }
  for (const [label, phrase] of recipes) {
    const b = button($('.presets'), label, () => {
      brief.value = phrase
      read()
    })
    b.title = phrase
  }
  function silence() {
    clearTimeout(timer)
    if (audio) {
      audio.close().catch(() => {})
      audio = null
    }
    $('#listen').textContent = 'Listen'
  }
  async function listen() {
    if (audio) return silence()
    if (!showing) return
    try {
      const ac = (audio = new AudioContext())
      $('#listen').textContent = 'Stop'
      await ac.resume()
      if (ac !== audio) return
      if (showing.id === 'echo-voice') {
        const samples = vocalise(showing.song)
        const source = ac.createBufferSource()
        source.buffer = ac.createBuffer(1, samples.length, 24000)
        source.buffer.copyToChannel(samples, 0)
        source.connect(ac.destination)
        source.onended = () => {
          if (ac === audio) silence()
        }
        source.start()
      } else {
        const bus = instrument(ac)
        const start = ac.currentTime + 0.06
        for (const [i, mask] of showing.song.entries()) {
          const count = mask.toString(2).split('1').length - 1
          for (let j = 0; j < 8; j++)
            if (mask & (1 << j)) voice(ac, bus, j, start + i / 3, 0.8 / Math.sqrt(count))
        }
        timer = setTimeout(silence, 17600)
      }
    } catch {
      silence()
      warn('Playback unavailable. Try writing a MIDI file.')
    }
  }
  on('#listen', listen)
  // Fixed simulation steps keep the response independent of display frame rate.
  // The learned coupling is sampled every quarter second.
  function tick() {
    if (cycle++ % 5 === 0) force = steer(flies, target)
    advance(flies, force, 1)
    clock += 0.05
  }
  function illuminate() {
    ctx.clearRect(0, 0, 620, 620)
    const { light, star } = brushO(ctx)
    ctx.save()
    ctx.scale(0.62, 0.62)
    for (const [x, y, a, v] of flies) {
      const theta = x * Math.PI * 2 + 0.05 * clock * v
      const r = 135 + 310 * y
      const X = 500 + r * Math.cos(theta) + 14 * Math.sin(a)
      const Y = 520 + 0.81 * r * Math.sin(theta) + 12 * Math.cos(a)
      const pulse = (0.5 + 0.5 * Math.sin(a)) ** 3
      light(X, Y, 8 + 45 * pulse, '#f8ff6bcc')
      star(X, Y, 3 + 11 * pulse)
    }
    ctx.restore()
    const actual = Math.round(100 * meanField(flies).synchrony)
    $('output').textContent = 'Now ' + actual + '%'
  }
  function move(t) {
    if (hidden() || reduced.matches) return
    carry += Math.min(200, Math.max(0, t - last))
    last = t
    if (carry >= 50) {
      while (carry >= 50) {
        tick()
        carry -= 50
      }
      illuminate()
    }
    animation = requestAnimationFrame(move)
  }
  function restart() {
    cancelAnimationFrame(animation)
    if (!showing?.live) return
    if (reduced.matches) {
      for (let j = 0; j < 120; j++) tick()
      illuminate()
      return
    }
    last = performance.now()
    carry = 0
    move(last)
  }
  function scatter() {
    flies = swarm(seed++)
    cycle = clock = 0
    illuminate()
    restart()
  }
  function adjust() {
    target = Number(range.value) / 100
    $('.gauge b').textContent = range.value + '%'
    cycle = 0
  }
  range.oninput = () => {
    adjust()
    if (reduced.matches) restart()
    caption('Live synchrony · Run again to update the exported sample.')
    if (planSteps.length === 1 && planSteps[0].id === 'monsoon') {
      brief.value = 'Gather fireflies at ' + range.value + '%'
      read()
    }
  }
  on('#scatter', scatter)
  function visibility() {
    if (document.hidden) silence()
    restart()
  }
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener('change', restart)
  function display(index) {
    silence()
    clearURLs()
    cancelAnimationFrame(animation)
    const frame = (showing = frames[index])
    const visual = frames.slice(0, index + 1).findLast((f) => f.draw || f.art) || frame
    Array.from(result.children).forEach((b, j) => b.classList.toggle('selected', j === index))
    files.replaceChildren()
    live.hidden = $('.gauge').hidden = !frame.live
    $('.art').classList.toggle('square', !visual.live)
    img.hidden = !visual.art
    picture.hidden = !!visual.art
    const name = frame.id
    if (visual.art) {
      img.src = url(new Blob([visual.art.data], { type: visual.art.type }))
    } else {
      const c = picture.getContext('2d')
      c.clearRect(0, 0, picture.width, picture.height)
      drawFrame(c, visual, picture.width)
    }
    if (frame.live) {
      range.value = String(Math.round(frame.live.target * 100))
      adjust()
      seed = frame.live.seed
      scatter()
    }
    caption(frame.note)
    for (const { ext, type, data } of frame.files)
      link(name + '.' + ext, url(new Blob([data], { type })))
    if (!visual.art)
      button(files, '↓ PNG', () => {
        const cv = document.createElement('canvas')
        cv.width = cv.height = picture.width
        const c = cv.getContext('2d')
        c.drawImage(picture, 0, 0)
        if (frame.live) c.drawImage(live, 0, 0, cv.width, cv.height)
        const a = document.createElement('a')
        a.download = visual.id + '.png'
        a.href = cv.toDataURL('image/png')
        a.click()
      })
    if (seedAnima && frame.song.some(Boolean))
      button(files, frame.replay ? 'Continue Anima' : 'Seed Anima', () =>
        seedAnima(frame.song, frame.replay),
      )
    if (seedForest && frame.forest) button(files, 'Continue Binah', () => seedForest(frame.forest))
    if (frame.studio)
      button(files, 'Open Echo', () => {
        silence()
        studio = frame.studio({
          onPlant: (song) => {
            const picked = {
              ...frame,
              song,
              studio: undefined,
              title: 'My song',
              note: 'Your 48 steps · Listen or export MIDI',
              files: [],
            }
            frames = [picked]
            list()
            link('Echo.mid', url(new Blob([midi({ chords: song })], { type: 'audio/midi' })))
          },
          onClose: () => {
            studio = undefined
          },
        })
      })
  }
  function list() {
    result.replaceChildren()
    if (frames.length > 1)
      frames.forEach((f, i) => button(result, i + 1 + ' · ' + f.title, () => display(i)))
    display(frames.length - 1)
  }
  async function run(preview = false) {
    cancel()
    const active = (session = new AbortController())
    $('#run').disabled = true
    if (!preview) warn('')
    try {
      const proposed = preview
        ? [{ id: 'monsoon', text: recipes[0][1] }]
        : planSteps.map((s) => ({ ...s }))
      const data = await perform(proposed, {
        points: stroke,
        clip: clip.files[0],
        signal: active.signal,
      })
      if (active.signal.aborted) return
      frames = data
      list()
      if (!preview && showing.play) listen()
      if (!preview && matchMedia('(max-width:800px)').matches)
        $('figure').scrollIntoView({ block: 'nearest' })
    } catch (e) {
      if (!active.signal.aborted) warn(e.message)
    } finally {
      if (session === active) $('#run').disabled = !planSteps.length || planSteps.some((s) => !s.id)
    }
  }
  on('#run', () => run())
  on('#about', () => $('dialog').showModal())
  on('#close', () => $('dialog').close())
  function point(e) {
    const r = ink.getBoundingClientRect()
    const bound = (x) => Math.max(0, Math.min(1, x))
    return [bound((e.clientX - r.left) / r.width), bound((e.clientY - r.top) / r.height)]
  }
  function clear() {
    pen.clearRect(0, 0, 620, 620)
    raw = stroke = undefined
    $('#clear').hidden = true
  }
  on('#clear', clear)
  ink.onpointerdown = (e) => {
    if (!e.isPrimary) return
    ink.setPointerCapture(e.pointerId)
    clear()
    raw = [point(e)]
  }
  ink.onpointermove = (e) => {
    if (!raw || !ink.hasPointerCapture(e.pointerId) || raw.length >= 512) return
    const last = raw.at(-1),
      p = point(e)
    if (Math.hypot(last[0] - p[0], last[1] - p[1]) < 0.004) return
    pen.strokeStyle = '#ffbf69'
    pen.lineWidth = 3
    pen.lineCap = 'round'
    pen.beginPath()
    pen.moveTo(last[0] * 620, last[1] * 620)
    pen.lineTo(p[0] * 620, p[1] * 620)
    pen.stroke()
    raw.push(p)
  }
  ink.onpointercancel = clear
  ink.onpointerup = () => {
    if (!raw || raw.length < 2) return clear()
    stroke = raw
    raw = undefined
    $('#clear').hidden = false
    caption('Path ready · Run locally to use this stroke.')
  }
  brief.value = initial.trim().slice(0, 1000) || recipes[0][1]
  read()
  run(true)
  return () => {
    cancel()
    studio?.()
    clearURLs()
    silence()
    cancelAnimationFrame(animation)
    document.removeEventListener('visibilitychange', visibility)
    reduced.removeEventListener('change', restart)
    host.remove()
  }
}
