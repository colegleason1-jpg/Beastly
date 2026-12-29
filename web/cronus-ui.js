import { universe, advance, survey, lane } from './engines/cronus.js'
import { freeze, thaw, maxBytes } from './engines/cronus-archive.js'
import { render, firmament } from './engines/cronus-art.js'
import { instrument, voice } from './engines/vesper.js'

const layout = `<style>
:host{display:block;color-scheme:dark;--gold:#f7cc92;--ink:#060c16;--sky:#99e7d6;--text:#f9efdd;--sub:#bcc9d3;--line:#d7eaff30;color:var(--text);font:15px/1.5 system-ui,sans-serif;letter-spacing:0;background:var(--ink)}
*{box-sizing:border-box}[hidden]{display:none!important}
.observatory{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;min-height:max(100svh,770px);overflow:hidden}
.sky{position:absolute;inset:0 0 11%;width:100%;height:89%;z-index:-2;cursor:crosshair}
.observatory:before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(#030812cc,transparent 22%,transparent 59%,#050b16b0 72%,#050b16 89%)}
header,footer,.line,.controls,.identity,.tools,.readings,.dialogHead{display:flex;align-items:center;gap:12px}
header,footer,.observation{margin:0 clamp(20px,4vw,74px)}
header,footer,.line,.dialogHead{justify-content:space-between}
header{padding:24px 0 12px;align-items:flex-start}
.logo{width:49px;stroke:var(--gold);fill:none;stroke-width:1.4}
h1,h2,h3,h4,p{margin:0}
h1,h2,h3,h4{font:normal 38px/1.1 Georgia,'Times New Roman',serif;letter-spacing:-.035em}
h2{font-size:clamp(32px,3.25vw,56px);margin:10px 0 12px;text-wrap:balance}
h3{font-size:32px}h4{font-size:25px;margin-top:20px}
.tag,small{font:500 11px/1.5 system-ui;letter-spacing:.17em;text-transform:uppercase;color:var(--gold)}
.tag{display:block;margin-top:2px}
button,select{display:inline-flex;gap:8px;justify-content:center;align-items:center;min-height:42px;border-radius:6px;background:#0b1626b3;color:var(--text);font:500 14px/1.3 system-ui;padding:9px 15px;border:1px solid var(--line);cursor:pointer;touch-action:manipulation}
button:hover,select:hover,button[aria-pressed=true]{border-color:var(--gold);color:var(--gold)}
button:focus-visible,select:focus-visible{outline:2px solid var(--sky);outline-offset:4px}
button svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;fill:none}
#journal{background:#e2c69517;border-color:#e7c19577;color:var(--gold)}
.status{position:absolute;top:123px;left:clamp(20px,4vw,74px);display:flex;align-items:center;gap:10px;color:var(--sky);font:500 12px/1.5 system-ui;letter-spacing:.09em;text-transform:uppercase}
.status:before{content:'';border-radius:50%;background:currentColor;width:7px;height:7px;box-shadow:0 0 12px}
.observation{display:grid;grid-template-columns:1.6fr 1fr;align-items:end;gap:6%;padding:20px 0}
#story,p{color:var(--sub);max-width:64ch;line-height:1.55}
#story{min-height:47px}
.readings{align-items:flex-end;justify-content:space-between;gap:18px;font-variant-numeric:tabular-nums}
.readings b{display:block;color:var(--text);font:normal 33px Georgia,serif}
.readings small{font-size:10px;letter-spacing:.12em;color:var(--sub)}
#plot{width:100%;height:50px;margin-top:13px;display:block}
footer{padding:15px 0 23px;border-top:1px solid var(--line);flex-wrap:wrap}
#tick{letter-spacing:.08em;color:var(--text);font-variant-numeric:tabular-nums}
#storage{font:13px/1.4 system-ui;color:var(--sub)}
#pause{color:var(--sky)}
#watch{border:none;background:none;color:var(--gold);padding:6px 0}
#tip{font:italic 15px Georgia;color:#e4e6ec;opacity:.86}
dialog{background:#091422;color:var(--text);border:1px solid #ebb97e66;border-radius:15px;width:min(94vw,650px);padding:0;max-height:88dvh;overflow:auto;box-shadow:0 30px 120px #000c}
dialog::backdrop{background:#040714bd;backdrop-filter:blur(7px)}
.dialogHead{position:sticky;top:0;background:#091422fa;border-bottom:1px solid var(--line);padding:18px 23px;z-index:1}
#content{padding:8px 23px 24px}dialog p{margin:9px 0 16px}dialog .tools{flex-wrap:wrap}
.entry{border-bottom:1px solid var(--line);padding:12px 0}
summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:12px}
summary:after{content:'＋';margin-left:auto;color:var(--gold)}
details[open]>summary:after{content:'−'}
summary small{min-width:56px;letter-spacing:.06em;color:var(--sky)}
summary::-webkit-details-marker{display:none}
.entry p{font-size:14px;margin-bottom:6px}
table{width:100%;border-collapse:collapse;margin:13px 0;font-variant-numeric:tabular-nums}
td,th{text-align:right;padding:7px 0 7px 4px;border-bottom:1px solid var(--line);font-weight:400}
td:first-child,th:first-child{text-align:left;padding-left:0}th{color:var(--gold);font-size:13px}
#notice{color:var(--sky)}
.insight{border-left:2px solid var(--sky);padding:0 0 0 14px;margin:16px 0}
@media(max-width:900px){.observation{grid-template-columns:1.3fr 1fr;gap:4%}.tools,.controls{gap:7px}button,select{padding:8px 10px}.readings{gap:7px}.readings b{font-size:27px}#tip{display:none}}
@media(max-width:730px){
 .observatory{min-height:max(100svh,calc(470px + 86vw))}
 header{padding-top:17px}.identity{gap:8px}.logo{width:37px}h1{font-size:29px}
 header .tag{font-size:9px;letter-spacing:.12em}
 .tools button svg{display:none}.tools button{font-size:13px;padding:7px 10px}
 .sky{top:70px;height:max(86vw,calc(100% - 450px))}
 .status{top:90px;font-size:10px}
 .observation{display:block;padding:14px 0}
 #story{min-height:65px;font-size:14px}
 .readings{margin-top:12px}
 #plot{height:35px;margin-top:5px}
 .observatory:before{background:linear-gradient(#050b16 66px,transparent 22%,transparent 43%,#050b16 calc(100% - 365px))}
 footer{padding:10px 0 17px;gap:8px}
 #storage{order:3;width:100%;font-size:12px}
 #tick{font-size:10px}
 #watch{font-size:13px} #pause{padding:8px}
 .line{gap:6px}
 .tag,small{font-size:10px;letter-spacing:.11em}
 h2{font-size:32px}
 .dialogHead{padding:14px}#content{padding:8px 14px 20px}dialog{font-size:14px}
}
@media(max-width:450px){.identity .logo{display:none}.tools button{padding:7px 8px;font-size:12px}header,footer,.observation{margin:0 15px}header{gap:4px}.status{left:15px}h1{font-size:27px}.controls{gap:5px}footer button,footer select{font-size:13px;padding:8px 7px}header .tag{font-size:8px}}
@media(max-width:365px){header .tag{display:none}.tools button{padding:7px 5px}.readings small{font-size:9px}h1{font-size:23px}}
</style>
<div class="observatory">
<canvas class="sky" aria-label="Saturn’s rings. A moving light represents a body. Select one to inspect its last decision."></canvas>
<header>
<div class="identity"><svg class="logo" viewBox="0 0 56 56" aria-hidden="true"><g transform="rotate(-27 28 28)"><circle cx="28" cy="28" r="16"/><ellipse cx="28" cy="28" rx="29" ry="7"/><ellipse cx="28" cy="28" rx="26" ry="4"/><path d="M28 2v17m0 18v17M24 6h8M24 50h8"/></g></svg>
<div><h1>Cronus</h1><span class="tag">Saturn Observatory</span></div></div>
<div class="tools"><button id="sound" aria-pressed="false"><svg viewBox="0 0 20 20"><path d="M2 8v4m4-8v12m4-14v16m4-12v8m4-6v4"/></svg><span>Listen</span></button>
<button id="journal"><svg viewBox="0 0 20 20"><path d="M10 5Q6 2 2 4V16Q6 14 10 17Q14 14 18 16V4Q14 2 10 5V17"/></svg>Journal</button>
<button id="keep">Archive</button></div></header>
<span class="status" id="status"></span>
<div><div class="observation">
<div><div class="line"><small id="mark"></small><span id="tip">Select a light to follow a life</span></div><h2 id="headline"></h2><p id="story"></p></div>
<div><div class="readings"><div><small>Bodies</small><b id="bodies"></b></div><div><small>Cells</small><b id="cells"></b></div><div><small>Joined</small><b id="joined"></b></div><div><small>Records</small><b id="records"></b></div></div>
<svg id="plot" viewBox="0 0 460 50" preserveAspectRatio="none" aria-label="Recent bodies in mint and joined bodies in gold"></svg></div>
</div>
<footer><div class="controls"><button id="pause">Pause</button>
<select id="speed" aria-label="Simulation speed"><option value="4">4 ticks/s</option><option value="32">32 ticks/s</option><option value="256">256 ticks/s</option><option value="0">Full speed</option></select>
<small id="tick"></small></div>
<span id="storage"></span>
<button id="watch">Inspect life <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M6 4H16V14"/></svg></button></footer></div>
<dialog aria-labelledby="title"><div class="dialogHead"><h3 id="title"></h3><button id="close">Close</button></div><div id="content"></div></dialog>
</div>`

