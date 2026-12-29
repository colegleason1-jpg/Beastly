import { create, tick, census } from './engines/aeon.js'
import { firmament, plate, places } from './engines/aeon-art.js'
const ops = ['left', 'right', 'sense', 'wander', 'invert', 'recall', 'fold', 'join', 'modulate']
export function mountAeon(container) {
  const host = document.createElement('div')
  container.replaceChildren(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
 :host{display:block;min-height:100vh;background:radial-gradient(ellipse at 24% 30%,#291942,transparent 62%),#090f21;color:#fff2d2;font:15px/1.5 system-ui}
 *{box-sizing:border-box}main{display:grid;grid-template-columns:1.12fr 1fr;gap:4%;align-items:start;max-width:1240px;margin:auto;padding:clamp(15px,3vw,42px)}
 h1,h2{font:normal 48px/1.06 Georgia,serif;letter-spacing:-.04em;margin:6px 0}h2{font-size:29px}
 p{color:#c8c6db;margin:7px 0 14px}small,summary{color:#ffd097;letter-spacing:.08em}
 canvas{display:block;width:100%;border-radius:50%;cursor:pointer}
 nav,.pair{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:14px 0}
 button,select{color:#ffe4bb;font:500 14px system-ui;background:#212442;min-height:41px;border:1px solid #ffd68f55;border-radius:24px;padding:7px 13px;cursor:pointer}
 .hot,button:hover{background:#ffd390;color:#151831}
 label,summary{cursor:pointer}input{accent-color:#ffcb87;width:17px;height:17px;vertical-align:middle}
 .pair{justify-content:space-between}.block{border-block:1px solid #ffd68f44;padding:12px 0;margin:13px 0}
 .numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;font-size:13px;color:#c8c6db}
 b{display:block;font:normal 29px Georgia;color:#9deed9}
 #events button{display:flex;width:100%;justify-content:space-between;border-radius:0;border-width:0 0 1px;background:none;color:#ffd390;padding:10px 0}
 #events button:hover{color:white}svg{width:100%;height:78px}
 @media(max-width:850px){main{display:block;max-width:590px}button,select{font-size:13px;padding:7px 10px}section{margin-top:24px}h1{font-size:39px}}
 </style><main><div><canvas width="1000" height="1000" aria-label="A ring of 72 worlds connected by temporary folds"></canvas>
 <nav><button class="hot" id="play">Play</button><button id="step">Step</button><button id="skip">+3,000</button><select id="speed" aria-label="Ticks per frame"><option value="1">1×</option><option value="10">10×</option><option value="100">100×</option></select><button id="new">New sky</button></nav>
 <small>INSIDE THE CENTER JEWEL</small><p id="body"></p><button id="auto">Follow largest body</button></div>
 <section><small>ATHANOR · DEEP TIME</small><h1>Aeon</h1>
 <p>Twenty-four solitary voices begin with one instruction each. Descendants can fold space, remember a meal or join another voice in a single body.</p>
 <div class="pair"><h2 id="time"></h2><small id="seed"></small></div>
 <div class="numbers"></div><svg viewBox="0 0 480 80" preserveAspectRatio="none" aria-label="Population and score diversity sampled every ten ticks"></svg>
 <small style="color:#9deed9">BODIES</small>　<small>DISTINCT SCORES</small>
 <div class="block"><small>CHANGE THE LAWS</small>
 <div class="pair"><label><input id="fold" type="checkbox" checked> Fold space</label><label><input id="join" type="checkbox" checked> Join bodies</label></div>
 <div class="pair"><label><input id="retain" type="checkbox" checked> Feedback</label><label><input id="resonance" type="checkbox"> Interference</label></div>
 <nav><button id="reset">Replay from origin</button><button id="fork">Fork now</button><button id="back" hidden>Return to fork</button></nav>
 <p id="report"></p></div>
 <h2>First appearances</h2><p>Select a discovery to return to that tick. Playing onward rewrites the later history.</p><div id="events"></div>
 <details><summary>How this universe works</summary><p>Gold marks food. Tap a jewel to inspect the nearest body. Each voice follows a mutable score. Longer scores cost more. Voices pool their votes and energy. Children inherit a copy with possible changes.</p><p>Folds last 32 ticks. A stranger can cross one if the far end has more food. Two willing bodies can fuse. Feedback saves a fading trace of the reward for moving. Interference charges each voice extra for every other voice with its ancestral frequency.</p><p>Fork now saves a copy that continues under the current laws. Change a law and compare both paths. Return to fork restores the original instant. Speed changes the number of ticks computed per frame. These ticks have no conversion to Earth years.</p></details></section></main>`
  const $ = (s) => root.querySelector(s)
  const cv = $('canvas'),
    c = cv.getContext('2d'),
    cache = document.createElement('canvas')
  cache.width = cache.height = 1000
  firmament(cache.getContext('2d'))
  const names = ['fold', 'join', 'retain', 'resonance']
  const laws = () => Object.fromEntries(names.map((n) => [n, $('#' + n).checked]))
  let w = create(),
    frames = {},
    branch,
    timer,
    focus
  function pause() {
    clearInterval(timer)
    timer = null
    $('#play').textContent = 'Play'
  }
  function restore(s) {
    pause()
    w = structuredClone(s.world)
    branch = null
    focus = null
    for (const n of names) $('#' + n).checked = s.rules[n]
    frames = Object.fromEntries(Object.entries(frames).filter(([k]) => Object.hasOwn(w.first, k)))
    show()
  }
  function show() {
    const a =
      w.life.find((x) => x.id === focus) ??
      w.life.reduce((b, x) => (!b || x.voices.length > b.voices.length ? x : b), null)
    plate(c, w, a, cache)
    $('#body').textContent = a
      ? 'Body ' +
        a.id +
        ' · generation ' +
        a.depth +
        ' · ' +
        a.energy.toFixed(2) +
        ' energy. ' +
        a.voices
          .map((v) => 'Family ' + v.family + ' · ' + v.score.map((o) => ops[o]).join(' → '))
          .join(' / ')
      : 'All voices have fallen silent.'
    const s = census(w)
    $('#time').textContent = 'Tick ' + w.time.toLocaleString('en-US')
    $('#seed').textContent = 'Sky ' + w.seed
    $('.numbers').innerHTML = [
      ['Bodies', s.bodies],
      ['Families', s.families],
      ['Max gen', s.depth],
      ['Folds', s.gates],
    ]
      .map(([n, v]) => '<div><b>' + v + '</b>' + n + '</div>')
      .join('')
    const peak = Math.max(60, ...w.trace.map((h) => Math.max(h.bodies, h.scores)))
    $('svg').innerHTML = ['bodies', 'scores']
      .map(
        (k, j) =>
          '<polyline fill="none" stroke="' +
          (j ? '#ffd097' : '#9deed9') +
          '" stroke-width="2" points="' +
          w.trace.map((h, i) => [i * 4, 78 - (75 * h[k]) / peak].join(' ')) +
          '"/>',
      )
      .join('')
    $('#back').hidden = !branch
    $('#report').textContent = branch
      ? 'Here / original · ' +
        s.families +
        ' / ' +
        census(branch.twin).families +
        ' families · ' +
        w.mergers +
        ' / ' +
        branch.twin.mergers +
        ' unions'
      : w.births + ' births · ' + w.mergers + ' unions · ' + w.crossings + ' crossings'
    const list = $('#events')
    if (list.childElementCount !== Object.keys(w.first).length || list.dataset.seed !== String(w.seed)) {
      list.dataset.seed = w.seed
      list.replaceChildren()
      for (const [name, t] of Object.entries(w.first)) {
        const btn = document.createElement('button')
        btn.innerHTML = name + '<span>↶ ' + t + '</span>'
        btn.onclick = () => restore(frames[name])
        list.append(btn)
      }
    }
  }
  function go(n) {
    const rules = laws()
    for (let j = 0; j < n; j++) {
      tick(w, rules)
      if (branch) tick(branch.twin, branch.rules)
      for (const name in w.first) if (!frames[name]) frames[name] = { world: structuredClone(w), rules }
    }
    show()
  }
  function play() {
    timer = setInterval(() => go(Number($('#speed').value)), 170)
    $('#play').textContent = 'Pause'
  }
  $('#play').onclick = () => (timer ? pause() : play())
  $('#step').onclick = () => {
    pause()
    go(1)
  }
  $('#skip').onclick = () => {
    pause()
    go(3000)
  }
  $('#fork').onclick = () => {
    pause()
    branch = { world: structuredClone(w), twin: structuredClone(w), rules: laws() }
    show()
  }
  $('#back').onclick = () => restore(branch)
  function reset(seed) {
    pause()
    w = create(seed)
    focus = branch = null
    frames = {}
    show()
  }
  $('#reset').onclick = () => reset(w.seed)
  $('#new').onclick = () => reset(w.seed + 1)
  $('#auto').onclick = () => {
    focus = null
    show()
  }
  cv.onclick = (e) => {
    pause()
    const box = cv.getBoundingClientRect()
    const distance = (a) =>
      Math.hypot(
        ((e.clientX - box.left) * 1000) / box.width - places[a.at][0],
        ((e.clientY - box.top) * 1000) / box.height - places[a.at][1],
      )
    focus = w.life.slice().sort((a, b) => distance(a) - distance(b))[0]?.id
    show()
  }
  show()
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play()
  return () => {
    pause()
    host.remove()
  }
}
