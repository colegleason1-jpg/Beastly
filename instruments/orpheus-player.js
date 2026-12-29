const $ = (id) => document.getElementById(id)
const canvas = $('sky'),
  ctx = canvas.getContext('2d')
const dialog = $('guide'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)')
const initial = lineage(JSON.parse($('orpheus-seed').textContent))
const memory = [],
  urls = []
const sky = document.createElement('canvas'),
  woodcut = document.createElement('canvas')
const promptO = 'Draw a stroke, or change one note to alter the future.'
let state = initial,
  season,
  plan,
  previous,
  request,
  drawing
let scaleO,
  W,
  H,
  time = 0,
  elapsed = 0,
  standing = true,
  playing = !reduced.matches
let sound = false,
  ac,
  bus,
  reading = false
const lastNotes = Array(8).fill(-10)
function hint(s) {
  $('hint').textContent = s
}
function trigger(mask, hear = sound) {
  const n = roomNames.filter((_, i) => mask & (1 << i)).length
  if (!n) return
  for (let i = 0; i < 8; i++)
    if (mask & (1 << i)) {
      lastNotes[i] = time
      if (hear) voice(ac, bus, i, ac.currentTime, 1 / Math.sqrt(n))
    }
}
async function audioOn() {
  if (!ac) {
    ac = new AudioContext()
    bus = instrument(ac)
  }
  await ac.resume()
}
function controls() {
  $('era').textContent = 'Season ' + state.season + '  ›'
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('play').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="' +
    (playing ? 'M8 5v14 M16 5v14' : 'M6 4l13 8-13 8Z') +
    '" stroke-width="3"/></svg>'
  $('undo').disabled = !memory.length
  $('sound').setAttribute('aria-pressed', String(sound))
  $('audio').textContent = sound ? 'Sound on' : 'Sound'
  $('read').disabled = reading
}
function recut() {
  if (!scaleO) return
  const c = woodcut.getContext('2d')
  c.setTransform(scaleO, 0, 0, scaleO, canvas.width / 2, canvas.height / 2)
  c.clearRect(-W / 2, -H / 2, W, H)
  canopy(c, plan, standing ? 1 : Math.min(1, 0.04 + Math.floor(elapsed) / 36))
}
function measure() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const dpr = Math.min(2, devicePixelRatio, 2100 / Math.max(w, h))
  canvas.width = sky.width = woodcut.width = Math.round(w * dpr)
  canvas.height = sky.height = woodcut.height = Math.round(h * dpr)
  scaleO = Math.min(canvas.width / 954, canvas.height / 940)
  W = canvas.width / scaleO
  H = canvas.height / scaleO
  const c = sky.getContext('2d')
  c.scale(scaleO, scaleO)
  c.translate(W / 2, H / 2)
  horizon(c, W, H)
  recut()
  paint()
}
function scoreBar() {
  const el = $('strip'),
    c = el.getContext('2d')
  const w = Math.round(el.clientWidth * 2),
    h = Math.round(el.clientHeight * 2)
  if (!w || !h) return
  if (el.width !== w || el.height !== h) {
    el.width = w
    el.height = h
  }
  c.clearRect(0, 0, w, h)
  const cell = w / 48
  c.fillStyle = '#ffffff0b'
  for (let j = 0; j < 48; j += 8) c.fillRect(cell * j, 0, cell * 4, h)
  c.fillStyle = '#ffcc6e33'
  c.fillRect(Math.floor(elapsed) * cell, 0, cell, h)
  for (const [j, chord] of state.song.entries()) {
    for (let k = 0; k < 8; k++) {
      const i = pitchOrder[k]
      if (chord & (1 << i)) {
        c.fillStyle = flowerDyes[i]
        c.fillRect(cell * j + 1.25, (h / 8) * (7 - k) + 0.6, cell - 2.5, h / 8 - 1.2)
      }
    }
  }
  c.fillStyle = linen
  c.fillRect(cell * elapsed, 0, 2.4, h)
}
const pitchOrder = [0, 1, 7, 2, 6, 3, 5, 4]
function paint() {
  if (!scaleO) return
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(sky, 0, 0)
  ctx.drawImage(woodcut, 0, 0)
  ctx.setTransform(scaleO, 0, 0, scaleO, canvas.width / 2, canvas.height / 2)
  const { light, star, line, dot } = brushO(ctx)
  const fire = standing ? 1 : boundO(elapsed / 38)
  for (let j = 0; j < 78; j++) {
    const x = W * 0.49 * Math.sin(782 * j + time * 0.031),
      y = H * 0.48 * Math.cos(43.8 * j + time * 0.052)
    const v = 0.5 + 0.48 * Math.sin(time * 1.13 + j * 4.5)
    light(x, y, 19 * v, '#ffb3429c')
    star(x, y, 6 * v)
  }
  for (const { x, y, pitch, under } of plan.buds) {
    const age = time - lastNotes[pitch]
    if (age > 1.25) continue
    const l = 1 - age / 1.25
    const f = fire < 0.92 ? (0.14 + 0.86 * fire) * (0.75 + 0.25 * (1 - l)) : 1
    const a = x * f,
      b = 177 + (y - 177) * f
    ctx.globalAlpha = l
    light(a, b, 63, under ? '#20efebb8' : flowerDyes[pitch] + 'da')
    star(a, b, 17 * l)
    dot(a, b, 9 + 43 * (1 - l), null, linen, 1.6)
    ctx.globalAlpha = 1
  }
  const hand = (elapsed * tauO) / 48
  const u = 163 * Math.sin(hand),
    v = -310 - 163 * Math.cos(hand)
  light(u, v, 30, '#ffcf54ef')
  star(u, v, 13)
  if (drawing?.points.length) {
    const p = drawing.points
    line(p, null, '#f5832866', 16)
    line(p, null, linen, 3.5)
    star(...p.at(-1), 18)
  }
  scoreBar()
}
function install(data, remember = true, mature = false) {
  if (remember) {
    memory.push(state)
    if (memory.length > 32) memory.shift()
  }
  state = data
  season = germinate(state.song)
  plan = gardenPlan(season.tree)
  elapsed = 0
  standing = mature || !playing
  lastNotes.fill(-10)
  if (playing) trigger(state.song[0])
  recut()
  controls()
}
function plant(data, message, mature = false) {
  install(data, true, mature)
  previous = undefined
  hint(message)
  paint()
  redraw()
}
function nextTree() {
  install({ season: state.season + 1, song: listenTo(season.fruit) })
  hint('The last tree wrote this song · ' + season.attacks + ' notes')
}
function advance(dt) {
  time += dt
  const before = Math.floor(elapsed)
  elapsed += dt * 3
  if (elapsed >= 48) {
    const excess = elapsed - 48
    nextTree()
    elapsed = excess
  } else if (Math.floor(elapsed) !== before) {
    trigger(state.song[Math.floor(elapsed)])
    if (!standing && before < 36) recut()
  }
}
function redraw() {
  if (!request && !dialog.open && !document.hidden) request = requestAnimationFrame(frame)
}
function frame(now) {
  request = undefined
  if (dialog.open || document.hidden) return
  const run = playing && !drawing && !reading
  if (run && previous !== undefined) advance(Math.min(0.32, (now - previous) / 1000))
  previous = run ? now : undefined
  paint()
  if (run) redraw()
}
$('play').onclick = () => {
  playing = !playing
  previous = undefined
  if (playing && !elapsed) trigger(state.song[0])
  controls()
  redraw()
}
$('undo').onclick = () => {
  if (!memory.length) return
  playing = false
  install(memory.pop(), false, true)
  hint('Restored season ' + state.season + '.')
  paint()
}
$('next').onclick = () => {
  nextTree()
  previous = undefined
  paint()
  redraw()
}
$('sound').onclick = async () => {
  if (sound) {
    sound = false
    ac.suspend().catch(() => {})
  } else {
    try {
      await audioOn()
      sound = true
      playing = true
      install(state, false)
      previous = undefined
      hint('One song grows one tree every 16 seconds.')
      redraw()
    } catch {
      hint('This browser could not start audio.')
    }
  }
  controls()
}
function pos(e) {
  const r = canvas.getBoundingClientRect()
  return [W * ((e.clientX - r.left) / r.width - 0.5), H * ((e.clientY - r.top) / r.height - 0.5)]
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || !scaleO) return
  drawing = { id: e.pointerId, points: [pos(e)] }
  canvas.setPointerCapture(e.pointerId)
  previous = undefined
  redraw()
}
function traceO(e) {
  if (e.pointerId !== drawing?.id) return
  const point = pos(e),
    last = drawing.points.at(-1)
  if (Math.hypot(last[0] - point[0], last[1] - point[1]) < 3) return
  if (drawing.points.length < 1024) drawing.points.push(point)
  redraw()
}
canvas.onpointermove = traceO
canvas.onpointerup = (e) => {
  if (e.pointerId !== drawing?.id) return
  traceO(e)
  const points = drawing.points
  drawing = null
  const seed = seedFrom(points)
  if (seed && points.some(([x, y]) => Math.hypot(x - points[0][0], y - points[0][1]) > 38)) {
    const song = listenTo(bloomScore(grow(seed)))
    plant({ season: 1, song }, 'Your stroke became the first song.')
  } else {
    const [x, y] = points[0]
    const dist = (b) => Math.hypot(x - b.x, y - b.y)
    const { pitch } = plan.buds.reduce((a, b) => (dist(a) < dist(b) ? a : b))
    trigger(1 << pitch)
    hint(
      roomNames[pitch] +
        (sound ? ' · Tap Notes to plant a change.' : ' · Turn on Sound to hear the blossoms.'),
    )
    redraw()
  }
}
canvas.onlostpointercapture = () => {
  drawing = null
  previous = undefined
  redraw()
}
$('read').onclick = () => $('art').click()
$('art').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  const before = state
  reading = true
  previous = undefined
  controls()
  hint('Looking for the rings…')
  const art = await readArtwork(file).catch(() => undefined)
  reading = false
  previous = undefined
  controls()
  redraw()
  if (state !== before) return
  if (!art) {
    hint('No song found. Try a clear, upright print.')
    return
  }
  const inner =
    art.song &&
    String(rimColors(0, germinate(art.song).fruit.edges)) ===
      String(rimColors(art.score.start, art.score.edges))
  plant(
    { season: 1, song: inner ? art.song : listenTo(art.score) },
    inner
      ? 'Both rings agree · the tree and its child are back.'
      : 'Planted the music from the outer ring.',
    true,
  )
}

