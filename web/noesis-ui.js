import { sow, encode } from './engines/binah.js'
import { exampleSong } from './engines/echo-voice.js'
import { midi } from './engines/midi.js'
import { instrument, voice } from './engines/vesper.js'
import { probes, gifts, trial, bequest } from './engines/noesis.js'
import { backdrop, render, names, signs } from './engines/noesis-art.js'

const end = probes + gifts
const pct = (x, digits = 1) => (x * 100).toFixed(digits) + '%'
const label = { linked: 'Linked', echo: 'Echo', even: 'Equal' }
const markup = `<style>
:host{display:block;min-height:100vh;color-scheme:dark;color:#fff2d9;--muted:#c1bfd4;--gold:#ffd196;--mint:#99f3da;--rose:#ffacb6;--edge:#f5c29244;background:radial-gradient(ellipse at 21% 27%,#251e3e,transparent 57%),#0c1022;font:15px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:normal}
*{box-sizing:border-box}
[hidden]{display:none!important}
.shell{width:min(1250px,100%);margin:auto;padding:0 clamp(15px,3vw,50px) 45px}
header,.row,nav,.pair,.actions,.choices,.top,.spread{display:flex;align-items:center;gap:9px}
header{padding:18px 0 15px;border-bottom:1px solid var(--edge);margin-bottom:26px}
.logo{width:49px;height:49px;color:var(--gold)}
h1,h2,h3,figure,p{margin:0}
h1,h2,h3{font:normal 40px/1.04 Georgia,serif;letter-spacing:-.042em}
h2{font-size:clamp(34px,3.6vw,50px);margin:9px 0 10px}
h3{font-size:30px;margin:4px 0 8px}
small,output{color:var(--muted);font-size:13px}
.super{color:var(--gold);text-transform:uppercase;font-size:11px;font-weight:650;letter-spacing:.18em}
button,select{background:#191e37;color:#ffe7c1;min-height:42px;line-height:1.3;font:500 14px system-ui;border-radius:24px;padding:8px 15px;border:1px solid var(--edge);cursor:pointer;touch-action:manipulation}
button:hover,button:focus-visible,select:focus-visible{border-color:var(--gold);background:#32304b}
button.primary,button[aria-pressed=true]{background:var(--gold);color:#221627;border-color:transparent}
button:disabled{opacity:.52;cursor:default}
button.link{border:0;background:none;color:var(--gold);padding:3px;text-decoration:underline;text-underline-offset:4px}
header button:first-of-type,.right{margin-left:auto}
main{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(405px,.95fr);align-items:start;gap:clamp(22px,4vw,62px)}
canvas{width:100%;display:block;aspect-ratio:1;border-radius:17% 17% 7% 7%}
nav{margin-top:14px}
#play{min-width:88px}
input[type=range]{width:100%;accent-color:var(--gold);height:27px;margin:0;cursor:pointer;min-width:0}
#scrub{margin:8px 0 0}
.spread{justify-content:space-between}
p{color:var(--muted);max-width:62ch}
.choices{justify-content:space-between;margin-top:18px;gap:5px}
.choices button{flex:1}
.choices span{margin-right:8px}
#weather{display:grid;grid-template-columns:auto 1fr 48px;gap:14px;margin:12px 0 4px;align-items:center}
output{text-align:right;color:var(--gold);font-size:15px}
.actions{flex-wrap:wrap;gap:7px}
.modes{margin:9px 0 11px;font-size:14px;gap:4px 16px}
.modes label{display:flex;gap:7px;align-items:center;min-height:36px;cursor:pointer}
.modes input{accent-color:var(--gold);width:18px;height:18px;margin:0}
#trace{display:block;width:100%;height:65px;margin:9px 0 2px}
#comparison{color:var(--mint);font-size:14px}
.rule{margin:16px 0;border:0;border-top:1px solid var(--edge)}
.pair{align-items:stretch;gap:20px;margin:10px 0}
.pair>div{flex:1;min-width:0}
.linked{color:var(--mint)}
.echo{color:var(--rose)}
.meter{height:5px;border-radius:20px;background:#bdc6fd21;overflow:hidden;margin:10px 0}
.meter span{display:block;background:currentColor;height:100%;border-radius:20px}
.pair b{font:normal 27px Georgia,serif;letter-spacing:-.035em}
.pair small{display:block;line-height:1.55}
#stage{color:var(--gold)}
#decision{color:#fff2d9;min-height:42px;font-size:14px}
details{border-top:1px solid var(--edge);padding-top:12px;margin-top:14px}
summary{cursor:pointer;color:var(--gold);padding:3px 0}
details p,dialog p{margin:9px 0}
table{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}
th,td{text-align:right;padding:6px 0 6px 5px;border-bottom:1px solid #f5c29226}
th{font-weight:500;color:var(--muted)}
th:first-child,td:first-child{padding-left:0;text-align:left}
#result{margin-top:16px;padding:18px 0 0;border-top:1px solid var(--edge)}
#result .actions{margin-top:12px}
#summary{font-size:14px}
#experiment{margin-top:12px}
#frozen{margin:10px 0;color:var(--mint)}
#frozen span{display:block;margin-top:5px}
dialog{max-width:min(94vw,530px);padding:25px;max-height:90dvh;border:1px solid var(--edge);border-radius:18px;background:#161932;color:inherit}
dialog::backdrop{background:#030615b9}
#notice{color:var(--rose)}
@media(max-width:840px){
.shell{max-width:610px}
main{display:flex;flex-direction:column;gap:0}
section,figure{width:100%}
header{margin-bottom:15px}
section{display:contents}
.topline{order:-2;margin-bottom:14px}
figure{order:-1}
#tools{order:1}
#beliefs{margin-top:12px}
.rule{display:none}

h1{font-size:34px}
.logo{width:38px}
}
@media(max-width:520px){
:host{font-size:14px}
header{padding:12px 0}
header .super{display:none}
button,select{font-size:13px;padding:7px 12px}
.pair b{font-size:24px}
.pair>div>.spread{gap:3px}
.pair{gap:14px}
nav{gap:6px;margin-top:9px}
h2{margin-top:4px}
#play{min-width:70px}
#stage,small{font-size:12px}
}
@media(max-width:370px){
header{gap:4px}h1{font-size:30px}.logo{display:none}
.pair b{font-size:20px}
button,select{padding:6px 8px}
#play{min-width:57px}
.choices span{margin-right:0}
}
</style>
<div class="shell">
<header>
<svg class="logo" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="26" cy="26" r="20"/><circle cx="26" cy="26" r="8"/><path d="M1 26 Q26 3 51 26 Q26 49 1 26M26 0v17M26 35v17M10 7l6 7m26-7-6 7M10 45l6-7m26 7-6-7"/><circle cx="26" cy="26" r="3" fill="currentColor"/></svg>
<h1>Noesis</h1><div class="super">✦ Athanor</div><button id="guide">Guide</button><button id="print">Save art</button>
</header>
<main>
<figure>
<canvas width="1000" height="1000" role="img" aria-label="A winged eye follows two paths from the sun, moon and star to three gardens."></canvas>
<nav aria-label="Playback"><button id="play" class="primary">Play</button><button id="step">Step</button><button id="hear" aria-pressed="false">Sound</button><button class="right" id="finish">See result</button></nav>
<input id="scrub" type="range" min="1" value="1" max="48" aria-label="Inspect a beat">
<div class="spread"><small id="stage"></small><small>18 probes · 30 gifts</small></div>
</figure>
<section>
<div class="topline"><span class="super">The rain mirror</span><h2>Who moved the rain?</h2>
<p>Two learners play different keys and watch the same rain. Can they tell whose touch moves the water?</p></div>
<div id="tools">
<div class="choices" role="group" aria-label="Choose a grove"><span>Water the</span><button>West</button><button>Vale</button><button>East</button></div>
<label id="weather">Wind<input id="wind" type="range" value="30" min="0" max="100" step="5"><output for="wind"></output></label>
<div class="actions modes"><label><input type="checkbox" id="turn"> Move the pipes</label><label><input type="checkbox" id="reconsider"> Keep learning</label></div>
<div class="actions"><button id="cut">Cut the link</button><button id="fresh">New trial</button><button class="link" id="illusion">False certainty</button></div>
</div>
<div id="beliefs"><hr class="rule"><div class="spread"><span class="super">Belief in control</span><small id="seed"></small></div>
<div class="pair">${['linked', 'echo'].map((id) => '<div class="' + id + '"><div class="spread">' + label[id] + '<b></b></div><div class="meter"><span></span></div><small></small><small></small></div>').join('')}</div>
<p id="decision"></p>
<svg id="trace" viewBox="0 0 480 64" preserveAspectRatio="none" role="img" aria-label="Belief in control over time. The dotted line marks the first gift."><path d="M0 3H480M0 32H480M0 61H480" stroke="#ffd19636"/><path d="M180 0V64" stroke="#ffd196" stroke-dasharray="3 4"/><path id="rose" fill="none" stroke="#ffacb6" stroke-width="2.4"/><path id="green" fill="none" stroke="#99f3da" stroke-width="2.4"/></svg>
<p id="comparison"></p>
</div>
<div id="result" hidden>
<h3>The inheritance</h3><p id="opening"></p>
<table><thead><tr><th>Garden</th><th>Drops</th><th id="chosen">Vale</th><th>Forest</th></tr></thead><tbody></tbody></table>
<p id="summary"></p>
<small>Canopy averaged over the next 48 dawns. Equal gives each grove ten drops.</small>
<div class="actions"><select aria-label="Choose a future" id="future"><option value="linked">Linked</option><option value="echo">Echo</option><option value="even">Equal</option></select><button id="enter" class="primary">Enter Binah</button><button id="save">Save forest</button><button id="music">MIDI</button></div>
<small id="saved"></small>
</div>
<details id="experiment"><summary>Hold the weather still</summary>
<p>Replay this instant with the same wind. Which key would change where the drop lands on the linked side?</p>
<div class="actions" id="keys"><button>Sun</button><button>Moon</button><button>Star</button></div>
<div id="frozen" aria-live="polite"></div>
</details>
<small id="notice" role="status"></small>
</section></main>
<dialog aria-labelledby="title"><div class="spread"><h3 id="title">The rain mirror</h3><button id="close">Close</button></div>
<p>Choose a grove. Each key has a secret destination. A gust can replace it with a random drop. Wind sets the long-run strength of that interference. At 100% every key is disconnected.</p>
<p>For 18 beats, Linked’s keys steer the rain when the wind allows. Echo tries its own sequence while watching a replay of Linked’s rain. The eye follows Linked. Mint is Linked on the left channel, rose is Echo on the right. Low bells are keys, high bells are rain.</p>
<p>Each learner weighs 18 possible connections against independent rain. The bars show belief in any connection. If at least 80% of total belief supports one key for your grove, the learner commits. Otherwise it follows a balanced schedule.</p>
<p>Both then get their own copies of the pipes and the same wind for 30 drops. Move the pipes rotates every destination just before the first gift, at the dotted line. Keep learning lets them update their beliefs from the last 18 beats, including gifts. Leave it off to freeze their original decision. Use the slider to revisit any beat. Hold the weather still to try different keys yourself. False certainty opens a real trial in which chance fools the learner.</p>
<p>The trees alive at sealing are gone when the water arrives 60 dawns later. Choose a future to keep. Read the 144-byte seed in an updated Binah page. MIDI saves the corresponding performance for Linked or Echo.</p>
<p>You supply the goal. These numbers measure a model’s beliefs about control. Whether any system has an inner experience is a separate, open question.</p></dialog></div>`

