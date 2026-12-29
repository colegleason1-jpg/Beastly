import { seedWild, seasonWild, censusWild, scorch, kinds } from './engines/wild.js'
import { colors, ground, paintWild, pools } from './engines/wild-art.js'
export function mountWild(container) {
  const host = document.createElement('div')
  container.replaceChildren(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
 :host{display:block;background:radial-gradient(ellipse at 20% 40%,#123743,#061725 70%);color:#fff1c8;font:15px/1.55 system-ui;min-height:100vh}
 *{box-sizing:border-box}
 main{display:grid;grid-template-columns:1.12fr 1fr;max-width:1240px;padding:clamp(15px,4vw,50px);margin:auto;gap:4%;align-items:center}
 canvas{cursor:pointer;width:100%;border-radius:50%;display:block}
 h1,h2{font:normal 46px Georgia,serif;letter-spacing:-.04em;margin:4px 0}h2{font-size:28px}
 p{color:#c0d7de;margin:8px 0 14px}
 button,select{font:inherit;font-size:14px;background:#143448;color:#ffdfa7;min-height:42px;padding:6px 13px;border-radius:25px;border:1px solid #ffd39266;cursor:pointer}
 nav{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}
 button:hover,#play{color:#102537;background:#ffd392}
 small,summary{color:#ffce88;letter-spacing:.08em}summary{cursor:pointer}
 table{width:100%;border-collapse:collapse;text-align:right}td,th{padding:5px 0;border-bottom:1px solid #ffd39235;font-weight:400}th{font-size:13px;color:#bdd2d6}td:first-child,th:first-child{text-align:left}
 svg{width:100%;height:105px;margin-top:9px;background:#04111c77}
 @media(max-width:810px){main{display:block;max-width:560px}h1{font-size:37px}button,select{padding:6px 10px;font-size:13px}}
 </style><main><div><canvas width="1000" height="1000" aria-label="Twelve pools. Each colored bead is one living individual."></canvas>
 <nav><button id="play"></button><button id="step">Step</button><button id="jump">+500 tides</button><button id="new">New sky</button></nav>
 <nav><select aria-label="Pool">${pools.map((_, i) => '<option value="' + i + '">Pool ' + (i + 1) + '</option>').join('')}</select><button id="burn">Burn pool</button><button id="back" hidden>Undo fire</button></nav>
 <p id="local"></p></div><section>
 <small>ATHANOR · THE WILD</small><h1>The twelve pools</h1><p>Lotus feeds moth. Spider hunts moth. Fungus returns the dead to the roots. Who survives when the water changes?</p>
 <h2 id="time"></h2><small id="stats"></small>
 <table><thead><tr><th>Life</th><th>Alive</th><th>Families</th><th>Max gen</th><th>Pace</th></tr></thead><tbody></tbody></table>
 <svg viewBox="0 0 480 105" preserveAspectRatio="none" aria-label="Population history"></svg>
 <small>POPULATIONS · LAST 96 TIDES</small>
 <h2>Can memory earn its keep?</h2><p id="memory"></p>
 <details><summary>How to read this world</summary><p>Touch a pool to inspect it. Each bead is one life. The center shows the resident with the most memory slots, breaking ties by generation. Fire turns residents into litter. Undo returns to the instant before the fire.</p>
 <p>Lotus leaves shelter the last moth in each pool. Faster lives gather more and burn energy faster. Offspring inherit a slightly changed pace. Moths can gain or lose memory slots at birth. Every slot costs energy every tide, even when empty. A remembered poor meal can keep a moth from returning. No vanished species is replaced.</p></details></section></main>`
  const $ = (s) => root.querySelector(s)
  let w = seedWild(),
    focus = 0,
    undo,
    timer
  const cv = $('canvas'),
    cache = document.createElement('canvas')
  cache.width = cache.height = 1000
  ground(cache.getContext('2d'))
  function show() {
    paintWild(cv.getContext('2d'), w, focus, cache)
    $('select').value = focus
    $('#back').hidden = !undo
    $('#time').textContent = 'Tide ' + w.time + ' · Sky ' + w.seed
    $('#stats').textContent = w.serial - 76 + ' births · ' + w.deaths + ' deaths'
    const local = w.life.filter((a) => a.home === focus)
    $('#local').textContent =
      kinds.map((k, i) => k + ' ' + local.filter((a) => a.kind === i).length).join(' · ') +
      ' · Soil ' +
      w.pools[focus].soil.toFixed(2)
    $('tbody').innerHTML = censusWild(w)
      .map(
        (s, k) =>
          '<tr style="color:' +
          colors[k] +
          '"><td>' +
          kinds[k] +
          '</td><td>' +
          s.count +
          '</td><td>' +
          s.families +
          '</td><td>' +
          s.depth +
          '</td><td>' +
          Math.round(s.pace * 100) +
          '%</td></tr>',
      )
      .join('')
    const moths = w.life.filter((a) => a.kind === 1)
    $('#memory').textContent = moths.length
      ? moths.filter((a) => a.capacity).length +
        ' of ' +
        moths.length +
        ' moths inherited room to remember. The largest memory holds ' +
        Math.max(...moths.map((a) => a.capacity)) +
        ' pools. Every founder began with zero.'
      : 'The last moth is gone.'
    const peak = Math.max(60, ...w.history.flat())
    $('svg').innerHTML = colors
      .map(
        (color, k) =>
          '<polyline fill="none" stroke="' +
          color +
          '" stroke-width="2" points="' +
          w.history.map((r, i) => [5 * i, 101 - (r[k] * 96) / peak].join(',')).join(' ') +
          '"/>',
      )
      .join('')
  }
  function pause() {
    clearInterval(timer)
    timer = null
    $('#play').textContent = 'Play'
  }
  function advance(n) {
    for (let i = 0; i < n; i++) seasonWild(w)
    show()
  }
  $('#play').onclick = () => {
    if (timer) return pause()
    timer = setInterval(() => advance(1), 530)
    $('#play').textContent = 'Pause'
  }
  $('#jump').onclick = () => {
    pause()
    advance(500)
  }
  $('#step').onclick = () => {
    pause()
    advance(1)
  }
  $('#new').onclick = () => {
    w = seedWild(w.seed + 1)
    undo = null
    show()
  }
  $('#burn').onclick = () => {
    pause()
    undo = structuredClone(w)
    scorch(w, focus)
    show()
  }
  $('#back').onclick = () => {
    pause()
    w = undo
    undo = null
    show()
  }
  $('select').onchange = (e) => {
    focus = Number(e.target.value)
    show()
  }
  cv.onclick = (e) => {
    const rect = cv.getBoundingClientRect()
    const ds = pools.map(([x, y]) =>
      Math.hypot(
        ((e.clientX - rect.left) * 1000) / rect.width - x,
        ((e.clientY - rect.top) * 1000) / rect.height - y,
      ),
    )
    focus = ds.indexOf(Math.min(...ds))
    show()
  }
  pause()
  show()
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('#play').click()
  return () => {
    pause()
    host.remove()
  }
}