// Inspect two possible futures. Keep the live season unchanged until Plant.
let draft,
  page = 0,
  forecast,
  search = 0,
  base,
  playingDraft
function thumbnail(id, song) {
  const el = $(id),
    c = el.getContext('2d')
  el.width = 460
  el.height = 340
  c.scale(0.36, 0.36)
  c.translate(230 / 0.36, 170 / 0.36)
  horizon(c, 460 / 0.36, 340 / 0.36)
  canopy(c, gardenPlan(germinate(song).tree))
}
function stopDraft() {
  clearInterval(playingDraft)
  playingDraft = undefined
  $('hear').textContent = 'Listen'
  for (const cell of $('grid').querySelectorAll('.now')) cell.classList.remove('now')
}
function editScore() {
  $('prev').disabled = page === 0
  $('more').disabled = page === 3
  $('page').textContent = 'Steps ' + (page * 12 + 1) + '–' + (page * 12 + 12)
  const grid = $('grid')
  grid.replaceChildren(document.createElement('span'))
  for (let j = 1; j <= 12; j++) {
    const n = document.createElement('span')
    n.textContent = page * 12 + j
    grid.append(n)
  }
  for (const i of pitchOrder.slice().reverse()) {
    const label = document.createElement('span')
    label.textContent = roomNames[i]
    grid.append(label)
    for (let j = page * 12; j < page * 12 + 12; j++) {
      const p = document.createElement('button')
      p.dataset.step = j
      p.style.setProperty('--key', flowerDyes[i])
      p.setAttribute('aria-label', roomNames[i] + ' step ' + (j + 1))
      function mark() {
        p.setAttribute('aria-pressed', String(Boolean(draft[j] & (1 << i))))
        p.classList.toggle('changed', Boolean((state.song[j] ^ draft[j]) & (1 << i)))
      }
      mark()
      p.onclick = () => {
        stopDraft()
        draft[j] ^= 1 << i
        mark()
        if (sound) trigger(1 << i)
        compare()
      }
      grid.append(p)
    }
  }
}
function labelCycle(data) {
  return data.period ? data.period + ' seasons per cycle' : 'No return yet'
}
function compare() {
  const key = ++search
  forecast = undefined
  $('jump').disabled = $('atlas').disabled = true
  $('finding').textContent = 'Following both songs…'
  $('new').textContent = 'Listening…'
  thumbnail('after', draft)
  const same = String(draft) === String(state.song)
  const work = generations(base ? draft : state.song)
  let route = work
  function run() {
    if (search !== key || !dialog.open) return
    const until = performance.now() + 9
    do {
      const { done, value } = route.next()
      if (done) {
        if (!base) {
          base = value
          $('old').textContent = 'Original · ' + labelCycle(base)
          if (!same) {
            route = generations(draft)
            continue
          }
        }
        forecast = value
        $('new').textContent = (same ? 'Copy' : 'Edited') + ' · ' + labelCycle(value)
        $('jump').disabled = $('atlas').disabled = value.entry === null
        const meet = confluence(base, value),
          n = state.season
        $('finding').textContent = same
          ? value.period
            ? 'Season ' +
              (n + value.entry) +
              ' comes back at ' +
              (n + value.songs.length) +
              '. Tap a square to change a note.'
            : 'No repeat in 512 seasons. Tap a square to change a note.'
          : meet
            ? meet[0] === meet[1]
              ? 'Both songs agree from season ' + (n + meet[0]) + ' onward.'
              : 'The edited song at season ' +
                (n + meet[1]) +
                ' meets the original at ' +
                (n + meet[0]) +
                '.'
            : base.period && value.period
              ? 'The paths stay separate. Each repeats its own cycle.'
              : 'No meeting found in 512 seasons.'
        return
      }
    } while (performance.now() < until)
    requestAnimationFrame(run)
  }
  requestAnimationFrame(run)
}
function openNotes(start) {
  show('editor', 'Saturn’s return')
  page = start
  base = undefined
  draft = state.song.slice()
  $('old').textContent = 'Original'
  editScore()
  thumbnail('before', state.song)
  compare()
}
$('music').onclick = (e) => {
  const r = $('music').getBoundingClientRect()
  openNotes(e.detail ? Math.min(3, Math.max(0, Math.floor((4 * (e.clientX - r.left)) / r.width))) : 0)
}
$('era').onclick = $('edit').onclick = () => openNotes(0)
$('prev').onclick = () => {
  stopDraft()
  page--
  editScore()
}
$('more').onclick = () => {
  stopDraft()
  page++
  editScore()
}
function variation(step) {
  stopDraft()
  page = 0
  draft = state.song.slice()
  if (step >= 0) draft[step] ^= 16
  editScore()
  compare()
}
$('third').onclick = () => variation(2)
$('sixth').onclick = () => variation(5)
$('revert').onclick = () => variation(-1)
$('hear').onclick = async () => {
  if (playingDraft) {
    stopDraft()
    return
  }
  try {
    await audioOn()
  } catch {
    $('finding').textContent = 'Audio is unavailable.'
    return
  }
  if (!dialog.open) return
  let j = page * 12
  $('hear').textContent = 'Stop'
  function step() {
    if (j === (page + 1) * 12) {
      stopDraft()
      return
    }
    for (const cell of $('grid').querySelectorAll('button'))
      cell.classList.toggle('now', Number(cell.dataset.step) === j)
    trigger(draft[j++], true)
  }
  playingDraft = setInterval(step, 1000 / 3)
  step()
}
let portraits,
  focusTree = 0