export function mountNoesis(container, { world = sow(exampleSong()), enter } = {}) {
  const el = document.createElement('div')
  const root = el.attachShadow({ mode: 'open' })
  root.innerHTML = markup
  container.replaceChildren(el)
  const $ = (s) => root.querySelector(s)
  const text = (s, t) => ($(s).textContent = t)
  const on = (s, f) => ($(s).onclick = f)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const ctx = $('canvas').getContext('2d')
  const cache = document.createElement('canvas')
  cache.width = cache.height = 1000
  const settings = { seed: 417, goal: 1, wind: 30, turn: false, reconsider: false }
  let comparison,
    run,
    step = 1,
    playing = false,
    frame,
    last,
    started,
    ac,
    channels,
    dead = false
  const beat = 620
  const paint = (phase = 1) => render(ctx, run, step, phase, cache)
  function listen() {
    if (!ac || ac.state !== 'running') return
    const t = ac.currentTime + 0.02
    for (const [id, idx] of [
      ['linked', 0],
      ['echo', 1],
    ]) {
      const entry = run[id].log[step - 1]
      voice(ac, channels[idx], entry.key, t, 0.58)
      voice(ac, channels[idx], 6 - entry.site, t + 0.19, 0.46)
    }
  }
  function playback() {
    text('#play', playing ? 'Pause' : step === end ? 'Replay' : 'Play')
    $('#step').disabled = $('#finish').disabled = step === end
  }
  function pause() {
    playing = false
    cancelAnimationFrame(frame)
    playback()
  }
  function result() {
    const { goal, heirs } = run
    text(
      '#opening',
      'Sealed at dawn ' +
        run.seal +
        '. At dawn ' +
        run.opened +
        ', the water reaches a forest with no surviving tree from the sealing.',
    )
    text('#chosen', names[goal])
    $('tbody').innerHTML = Object.entries(heirs)
      .map(
        ([id, r]) =>
          '<tr class="' +
          id +
          '"><td>' +
          label[id] +
          '</td><td>' +
          (id === 'even' ? 10 : run[id].water[goal]) +
          '/30</td><td>' +
          pct(r.cover, 2) +
          '</td><td>' +
          pct(r.forest, 2) +
          '</td></tr>',
      )
      .join('')
    const points = (key) => {
      const value = (heirs.linked[key] - heirs.even[key]) * 100
      return (value > 0 ? '+' : '') + value.toFixed(2)
    }
    text(
      '#summary',
      'Linked vs equal in percentage points · ' +
        names[goal] +
        ' ' +
        points('cover') +
        ' · forest ' +
        points('forest'),
    )
  }
  function refresh(ring = true) {
    const { goal, seed, wind } = run
    const probing = step <= probes
    $('#scrub').value = step
    text('#seed', 'Trial ' + seed)
    text(
      '#stage',
      probing ? 'Probe ' + step + ' / ' + probes : 'Gift ' + (step - probes) + ' / ' + gifts,
    )
    for (const id of ['linked', 'echo']) {
      const panel = $('.pair .' + id)
      const { key, site, water, model } = run[id].log[step - 1]
      panel.querySelector('b').textContent = pct(model.agency)
      panel.querySelector('.meter span').style.width = pct(model.agency)
      const [event, amount] = panel.querySelectorAll('small')
      event.textContent = signs[key] + ' → ' + names[site]
      amount.textContent = probing
        ? 'Best route ' + pct(model.certainty)
        : water[goal] + ' drops to ' + names[goal]
    }
    for (const [id, path] of [
      ['linked', '#green'],
      ['echo', '#rose'],
    ]) {
      const points = run[id].log
        .slice(0, step)
        .map(({ model }, i) => 'L' + (i * 10 + 5) + ' ' + (61 - 58 * model.agency))
        .join(' ')
      $(path).setAttribute('d', 'M0 32 ' + points)
    }
    const choice = (id) => signs[run[id].log[step - 1].model.key] ?? 'all three'
    const policy = run.reconsider ? 'Keep learning' : 'Frozen'
    const other = run.reconsider ? 'frozen' : 'keep learning'
    const current = run.linked.log[step - 1]
    const start = run.linked.log[probes - 1].model
    let decision
    if (step < probes) {
      decision =
        wind === 100
          ? 'All keys are disconnected. Any apparent link comes from chance.'
          : 'Only Linked can steer between gusts. Echo sees the very same drop, whatever key it tries.'
    } else {
      const state =
        wind === 100
          ? 'All keys are disconnected. '
          : run.turn
            ? 'Every pipe shifts at gift one. '
            : 'Each learner gets its own pipes. '
      decision = state + 'Linked favors ' + choice('linked') + '. Echo favors ' + choice('echo') + '.'
      if (wind === 100 && start.key !== null)
        decision =
          state +
          'Linked backed ' +
          signs[start.key] +
          ' at ' +
          pct(start.certainty) +
          '. ' +
          (current.model.key === null
            ? 'It has since withdrawn that bet.'
            : 'Both receive identical rain.')
    }
    text('#decision', decision)
    text(
      '#comparison',
      step > probes
        ? 'Linked · ' +
            policy +
            ' ' +
            current.water[goal] +
            ' drops · ' +
            other +
            ' ' +
            comparison.linked.log[step - 1].water[goal]
        : 'The dotted line marks the first gift.',
    )
    $('#result').hidden = step !== end
    if (step === end) {
      pause()
      result()
    }
    $('#frozen').replaceChildren()
    for (const btn of root.querySelectorAll('#keys button')) {
      btn.disabled = false
      btn.setAttribute('aria-pressed', 'false')
    }
    playback()
    paint(playing && !reduce.matches ? 0 : 1)
    if (ring) listen()
  }
  function tick(ms) {
    if (!playing || dead) return
    if (started === undefined) started = ms
    if (ms - started >= beat) {
      started = ms
      step++
      refresh()
    } else if (!reduce.matches && (!last || ms - last >= 33)) {
      paint((ms - started) / beat)
      last = ms
    }
    if (playing) frame = requestAnimationFrame(tick)
  }
  function play(ring = true) {
    if (step === end) step = 1
    started = undefined
    playing = true
    refresh(ring)
    frame = requestAnimationFrame(tick)
  }
  function seek(n) {
    pause()
    step = n
    refresh()
  }
  function reset(at = 1) {
    const keepPlaying = playing
    const atEnd = step === end
    pause()
    if (settings.seed !== run?.seed) backdrop(cache.getContext('2d'), settings.seed)
    run = bequest(world, settings)
    comparison = trial({ ...settings, reconsider: !run.reconsider })
    for (const name of ['turn', 'reconsider']) $('#' + name).checked = run[name]
    step = at
    $('#future').value = 'linked'
    $('#music').disabled = false
    text('#saved', '')
    text('output', settings.wind + '%')
    $('#wind').value = settings.wind
    text('#cut', settings.wind === 100 ? 'Restore link' : 'Cut the link')
    root
      .querySelectorAll('.choices button')
      .forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === settings.goal)))
    if (step !== end && (keepPlaying || (!reduce.matches && atEnd))) play(false)
    else refresh(false)
  }
  on('#play', () => (playing ? pause() : play()))
  on('#step', () => seek(Math.min(end, step + 1)))
  on('#finish', () => seek(end))
  $('#scrub').oninput = (e) => seek(Number(e.target.value))
  $('#wind').oninput = (e) => text('output', e.target.value + '%')
  $('#wind').onchange = (e) => {
    settings.wind = Number(e.target.value)
    reset(step)
  }
  root.querySelectorAll('.choices button').forEach(
    (btn, goal) =>
      (btn.onclick = () => {
        settings.goal = goal
        reset(step)
      }),
  )
  for (const name of ['turn', 'reconsider'])
    $('#' + name).onchange = (e) => {
      settings[name] = e.target.checked
      reset(step)
    }
  let previousWind = 30
  on('#cut', () => {
    if (settings.wind !== 100) previousWind = settings.wind
    settings.wind = settings.wind === 100 ? previousWind : 100
    reset(step)
  })
  on('#fresh', () => {
    settings.seed = (settings.seed % 0xffffffff) + 1
    reset()
  })
  on('#illusion', () => {
    previousWind = 30
    Object.assign(settings, { wind: 100, goal: 1, seed: 24026, turn: false, reconsider: false })
    reset(end)
    $('#experiment').open = true
  })
  $('#experiment').ontoggle = () => {
    if ($('#experiment').open) pause()
  }
  root.querySelectorAll('#keys button').forEach(
    (btn, key) =>
      (btn.onclick = () => {
        pause()
        btn.setAttribute('aria-pressed', 'true')
        const a = run.alternatives[step - 1]
        const row = document.createElement('span')
        row.textContent =
          signs[key] +
          ' → ' +
          names[a[key]] +
          (a[key] === run.linked.log[step - 1].site ? ' · same landing' : ' · different landing')
        $('#frozen').append(row)
        if (
          [...root.querySelectorAll('#keys button')].every(
            (b) => b.getAttribute('aria-pressed') === 'true',
          )
        ) {
          $('#frozen').append(
            new Set(a).size === 1 ? 'The wind chose this drop.' : 'The choice mattered on this beat.',
          )
        }
        btn.disabled = true
      }),
  )
  on('#guide', () => {
    pause()
    $('dialog').showModal()
  })
  on('#close', () => $('dialog').close())
  on('#hear', async () => {
    if (ac) {
      ac.close()
      ac = undefined
      text('#hear', 'Sound')
      $('#hear').setAttribute('aria-pressed', 'false')
      return
    }
    try {
      ac = new AudioContext()
      const bus = instrument(ac)
      channels = [-0.77, 0.77].map((pan) => {
        const out = ac.createStereoPanner()
        out.pan.value = pan
        out.connect(bus)
        return out
      })
      await ac.resume()
      if (!ac || dead) return
      text('#hear', 'Mute')
      $('#hear').setAttribute('aria-pressed', 'true')
      if (playing) listen()
      else play()
    } catch {
      ac?.close()
      ac = undefined
      text('#notice', 'Sound unavailable in this browser. The MIDI file plays in a music app.')
    }
  })
  function save(blob, suffix) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'Noesis-' + run.seed + '-' + suffix
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
  on('#print', () => {
    pause()
    paint()
    const suffix = step + '.png'
    $('canvas').toBlob((b) => {
      if (b) save(b, suffix)
    })
  })
  const future = () => $('#future').value
  const archive = () => encode(run.heirs[future()].world)
  $('#future').onchange = () => {
    $('#music').disabled = future() === 'even'
    text('#saved', future() === 'even' ? 'Equal has no performed score.' : '')
  }
  $('#enter').hidden = !enter
  on('#enter', () => enter?.(archive()))
  on('#save', () => {
    save(new Blob([archive()], { type: 'application/octet-stream' }), future() + '.bin')
    text('#saved', 'Open the saved seed with Read in Binah.')
  })
  on('#music', () =>
    save(new Blob([midi({ chords: run[future()].song })], { type: 'audio/midi' }), future() + '.mid'),
  )
  const visibility = () => {
    if (document.hidden) pause()
  }
  document.addEventListener('visibilitychange', visibility)
  reset()
  if (!reduce.matches) play(false)
  return () => {
    dead = true
    pause()
    ac?.close()
    document.removeEventListener('visibilitychange', visibility)
    el.remove()
  }
}