const count = (x) => x.toLocaleString('en-US')
const side = (d) => (d === 1 ? 'east' : 'west')
const decimal = (x) => x.toFixed(3)
const storageKey = 'athanor.cronus.v1'
export function mountCronus(container) {
  const host = document.createElement('div')
  const station = container.hasAttribute('data-station')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = layout
  container.replaceChildren(host)
  const $ = (s) => root.querySelector(s)
  const text = (id, s) => ($('#' + id).textContent = s)
  const on = (id, fn) => ($('#' + id).onclick = fn)
  const canvas = $('canvas'),
    c = canvas.getContext('2d')
  const cache = document.createElement('canvas')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const dlg = $('dialog'),
    content = $('#content')
  let w,
    playing = !reduced,
    frame,
    poll,
    closed = false,
    hits = [],
    viewTime = 0,
    previous = 0,
    carry = 0,
    painted = -1,
    focus = 0
  let ac,
    bus,
    lastTone = 0,
    printed = 0,
    topic,
    saveBlocked = false,
    fetching = false
  function status() {
    text('status', (station ? 'Station' : playing ? 'Observing' : 'Paused') + '  ·  Sky ' + w.seed)
    text('pause', station ? (playing ? 'Freeze view' : 'Live view') : playing ? 'Pause' : 'Resume')
    $('#speed').hidden = station
  }
  function save() {
    if (station || saveBlocked || !w) return
    try {
      localStorage.setItem(storageKey, freeze(w))
      text('storage', 'Saved here · tick ' + count(w.time))
    } catch {
      text('storage', 'Temporary session · export to keep')
    }
  }
  function persistOnHide() {
    if (document.hidden) save()
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1, 1950 / Math.max(1, canvas.clientWidth))
    const width = Math.round(canvas.clientWidth * dpr),
      height = Math.round(canvas.clientHeight * dpr)
    if (!width || !height || (cache.width === width && cache.height === height)) return
    canvas.width = cache.width = width
    canvas.height = cache.height = height
    firmament(cache.getContext('2d'))
    paint()
  }
  function paint() {
    hits = render(c, w, viewTime, focus, cache)
  }
  function narrate(force = false) {
    const events = w.events
    if (w.first.across && w.time === w.first.across.time) force = true
    const time = performance.now()
    if (
      !force &&
      time - printed < 7800 &&
      topic &&
      topic.type !== 'waiting' &&
      topic.type !== 'silence' &&
      w.life.length
    )
      return
    const e =
      w.quiet !== null
        ? events.findLast((x) => x.type === 'silence')
        : (events.findLast((x) => x.type === 'across' && w.time - x.time < 50) ?? events.at(-1))
    topic = e ?? {
      time: 0,
      type: 'waiting',
      title: 'Before the first light',
      detail: 'Dust drifts across three rings. Where it gathers enough charge, a body can form.',
    }
    text('mark', 'Field note   /   ' + count(topic.time))
    text('headline', topic.title)
    text('story', topic.detail)
    printed = time
  }
  function readings(force = false) {
    const s = survey(w)
    for (const k of ['bodies', 'cells', 'joined', 'records']) text(k, s[k])
    text('tick', 'Tick ' + count(w.time))
    $('#watch').disabled = !s.bodies
    const peak = Math.max(60, ...w.history.map((p) => p.bodies))
    $('#plot').innerHTML = ['bodies', 'joined']
      .map(
        (key, i) =>
          '<polyline stroke="' +
          (i ? '#f4c585' : '#9be4d6') +
          '" stroke-width="1.65" fill="none" points="' +
          w.history
            .map((p, j) =>
              [(j * 459) / Math.max(1, w.history.length - 1), 48 - (45 * p[key]) / peak].join(' '),
            )
            .join(' ') +
          '"/>',
      )
      .join('')
    narrate(force)
  }
  function reflect() {
    viewTime = w.time + 1
    status()
    readings(true)
    if (cache.width === canvas.width) paint()
  }
  function adopt(world) {
    w = world
    carry = 0
    previous = 0
    focus = 0
    reflect()
  }
  function animate(ms) {
    if (closed) return
    if (playing && !station) {
      const speed = +$('#speed').value
      const dt = previous ? Math.min(0.2, (ms - previous) / 1000) : 0
      const start = performance.now()
      carry = speed ? Math.min(speed, carry + dt * speed) : 120
      const before = w.time
      const joins = w.totals.joined,
        births = w.totals.births
      while (carry >= 1 && performance.now() - start < 10) {
        advance(w)
        carry--
      }
      viewTime = w.time + (speed === 4 ? Math.min(1, carry) : 1)
      if (w.time !== before) {
        readings()
        if (ac && ms - lastTone > 440 && w.life.length) {
          const note = w.totals.joined !== joins ? 0 : w.totals.births !== births ? 2 : 5
          voice(ac, bus, note, ac.currentTime + 0.02, 0.46)
          voice(ac, bus, 4 + (w.life[0].cells[0].kin % 4), ac.currentTime + 0.18, 0.32)
          lastTone = ms
        }
      }
    }
    if (!station && playing && ms - painted > (reduced ? 260 : 45)) {
      paint()
      painted = ms
    }
    previous = ms
    frame = requestAnimationFrame(animate)
  }
  on('pause', () => {
    playing = !playing
    previous = 0
    if (station && playing) pull()
    if (!playing) {
      viewTime = w.time + 1
      save()
      paint()
    }
    status()
  })
  $('#speed').onchange = () => {
    carry = 0
    playing = true
    status()
  }
  on('sound', async () => {
    if (ac) {
      ac.close()
      ac = null
    } else {
      try {
        ac = new AudioContext()
        bus = instrument(ac)
        await ac.resume()
        if (ac && !closed) voice(ac, bus, 1, ac.currentTime, 0.35)
      } catch {
        ac?.close()
        ac = null
        text('storage', 'Audio unavailable')
      }
    }
    $('#sound').setAttribute('aria-pressed', String(!!ac))
    textLabel()
  })
  function textLabel() {
    $('#sound span').textContent = ac ? 'Mute' : 'Listen'
  }
  function panel(title) {
    text('title', title)
    content.replaceChildren()
    dlg.showModal()
    dlg.scrollTop = 0
  }
  function el(tag, value, parent = content) {
    const item = document.createElement(tag)
    item.textContent = value
    parent.append(item)
    return item
  }
  function table(rows, parent = content) {
    const t = el('table', '', parent)
    for (const [i, row] of rows.entries()) {
      const tr = el('tr', '', t)
      for (const col of row) el(i ? 'td' : 'th', col, tr)
    }
  }
  function entry(e, parent = content) {
    const box = el('details', '', parent)
    box.className = 'entry'
    const line = el('summary', '', box)
    el('small', count(e.time), line)
    el('span', e.title, line)
    el('p', e.detail, box)
    const d = e.decision
    if (d) {
      if (d.muted)
        el(
          'p',
          'Written at tick ' +
            count(d.written) +
            '. Hide just this mark and the same body would have turned ' +
            side(-d.d) +
            '.',
          box,
        )
      table(
        [
          ['Estimated return', 'West', 'East'],
          ['One visit', ...d.immediate.map(decimal)],
          ['Two visits', ...d.forecast.map(decimal)],
          ...(d.muted ? [['Two without the mark', ...d.muted.map(decimal)]] : []),
        ],
        box,
      )
      el(
        'p',
        'Body ' +
          d.body +
          ' · Site ' +
          (d.at + 1) +
          ' · Chose ' +
          side(d.d) +
          ' · Current ran ' +
          side(d.answer) +
          '.',
        box,
      )
    }
    return box
  }
  on('journal', () => {
    panel('Field journal')
    const s = w.totals
    el('p', 'Sky ' + w.seed + ' through tick ' + count(w.time) + '.')
    el('h4', 'First appearances')
    for (const e of Object.values(w.first)) entry(e).open = e.type === 'across'
    if (!w.serial) el('p', 'Awaiting the first condensation.')
    el('h4', 'What changed a decision?')
    el(
      'p',
      'Each row counts turns that would have reversed if one source of information had been removed for that instant. A match means moving with the hidden current. One turn can count in several rows.',
    )
    table([
      ['Influence', 'Reversals', 'Matched'],
      ['An old mark', count(s.relay), count(s.rightRelay)],
      ['A second step', count(s.foresight), count(s.rightForesight)],
      ['Cell signals', count(s.messages), count(s.rightMessages)],
    ])
    el('p', 'Only marks left by a dead author count here. A match can still lead to a depleted site.')
    el('h4', 'Through the ages')
    table([
      ['Matter', 'Total'],
      ['Formed from dust', count(s.condensed)],
      ['Born to a parent', count(s.births)],
      ['Deaths', count(s.lost)],
      ['Unions', count(s.joined)],
      ['Joined offspring', count(s.inherited)],
      ['Extinctions', count(s.silences)],
      ['Returns', count(s.revivals)],
      ['Marks written', count(s.written)],
      ['Rule changes', count(s.edits) + ' / ' + count(s.attempts)],
    ])
    el(
      'p',
      'Rules change when they reduce past prediction errors in rehearsal. A better rehearsal may fail in the future. These are limited adaptive controllers. The experiment cannot establish inner experience.',
    )
    el('h4', 'Recent observations')
    for (const e of w.events.slice().reverse()) entry(e)
  })
  on('close', () => dlg.close())
  dlg.onclose = () => {
    focus = 0
    paint()
  }
  function inspect(a) {
    if (!a) return
    focus = a.id
    paint()
    panel('Body ' + a.id)
    el(
      'p',
      lane(a.at) +
        ' ring · Site ' +
        (a.at + 1) +
        ' · Generation ' +
        a.depth +
        ' · Snapshot at tick ' +
        count(w.time),
    )
    el('h4', a.cells.length === 1 ? 'A solitary cell' : a.cells.length + ' cells sharing one reserve')
    el(
      'p',
      a.energy.toFixed(2) + ' energy · ' + a.age + ' ticks old · ' + a.edits + ' learning rule changes',
    )
    table([
      ['Family', 'Signal', 'Link', 'Reading'],
      ...a.cells.map((x) => [x.kin, decimal(x.pulse), decimal(x.link), decimal(x.read)]),
    ])
    el(
      'p',
      'Each cell sends a signal to its neighbor. Link measures its sensitivity to incoming signals. Reading weights the marks left in this sector.',
    )
    if (a.last) {
      const d = a.last
      el('h4', 'The last decision')
      el(
        'p',
        'It went ' +
          side(d.direction) +
          ' and gathered ' +
          decimal(d.intake) +
          ' energy. ' +
          (d.short === d.direction
            ? 'One step ahead suggested the same turn.'
            : 'Looking a second step ahead reversed its turn.'),
      )
      table([
        ['Forecast', 'West', 'East'],
        ['One visit', ...d.immediate.map(decimal)],
        ['Two visits', ...d.forecast.map(decimal)],
      ])
    }
    const revision = a.revision
    el('h4', 'How this body learns')
    table([
      ['Rule', revision ? 'Previous' : '', 'Current'],
      ...['Base rate', 'Surprise', 'Confidence', 'Search radius'].map((n, i) => [
        n,
        revision ? decimal(revision.old[i]) : '',
        decimal(a.rule[i]),
      ]),
    ])
    el(
      'p',
      revision
        ? 'At tick ' +
            revision.at +
            ' its rehearsal error fell from ' +
            decimal(revision.before) +
            ' to ' +
            decimal(revision.after) +
            '. The new radius limits how far its next proposals can depart from this rule.'
        : 'This body has yet to adopt a new rule.',
    )
  }
  on('watch', () =>
    inspect(
      w.life.reduce(
        (best, a) =>
          !best ||
          a.cells.length > best.cells.length ||
          (a.cells.length === best.cells.length && a.edits > best.edits)
            ? a
            : best,
        null,
      ),
    ),
  )
  canvas.onclick = (e) => {
    const box = canvas.getBoundingClientRect(),
      x = ((e.clientX - box.left) * canvas.width) / box.width,
      y = ((e.clientY - box.top) * canvas.height) / box.height
    const dist = (a) => Math.hypot(x - a.x, y - a.y)
    const hit = hits.slice().sort((a, b) => dist(a) - dist(b))[0]
    if (hit && dist(hit) < (50 * canvas.width) / box.width) inspect(w.life.find((a) => a.id === hit.id))
  }

  function download(blob, name) {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = el('a', '', root)
    link.href = url
    link.download = name
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  function archive() {
    panel('Archive')
    const name = () => 'Cronus-' + w.seed + '-' + w.time
    el(
      'p',
      station
        ? 'The service runs independently of this view. Freeze the view to keep an exact moment.'
        : 'Save a world to resume it on another device. A picture captures the rings alone.',
    )
    const row = el('div', '')
    row.className = 'tools'
    const json = el('button', 'Save world', row)
    json.onclick = () => download(new Blob([freeze(w)], { type: 'application/json' }), name() + '.json')
    el('button', 'Save picture', row).onclick = () => {
      const path = name() + '.png'
      canvas.toBlob((b) => download(b, path))
    }
    const notice = el('p', '')
    notice.id = 'notice'
    notice.setAttribute('role', 'status')
    if (station) {
      json.disabled = !received
      if (!received) notice.textContent = 'Waiting for the station.'
      return
    }
    el('h4', 'Open a saved world')
    el(
      'p',
      'Opening a file or starting another sky pauses local saving. Export the current world first if you want to return to this moment.',
    )
    const buttons = el('div', '')
    buttons.className = 'tools'
    const input = el('input', '')
    input.hidden = true
    input.type = 'file'
    input.accept = '.json,application/json'
    el('button', 'Open world', buttons).onclick = () => input.click()
    function preview(world) {
      playing = false
      saveBlocked = true
      adopt(world)
      text('storage', 'Preview · autosave off')
      archive()
    }
    input.onchange = async () => {
      const file = input.files[0]
      if (!file) return
      try {
        if (file.size > maxBytes) throw Error()
        const next = thaw(await file.text())
        if (!closed && dlg.open && input.isConnected) preview(next)
      } catch {
        notice.textContent = 'Could not read a Cronus save. Your current world is unchanged.'
      }
      input.value = ''
    }
    el('button', 'Another sky', buttons).onclick = () =>
      preview(universe(1 + Math.floor(Math.random() * 4294967295)))
    if (saveBlocked) {
      el(
        'p',
        'This world is temporary. You can explore it freely. Replacing the local save overwrites the previous world on this device.',
      )
      el('button', 'Replace local save', content).onclick = () => {
        saveBlocked = false
        save()
        dlg.close()
      }
    }
  }
  on('keep', archive)
  let received = false
  async function pull() {
    if (fetching || closed || (!playing && received)) return
    fetching = true
    try {
      const res = await fetch('/snapshot.json', { cache: 'no-store' })
      if (!res.ok) throw Error()
      const next = thaw(await res.text())
      if (closed || (!playing && received)) return
      const joined = w.totals.joined,
        births = w.totals.births
      w = next
      viewTime = w.time + 1
      readings(!received)
      status()
      paint()
      received = true
      if (ac && w.life.length)
        voice(
          ac,
          bus,
          w.totals.joined !== joined ? 0 : w.totals.births !== births ? 2 : 5,
          ac.currentTime + 0.02,
          0.46,
        )
      text(
        'storage',
        res.headers.get('X-Issue') ||
          'Station saved · tick ' + count(Number(res.headers.get('X-Saved'))),
      )
    } catch {
      text('storage', 'Station disconnected · retrying')
    } finally {
      fetching = false
    }
  }
  w = universe()
  if (station) {
    text('storage', 'Connecting to station…')
    poll = setInterval(pull, 1000)
    pull()
  } else {
    try {
      if (container.dataset.capsule) {
        const encoded = atob(container.dataset.capsule)
        w = thaw(new TextDecoder().decode(Uint8Array.from(encoded, (x) => x.charCodeAt(0))))
        playing = false
        saveBlocked = true
        text('storage', 'Time capsule · autosave off')
      } else {
        const raw = localStorage.getItem(storageKey)
        if (raw) w = thaw(raw)
        else while (w.time < 50) advance(w)
        save()
      }
    } catch {
      saveBlocked = true
      while (w.time < 50) advance(w)
      text('storage', 'Local save unavailable · export to keep')
    }
    poll = setInterval(save, 20000)
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', persistOnHide)
  }
  reflect()
  resize()
  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  if (!station) frame = requestAnimationFrame(animate)
  return () => {
    closed = true
    save()
    clearInterval(poll)
    cancelAnimationFrame(frame)
    watcher.disconnect()
    window.removeEventListener('pagehide', save)
    document.removeEventListener('visibilitychange', persistOnHide)
    ac?.close()
    host.remove()
  }
}