function selectTree(offset) {
  focusTree = offset
  $('visit').textContent = 'Plant season ' + (state.season + offset)
  $('legend').textContent =
    forecast.period +
    ' seasons · ' +
    (forecast.period > 32 ? '32 portraits sampled clockwise. ' : '') +
    'Choose a tree on the rim. The center holds the start of the cycle.'
}
$('atlas').onclick = () => {
  if (forecast?.entry == null) return
  stopDraft()
  show('orbit', 'The returning grove')
  const cv = $('chart')
  portraits = cycleAtlas(cv.getContext('2d'), cv.width, forecast, state.season)
  selectTree(forecast.entry)
}
$('chart').onclick = (e) => {
  const r = $('chart').getBoundingClientRect()
  const x = (1200 * (e.clientX - r.left)) / r.width - 600,
    y = (1200 * (e.clientY - r.top)) / r.height - 600
  const hit = portraits.find((p) => Math.hypot(p.x - x, p.y - y) < p.r + 6)
  if (hit || Math.hypot(x, y) < 300) selectTree(forecast.entry + (hit?.offset || 0))
}
$('visit').onclick = () => {
  dialog.close()
  playing = false
  plant(
    { season: state.season + focusTree, song: forecast.songs[focusTree] },
    'Planted a tree from the cycle.',
    true,
  )
}
$('back').onclick = () => show('editor', 'Saturn’s return')
$('jump').onclick = () => {
  if (forecast?.entry == null) return
  const i = forecast.entry
  dialog.close()
  playing = false
  plant(
    { season: state.season + i, song: forecast.songs[i] },
    'First return in ' + forecast.period + ' seasons.',
    true,
  )
}
$('grow').onclick = () => {
  dialog.close()
  plant(
    { season: state.season, song: draft.slice() },
    'Planted your variation. Undo keeps the original.',
  )
}
function show(id, heading) {
  for (const tab of ['files', 'about', 'editor', 'orbit']) $(tab).hidden = tab !== id
  $('heading').textContent = heading
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  previous = undefined
}
$('close').onclick = () => dialog.close()
$('help').onclick = () => show('about', 'Saturn’s orchard')
$('inspect').onclick = () => openNotes(0)
$('reset').onclick = () => {
  dialog.close()
  playing = false
  plant(initial, promptO, true)
}
dialog.onclose = () => {
  search++
  stopDraft()
  if (ac && !sound) ac.suspend().catch(() => {})
  previous = undefined
  for (const url of urls.splice(0)) URL.revokeObjectURL(url)
  for (const link of dialog.querySelectorAll('a')) link.removeAttribute('href')
  redraw()
}
function link(id, data, type, ext) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  urls.push(url)
  $(id).href = url
  $(id).download = 'Orpheus-' + state.season + ext
}
$('keep').onclick = () => {
  playing = false
  controls()
  if (parent !== window) {
    parent.postMessage({ orpheus: state }, '*')
    return
  }
  const doc = document.documentElement.cloneNode(true)
  doc.querySelector('#orpheus-seed').textContent = JSON.stringify(state)
  doc.querySelector('#grid').replaceChildren()
  doc.querySelector('#hint').textContent = promptO
  link('html', '<!doctype html>' + doc.outerHTML, 'text/html', '.html')
  link('heard', midi({ chords: state.song }), 'audio/midi', '.mid')
  link('child', midi({ chords: listenTo(season.fruit) }), 'audio/midi', '-child.mid')
  $('poster').hidden = true
  const make = $('render-map')
  make.hidden = false
  make.disabled = false
  make.textContent = 'Make cycle map'
  make.onclick = async () => {
    make.disabled = true
    make.textContent = 'Following the song…'
    const data = state
    const blob = await mapPng(data)
    if (!dialog.open || state !== data || $('files').hidden) return
    if (!blob) {
      make.textContent = 'No return in 512 seasons'
      return
    }
    link('poster', blob, 'image/png', '-cycle.png')
    $('poster').hidden = false
    make.hidden = true
  }
  show('files', 'Keep this season')
  const cv = document.createElement('canvas')
  cv.width = cv.height = 1600
  treeRing(cv.getContext('2d'), season, 1600)
  cv.toBlob((blob) => {
    if (blob && dialog.open && !$('files').hidden) link('picture', blob, 'image/png', '.png')
  })
}
document.addEventListener('visibilitychange', () => {
  previous = undefined
  if (document.hidden) stopDraft()
  redraw()
})
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    playing = false
    controls()
  }
})
install(state, false, true)
new ResizeObserver(measure).observe(canvas)
measure()
redraw()

$('hum').onclick = () => {
  playing = sound = false
  controls()
  ac?.suspend().catch(() => {})
  if (parent !== window) {
    parent.postMessage({ echo: state }, '*')
    return
  }
  openEcho({
    song: state.song,
    onPlant: (song) =>
      plant({ season: 1, song }, 'Your melody grew this tree · Turn on Sound to hear it.', true),
  })
}
if (location.hash === '#echo' || document.body.hasAttribute('data-echo')) {
  document.body.removeAttribute('data-echo')
  $('hum').click()
}
