import { beat, hatch } from './engines/pneuma.js'
import { backdrop, paint } from './engines/pneuma-art.js'
import { instrument, voice } from './engines/vesper.js'
import { midi } from './engines/midi.js'

export function mountPneuma(container, { plant } = {}) {
  const host = document.createElement('div')
  container.replaceChildren(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
 :host{display:block;background:radial-gradient(ellipse at 22% 20%,#24334d,transparent 60%),#071526;color:#ffeec9;min-height:100vh;font:15px/1.52 system-ui}
 *{box-sizing:border-box}header,nav,.row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
 .shell{margin:auto;max-width:1210px;padding:16px clamp(14px,3vw,40px) 44px}
 header{border-bottom:1px solid #ffa94955;padding-bottom:14px;margin-bottom:24px}
 h1,h2{font:normal 40px/1.06 Georgia,serif;letter-spacing:-.04em;margin:0}
 h1{margin-right:auto}h2{font-size:clamp(31px,3.3vw,46px);margin:9px 0}
 main{display:grid;grid-template-columns:1.1fr 1fr;gap:4%;align-items:start}
 canvas{display:block;width:100%;border-radius:48% 48% 5% 5%;border:1px solid #ffd78e}
 button,select{background:#172b40;border:1px solid #ffda9366;color:#ffdfab;border-radius:25px;padding:9px 14px;min-height:41px;cursor:pointer;font:500 14px system-ui}
 button:hover,select:focus,.hot{background:#ffda93;color:#162039}
 small,summary{color:#ffda93}summary{cursor:pointer}small{font-size:12px;letter-spacing:.11em;text-transform:uppercase}
 nav{margin:14px 0}p{color:#c2cfde;margin:9px 0 15px}
 .card{border-block:1px solid #ffda9344;padding:14px 0;margin:15px 0}
 strong,b{color:#99f3da;font-weight:500}strong{font:normal 25px Georgia}
 .row{justify-content:space-between}#span{min-height:46px}
 #bars{display:flex;gap:3px;height:51px;align-items:end;margin:10px 0}
 i{flex:1;background:#97e9dc;border-radius:4px}label{cursor:pointer}
 input{accent-color:#ffc982;width:17px;height:17px;vertical-align:middle}
 @media(max-width:820px){main{display:block}section{margin-top:20px}.shell{max-width:570px}button,select{font-size:13px;padding:8px 10px}h1{font-size:31px}header{margin-bottom:12px}}
 </style><div class="shell"><header><h1>☿ Pneuma</h1><button id="sound">Sound</button><button id="new">New sky</button></header>
 <main><div><canvas width="1000" height="1000" aria-label="Lantern moth visiting three flowers. Colored stars record its choices."></canvas>
 <nav><button class="hot" id="play"></button><button id="step">Step</button><button id="night">Next dream</button><button id="child">Next life</button></nav>
 <div class="row"><small>Weather · last 48 beats</small><span id="time"></span></div><div id="bars"></div>
 <nav><button id="shift">Turn the world</button><label><input type="checkbox" id="wind"> Wind takes over</label></nav></div>
 <section><small>Athanor · The breath of a moth</small><h2>What survives a life?</h2>
 <p>A moth learns which notes lead to nectar. Turn the world to change their meaning. At night it tries a different future.</p>
 <div class="card"><div class="row"><strong id="gen"></strong><span id="energy"></span></div>
 <p id="span"></p><div class="row"><span id="mind"></span><b id="self"></b></div><p id="plan"></p><div id="song"></div></div>
 <small>Fork this moment</small><p>Give a twin the same memories and weather. Take one ability away and let both lives unfold.</p>
 <nav><select id="rule" aria-label="Twin condition"><option value="test">No curiosity</option><option value="dream">No dreams</option><option value="culture">No inheritance</option></select><button class="hot" id="fork">Fork now</button></nav>
 <div id="result"></div>
 <nav><button id="run">Live 3 lives</button><button id="save">Save MIDI</button><button id="plant">Grow forest</button></nav>
 <details><summary>Inside the creature</summary>
 <p>Coral, jade and violet are three flowers. The beaded rings show nectar. A low note calls a flower and a high note answers. The twin plays on the right.</p>
 <p>Each probe costs 0.18 energy. Two different notes under the same wind reveal whether choice mattered. Control estimates the share of successful tests with one initial vote on each side.</p>
 <p>Each waking moth imagines two visits ahead. It trusts whichever memory predicted recent landings better. Every ninth waking beat leads to sleep. It replays three surprises and tries its dreamed key upon waking.</p>
 <p>Each life ends after 36 beats or when energy runs out. A new moth starts with a softened copy of a three-note map. The forest grows from the last 48 beats, repeating a shorter melody if necessary. This is a simulation of learning. Inner experience remains an open question.</p></details></section></main></div>`
  const $ = (s) => root.querySelector(s),
    text = (id, v) => ($('#' + id).textContent = v)
  const cv = $('canvas'),
    c = cv.getContext('2d'),
    cache = document.createElement('canvas')
  cache.width = cache.height = 1000
  backdrop(cache.getContext('2d'))
  const names = ['Coral', 'Jade', 'Violet'],
    notes = ['Sun', 'Moon', 'Star']
  let w = hatch(),
    twin,
    origin,
    rule,
    ac,
    buses,
    timer,
    anim,
    started = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  function display() {
    const e = w.history.at(-1)
    paint(c, w, 1, cache)
    text('time', w.seed + ' · Beat ' + w.time)
    text('gen', 'Life ' + w.generation + ' · ' + w.moth.age + '/36')
    text('energy', w.moth.energy.toFixed(2) + ' energy')
    text(
      'span',
      e.death
        ? 'Life ' + e.generation + ' ended. A new moth wakes with a map.'
        : e.asleep
          ? 'Dreaming of ' +
            notes[e.dream.key] +
            ' after replaying beats ' +
            e.dream.sources.join(', ') +
            '.'
          : notes[e.key] +
            ' led to ' +
            names[e.site] +
            ' · ' +
            e.gain.toFixed(2) +
            ' nectar. ' +
            (e.self === null
              ? ''
              : e.self
                ? 'A second note changed the landing.'
                : 'Both notes landed together. The wind chose.'),
    )
    text('mind', e.mode + ' memory · ' + w.tests + ' probes')
    text('self', Math.round(e.control * 100) + '% control')
    text(
      'plan',
      'Imagined nectar over two visits · ' +
        notes.map((n, i) => n + ' ' + e.values[i].toFixed(2)).join('  '),
    )
    text(
      'song',
      w.song
        ? 'Inherited map · ' + w.song.map((row) => names[row.indexOf(Math.max(...row))]).join(' / ')
        : 'First life · no inherited map',
    )
    $('#bars').innerHTML = w.history
      .map(
        (h) =>
          '<i style="height:' +
          h.weather * 100 +
          '%;background:' +
          (h.asleep ? '#ffc678' : h.death ? '#ff8888' : '') +
          '"></i>',
      )
      .join('')
    text(
      'result',
      twin
        ? 'Since beat ' +
            origin.time +
            ' · ' +
            (w.nectar - origin.nectar).toFixed(2) +
            ' nectar here, ' +
            (twin.nectar - origin.nectar).toFixed(2) +
            ' for the twin.'
        : '',
    )
  }
  function fork() {
    twin = structuredClone(w)
    origin = { time: w.time, nectar: w.nectar }
    rule = $('#rule').value
    display()
  }
  function move(shift = false, sound = false) {
    const opts = { shift, cut: $('#wind').checked }
    const a = beat(w, opts),
      b = twin && beat(twin, { ...opts, [rule]: false })
    if (sound && ac)
      [a, b].forEach((e, i) => {
        if (!e) return
        voice(ac, buses[i], e.asleep ? 7 : e.key, ac.currentTime, 0.5)
        if (!e.asleep) voice(ac, buses[i], 4 + e.site, ac.currentTime + 0.18, 0.4)
      })
  }
  function pause() {
    clearInterval(timer)
    timer = null
    cancelAnimationFrame(anim)
    text('play', 'Play')
  }
  function tick(shift = false) {
    move(shift, true)
    display()
    if (reduced || !timer) return
    cancelAnimationFrame(anim)
    started = performance.now()
    function fly(now) {
      const p = Math.min(1, Math.max(0, (now - started) / 590))
      paint(c, w, p, cache)
      if (p < 1) anim = requestAnimationFrame(fly)
    }
    anim = requestAnimationFrame(fly)
  }
  function play() {
    if (timer) return
    timer = setInterval(() => tick(), 740)
    text('play', 'Pause')
  }
  $('#play').onclick = () => (timer ? pause() : play())
  $('#step').onclick = () => {
    pause()
    tick()
  }
  $('#shift').onclick = () => tick(true)
  $('#new').onclick = () => {
    w = hatch((w.seed % 0xffffffff) + 1)
    twin = null
    move()
    fork()
  }
  $('#rule').onchange = $('#fork').onclick = fork
  for (const id of ['night', 'child', 'run'])
    $('#' + id).onclick = () => {
      pause()
      const target = w.generation + (id === 'run' ? 3 : 1)
      do {
        move()
      } while (id === 'night' ? !w.history.at(-1).asleep : w.generation < target)
      display()
    }
  $('#sound').onclick = () => {
    if (ac) {
      ac.close()
      ac = null
      text('sound', 'Sound')
      return
    }
    ac = new AudioContext()
    ac.resume()
    const out = instrument(ac)
    buses = [-0.8, 0.8].map((v) => {
      const p = ac.createStereoPanner()
      p.pan.value = v
      p.connect(out)
      return p
    })
    text('sound', 'Mute')
    play()
  }
  const song = () => Array.from({ length: 48 }, (_, i) => w.music[i % w.music.length])
  $('#save').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([midi({ chords: song() })], { type: 'audio/midi' }))
    a.download = 'Pneuma-' + w.seed + '-' + w.time + '.mid'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  $('#plant').hidden = !plant
  $('#plant').onclick = () => plant(song())
  const hide = () => {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', hide)
  move()
  fork()
  pause()
  if (!reduced) play()
  return () => {
    pause()
    ac?.close()
    document.removeEventListener('visibilitychange', hide)
    host.remove()
  }
}
