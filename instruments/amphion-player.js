const $ = (id) => document.getElementById(id)
const canvas = $('city'),
  ctx = canvas.getContext('2d', { alpha: false }),
  guide = $('guide')
const back = document.createElement('canvas'),
  wall = back.getContext('2d', { alpha: false })
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const initial = readScore(JSON.parse($('amphion-score').textContent))
const saved = [],
  urls = []
let score = structuredClone(initial),
  selected = 0,
  mode = 'map'
let W,
  scale,
  plan,
  dirty = true,
  drag,
  needsFrame = true
let time = 0,
  clock,
  bellAge = [],
  flying = [],
  age = 0,
  phase = 0,
  turns = [],
  dead = false
let running = !reduce.matches,
  prior,
  frameId,
  sounding = false,
  audio,
  bus
const viewNames = ['map', 'walk', 'rose', 'code']
const pauseIcon = '<path d="M8 6v12M16 6v12" stroke-width="3"/>'
const startIcon = '<path d="M6 4l13 8-13 8Z"/>'
const tune = () => score.edges[selected]
function redraw() {
  needsFrame = true
  if (!frameId) frameId = requestAnimationFrame(frame)
}
function announce() {
  const n = score.edges.length
  $('stats').textContent = '8 bells · ' + n + (n === 1 ? ' bridge' : ' bridges')
  $('bridge').replaceChildren()
  score.edges.forEach(([a, b], i) => $('bridge').add(new Option(roomNames[a] + ' → ' + roomNames[b], i)))
  if (!n) $('bridge').add(new Option('No bridges', 0))
  $('bridge').disabled = $('walk').disabled = $('cut').disabled = !n
  $('undo').disabled = !saved.length
  reflect()
}
function reflect() {
  const size = tune()?.[2] || 0
  $('bridge').selectedIndex = selected
  $('bays').textContent = size === 1 ? '1 bay' : size + ' bays'
  $('minus').disabled = size <= 1
  $('plus').disabled = !size || size >= 12
  $('hint').textContent =
    mode === 'walk'
      ? dead
        ? 'End of passage. Pick a bridge to continue.'
        : running
          ? 'Walking at ¼ speed · One bay per step'
          : 'Tap the passage to walk one step.'
      : mode === 'rose'
        ? 'Tap a small petal to hear its step.'
        : mode === 'code'
          ? 'Keep the program and run it anywhere.'
          : 'Ring a tower. Drag to another to build a bridge.'
}
function controls() {
  $('play').setAttribute('aria-label', running ? 'Pause' : 'Play')
  $('play').innerHTML =
    '<svg class="icon" viewBox="0 0 24 24">' + (running ? pauseIcon : startIcon) + '</svg>'
  for (const id of viewNames) $(id).setAttribute('aria-pressed', id === mode)
  $('rose-view').hidden = mode !== 'rose'
  $('read').hidden = mode !== 'rose'
  $('code-view').hidden = mode !== 'code'
  canvas.hidden = mode === 'rose' || mode === 'code'
  reflect()
}
function compose() {
  if (mode === 'rose') {
    solo = -1
    $('rose-view').innerHTML = glassOf(score)
  }
  if (mode === 'code') $('program').textContent = cityProgram(score)
}
let solo = -1
function audition(n) {
  const player = bells(score.start, score.edges)
  let chord
  for (let i = 0; i <= n; i++) chord = player.step()
  solo = n
  running = false
  controls()
  for (const el of $('rose-view').querySelectorAll('[data-step]'))
    el.classList.toggle('lit', Number(el.dataset.step) === n)
  const names = roomNames.filter((_, i) => chord & (1 << i))
  if (sounding) {
    for (let i = 0; i < 8; i++)
      if (chord & (1 << i)) voice(audio, bus, i, audio.currentTime, 1 / sqrt(names.length))
  }
  $('hint').textContent =
    'Step ' +
    (n + 1) +
    ' · ' +
    (names.join(' + ') || 'Rest') +
    (!sounding && names.length ? ' · Sound off' : '')
}
$('rose-view').onclick = (e) => {
  const el = e.target.closest('[data-step]')
  if (el) audition(Number(el.dataset.step))
}
$('rose-view').onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  audition((solo + (e.key === 'ArrowLeft' ? -1 : 1) + 48) % 48)
}
function ring(chord) {
  const ids = roomNames.map((_, i) => i).filter((i) => chord & (1 << i))
  for (const i of ids) {
    bellAge[i] = 0
    if (sounding && audio.state === 'running')
      voice(audio, bus, i, audio.currentTime, 1 / sqrt(ids.length))
  }
  score.edges.forEach(([a, b, n], index) => {
    if (chord & (1 << a)) flying.push({ index, left: n, total: n })
  })
}
function begin() {
  age = phase = 0
  turns = Array(8).fill(0)
  const first = mode === 'walk' ? tune()[0] : score.start
  if (mode === 'walk') turns[first] = score.edges.filter(([a]) => a === first).indexOf(tune()) + 1
  clock = bells(first, score.edges)
  bellAge = Array(8).fill(9)
  flying = []
  dead = false
  ring(clock.step())
  reflect()
  prior = undefined
  redraw()
}
function nextBeat() {
  bellAge = bellAge.map((n) => n + 1)
  flying = flying.filter((f) => --f.left > 0)
  ring(clock.step())
  if (mode !== 'walk') return
  if (++age < tune()[2]) return
  const to = tune()[1]
  const exits = plan.paths.filter((p) => p.a === to)
  if (!exits.length) {
    dead = true
    running = false
    phase = 0
    controls()
    return
  }
  selected = exits[turns[to]++ % exits.length].index
  age = 0
  reflect()
}
function advance(dt) {
  time += dt
  phase += dt * (mode === 'walk' ? 0.75 : 3)
  while (phase >= 1 && !dead) {
    phase--
    nextBeat()
  }
}
function measure() {
  const b = $('field').getBoundingClientRect()
  // An iframe may receive its first commands before layout. Use a valid
  // temporary page until ResizeObserver supplies the final dimensions.
  if (!b.width || !b.height) {
    if (plan) return
    W = 1400
    scale = 1
    plan = survey(W, score)
    return
  }
  const dpr = min(devicePixelRatio, 2, 1800 / max(b.width, b.height))
  canvas.width = back.width = round(b.width * dpr)
  canvas.height = back.height = round(b.height * dpr)
  scale = canvas.height / 1000
  W = canvas.width / scale
  wall.setTransform(scale, 0, 0, scale, 0, 0)
  plan = survey(W, score)
  dirty = true
  redraw()
}
function paint() {
  if (!plan || canvas.hidden) return
  if (dirty) {
    if (mode === 'walk') panorama(wall, W)
    else cityPainting(wall, W, plan)
    dirty = false
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(back, 0, 0)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  if (mode === 'walk') {
    arcadeView(ctx, W, plan.paths[selected], age + phase, time)
    return
  }
  const pulses = flying.map((f) => ({ index: f.index, phase: 1 - (f.left - phase) / f.total }))
  illuminate(
    ctx,
    W,
    plan,
    time,
    pulses,
    bellAge.map((n) => n + phase),
    selected,
    score.start,
  )
  if (drag) {
    const a = plan.rooms[drag.id]
    const pen = atelier(ctx)
    pen.line(a.x, a.y, drag.x, drag.y, '#ffcc78', 4)
    pen.star(drag.x, drag.y, 14, paper)
  }
}
function frame(now) {
  frameId = 0
  const active = running && !document.hidden && !guide.open
  if (active && prior !== undefined) advance(min(0.25, (now - prior) / 1000))
  prior = active ? now : undefined
  if (active || needsFrame) paint()
  needsFrame = false
  if (active) frameId = requestAnimationFrame(frame)
}
function view(id) {
  if (id === 'walk' && !tune()) return
  const travel = mode === 'walk' || id === 'walk'
  mode = id
  if (travel) {
    dirty = true
    begin()
  }
  controls()
  compose()
  redraw()
}
for (const id of viewNames) $(id).onclick = () => view(id)
$('play').onclick = () => {
  running = !running
  if (running && dead) begin()
  prior = undefined
  controls()
  redraw()
}
$('rewind').onclick = begin
$('sound').onclick = async () => {
  try {
    if (!audio) {
      audio = new AudioContext()
      bus = instrument(audio)
    }
    if (!sounding) {
      await audio.resume()
      sounding = true
      begin()
    } else {
      sounding = false
      await audio.suspend()
    }
    $('sound').setAttribute('aria-pressed', sounding)
  } catch {
    sounding = false
    $('hint').textContent = 'Sound unavailable in this browser.'
  }
}
function select(index) {
  selected = index
  if (mode === 'walk') begin()
  reflect()
  redraw()
}
$('bridge').onchange = (e) => select(Number(e.target.value))
function rebuild() {
  selected = bound(selected, 0, max(0, score.edges.length - 1))
  if (!tune() && mode === 'walk') mode = 'map'
  plan = survey(W, score)
  dirty = true
  announce()
  begin()
  controls()
  compose()
}
function edit(fn) {
  saved.push({ score: structuredClone(score), selected })
  if (saved.length > 32) saved.shift()
  fn()
  rebuild()
}
$('minus').onclick = () => edit(() => tune()[2]--)
$('plus').onclick = () => edit(() => tune()[2]++)
$('cut').onclick = () => edit(() => score.edges.splice(selected, 1))
$('undo').onclick = () => {
  if (!saved.length) return
  const state = saved.pop()
  selected = state.selected
  score = state.score
  rebuild()
}
$('reset').onclick = () => {
  guide.close()
  mode = 'map'
  edit(() => {
    score = structuredClone(initial)
    selected = 0
  })
}
function coordinates(e) {
  const r = canvas.getBoundingClientRect()
  return [((e.clientX - r.x) * W) / r.width, ((e.clientY - r.y) * 1000) / r.height]
}
function nearest(x, y) {
  let d = Infinity,
    choice
  for (const room of plan.rooms) {
    const dist = hypot(room.x - x, bound(y, room.peak, room.y + 57 * room.s) - y)
    if (dist < max(65 * room.s, 18000 / canvas.clientHeight) && dist < d) {
      d = dist
      choice = room.i
    }
  }
  return choice
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || drag) return
  if (mode === 'walk') {
    if (dead) return begin()
    if (!running) {
      phase = 0
      nextBeat()
      redraw()
    } else $('play').click()
    return
  }
  const [x, y] = coordinates(e),
    id = nearest(x, y)
  if (id === undefined) {
    let best = 22000 / canvas.clientHeight,
      hit
    for (const p of plan.paths)
      for (let j = 1; j < 40; j++) {
        const [X, Y] = p.at(j / 40),
          d = hypot(X - x, Y - y)
        if (d < best) {
          hit = p.index
          best = d
        }
      }
    if (hit !== undefined) select(hit)
    return
  }
  canvas.setPointerCapture(e.pointerId)
  drag = { id, x, y, origin: [e.clientX, e.clientY], pointer: e.pointerId, start: e.timeStamp, far: 0 }
  redraw()
}
canvas.onpointermove = (e) => {
  if (e.pointerId !== drag?.pointer) return
  ;[drag.x, drag.y] = coordinates(e)
  drag.far = max(drag.far, hypot(e.clientX - drag.origin[0], e.clientY - drag.origin[1]))
  redraw()
}
canvas.onpointerup = (e) => {
  if (e.pointerId !== drag?.pointer) return
  const { id: a, far, start } = drag
  drag = null
  redraw()
  const b = nearest(...coordinates(e))
  if (b === undefined) return
  if (a === b && far < 25) {
    // A tap injects a single new note, without rewriting the saved entrance.
    if (running) clock.fire(a)
    else {
      bellAge[a] = 0
      if (sounding) voice(audio, bus, a, audio.currentTime, 1)
    }
    const route = score.edges.findIndex(([from]) => from === a)
    if (route !== -1) select(route)
    return
  }
  const found = score.edges.findIndex((edge) => edge[0] === a && edge[1] === b)
  if (found >= 0) {
    select(found)
    return
  }
  edit(() => {
    const n = bound(round((e.timeStamp - start) / 333), 1, 12)
    score.edges.push([a, b, n, []])
    selected = score.edges.length - 1
  })
}
canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
  if (drag?.pointer === e.pointerId) {
    drag = null
    redraw()
  }
}
function show(files) {
  $('heading').textContent = files ? 'Keep this city' : 'The city of bells'
  $('about').hidden = files
  $('files').hidden = !files
  guide.showModal()
  prior = undefined
}
$('help').onclick = () => show(false)
$('close').onclick = () => guide.close()
guide.onclose = () => {
  for (const url of urls.splice(0)) URL.revokeObjectURL(url)
  for (const a of guide.querySelectorAll('a')) a.removeAttribute('href')
  prior = undefined
  redraw()
}
function file(id, content, type, name) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  urls.push(url)
  $(id).href = url
  $(id).download = name
}
$('keep').onclick = () => {
  if (parent !== window) {
    running = false
    controls()
    parent.postMessage({ amphion: score }, '*')
    return
  }
  const doc = document.documentElement.cloneNode(true)
  doc.querySelector('#amphion-score').textContent = JSON.stringify(score)
  for (const id of ['program', 'rose-view', 'bridge']) doc.querySelector('#' + id).replaceChildren()
  doc.querySelector('#sound').setAttribute('aria-pressed', 'false')
  file('html', '<!doctype html>' + doc.outerHTML, 'text/html', 'Amphion.html')
  file('module', cityProgram(score), 'text/javascript', 'Amphion.mjs')
  file('svg', glassOf(score), 'image/svg+xml', 'Rose.svg')
  file('midi', midi(phrase(score)), 'audio/midi', 'Amphion.mid')
  show(true)
}
document.addEventListener('visibilitychange', () => {
  prior = undefined
  redraw()
})
reduce.addEventListener('change', () => {
  if (reduce.matches) {
    running = false
    controls()
  }
})
new ResizeObserver(measure).observe($('field'))
measure()
announce()
begin()
controls()

$('read').onclick = () => $('art').click()
$('art').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  const before = score
  $('read').disabled = true
  $('hint').textContent = 'Looking for the circle…'
  const art = await readArtwork(file).catch(() => undefined)
  $('read').disabled = false
  if (before !== score) return
  const imported = art?.score
  if (!imported) {
    $('hint').textContent = 'Choose an upright rose or koi print with a clear rim.'
    return
  }
  mode = 'map'
  edit(() => {
    score = imported
    selected = 0
  })
  $('hint').textContent =
    art.second !== undefined
      ? 'Found the city at ' + art.second.toFixed(1) + ' s.'
      : art.repaired
        ? 'Recovered ' + art.repaired + ' stones from the scales.'
        : 'Read the city from 144 stones. Undo to return.'
}
