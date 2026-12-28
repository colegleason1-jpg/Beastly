const $ = (id) => document.getElementById(id)
const canvas = $('pond'),
  ctx = canvas.getContext('2d'),
  pond = document.createElement('canvas')
const guide = $('guide'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)')
const initial = readScore(JSON.parse($('nereid-score').textContent))
const past = [],
  urls = [],
  hits = Array(8).fill(-1),
  impulses = []
let score = initial,
  stones,
  clock,
  beat = 0,
  phase = 0,
  time = 0
let W,
  H,
  zoom,
  fish = [],
  gesture,
  previous,
  request,
  printing = false,
  running = !reduce.matches
let sound = false,
  ac,
  bus,
  plate
const promptPond = 'Draw through two or more koi to teach them a loop.'
function hint(text) {
  $('hint').textContent = text
}
function ring(chord) {
  const n = roomNames.filter((_, i) => chord & (1 << i)).length
  for (let i = 0; i < 8; i++)
    if (chord & (1 << i)) {
      hits[i] = time
      if (sound) voice(ac, bus, i, ac.currentTime, 1 / sqrt(n))
    }
}
function tick() {
  const chord = clock.step()
  beat++
  while (impulses.length && impulses[0].end <= beat) impulses.shift()
  if (!chord) return
  ring(chord)
  for (const [a, b, d] of score.edges)
    if (chord & (1 << a)) {
      impulses.push({ a, b, d, end: beat + d })
    }
}
function begin() {
  clock = bells(score.start, score.edges)
  beat = phase = 0
  hits.fill(-1)
  impulses.length = 0
  stones = rimColors(score.start, score.edges)
  plate = null
  if (running) tick()
}
function advance(dt) {
  time += dt
  phase += dt * 3
  while (phase >= 1) {
    phase--
    tick()
  }
}
function measure() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const dpr = min(2, devicePixelRatio, 2000 / max(w, h))
  pond.width = canvas.width = round(w * dpr)
  pond.height = canvas.height = round(h * dpr)
  zoom = min(canvas.width, canvas.height) / 1000
  W = canvas.width / zoom
  H = canvas.height / zoom
  const c = pond.getContext('2d')
  c.scale(zoom, zoom)
  water(c, W, H)
  altar(c, W / 2, H / 2, 138)
  gesture = null
  paint()
}
// Build an arc-length spine from the head backwards. A travelling wave
// grows towards the caudal fin. Sample the normal to attach each scale.
function swimmer(i, t) {
  const rx = min(840, W * 0.345),
    ry = min(840, H * 0.345)
  let a = PI + (i * PI) / 4 + 0.28 + t * 0.19 + 0.041 * sin(0.83 * t + i * 2)
  const joints = []
  const drift = 19 * sin(t * 0.47 + i * 2.1)
  for (let s = -16; s <= 268; s += 4) {
    const offset = drift + (4 + 24 * (s / 260) ** 2) * sin(s / 42 - t * 3 + i)
    const u = rx * cos(a),
      v = ry * sin(a),
      len = hypot(u, v)
    joints.push([W / 2 + rx * sin(a) + (offset * v) / len, H / 2 - ry * cos(a) - (offset * u) / len])
    a -= 4 / len
  }
  return (s, y = 0) => {
    const j = (s + 16) / 4,
      k = floor(j),
      [x0, y0] = joints[k]
    const dx = joints[k + 1][0] - x0,
      dy = joints[k + 1][1] - y0
    const f = y / hypot(dx, dy)
    return [x0 + dx * (j - k) - dy * f, y0 + dy * (j - k) + dx * f]
  }
}
function picture(size) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  imprint(cv.getContext('2d'), score, size)
  return cv
}
function paint() {
  if (!zoom) return
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(pond, 0, 0)
  ctx.scale(zoom, zoom)
  const { circle, spark, trace, glow } = inks(ctx)
  if (printing) {
    if (!plate) plate = picture(1600)
    ctx.fillStyle = midnight
    ctx.fillRect(0, 0, W, H)
    if (H > 1250) {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = goldLeaf
      ctx.font = 'italic 48px Georgia, serif'
      ctx.fillText('The tide print', W / 2, (H - 1000) / 4)
      ctx.fillStyle = '#c0e4d6'
      ctx.font = '33px system-ui'
      ctx.fillText('Tap a fish to read its scales', W / 2, H - (H - 1000) / 4)
    }
    ctx.drawImage(plate, W / 2 - 500, H / 2 - 500, 1000, 1000)
    fish = roomNames.map((_, i) => (s, y = 0) => {
      const [x, v] = keel(i, s, y)
      return [W / 2 + x, H / 2 + v]
    })
    // Frame the selected pair on the rim and its twin across the pond.
    const row = Number($('from').value)
    const start = 2 * Number($('to').value) + 1
    for (const j of [start, start + 1]) {
      const [x, y] = diamond(row * 18 + j)
      circle(W / 2 + x, H / 2 + y, 13, null, vellum, 3)
      circle(...fish[row](...slot(j)), 8.5, null, vellum, 2)
    }
    return
  }
  fish = roomNames.map((_, i) => swimmer(i, time))
  for (let j = 0; j < 80; j++) {
    const x = W * (0.5 + 0.47 * sin(21 * j + 0.03 * time)),
      y = H * (0.5 + 0.47 * cos(j * 137 + 0.048 * time))
    const f = 0.5 + 0.5 * sin(time * 1.7 + j * 4)
    glow(x, y, 12 * f + 0.2, '#ffb24078')
    spark(x, y, 5 * f, vellum)
  }
  function arc(a, b) {
    const [x, y] = fish[a](23),
      [u, v] = fish[b](23)
    const cx = a === b ? W / 2 : W * 0.29 + 0.21 * (x + u) + 0.11 * (y - v)
    const cy = a === b ? H / 2 : H * 0.29 + 0.21 * (y + v) + 0.11 * (u - x)
    return [
      [x, y],
      [cx, cy, u, v],
    ]
  }
  ctx.lineCap = 'round'
  for (const [a, b] of score.edges) trace(arc(a, b), null, '#ffdb893b', 1.5)
  for (const { a, b, d, end } of impulses) {
    const f = 1 - (end - beat - phase) / d
    if (f < 0 || f >= 1) continue
    const path = arc(a, b),
      [[x, y], [cx, cy, u, v]] = path
    const mix = (x, p, y) => x * (1 - f) ** 2 + 2 * p * f * (1 - f) + y * f * f
    const sx = mix(x, cx, u),
      sy = mix(y, cy, v)
    trace(path, null, carps[a][2] + '77', 2)
    glow(sx, sy, 24, carps[a][2] + 'de')
    spark(sx, sy, 12, vellum)
  }
  for (const [i, map] of fish.entries()) {
    const age = time - hits[i]
    const active = gesture?.touched.some(([a]) => a === i)
    const light = active ? 1 : max(0, 1 - age * 1.15)
    if (light) {
      const [x, y] = map(23)
      glow(x, y, 120, carps[i][2] + 'b0')
      ctx.globalAlpha = light
      for (const r of [52, 73]) circle(x, y, r + (1 - light) * 130, null, vellum, 2.1)
      ctx.globalAlpha = 1
    }
    drawKoi(ctx, i, map, stones, light, sin(time * 3 - i))
  }
  if (gesture) {
    trace(gesture.path, null, '#ffbb4a45', 17)
    trace(gesture.path, null, vellum, 3)
    spark(...gesture.path.at(-1), 16, vellum)
  }
}
function redraw() {
  if (!request && !guide.open && !document.hidden) request = requestAnimationFrame(frame)
}
function frame(now) {
  request = undefined
  if (guide.open || document.hidden) return
  const playing = running && !gesture
  if (playing && previous !== undefined) advance(min(0.15, (now - previous) / 1000))
  previous = playing ? now : undefined
  if (!printing || !plate) paint()
  if (playing) redraw()
}
function controls() {
  $('stats').textContent =
    '8 koi · ' + score.edges.length + (score.edges.length === 1 ? ' thread' : ' threads')
  $('undo').disabled = !past.length
  $('print').setAttribute('aria-pressed', String(printing))
  $('print').textContent = printing ? 'Swim' : 'Scales'
  $('edit').hidden = !printing
  $('run').setAttribute('aria-label', running ? 'Pause' : 'Play')
  $('run').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="' +
    (running ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8Z') +
    '" stroke-width="3"/></svg>'
  $('sound').setAttribute('aria-pressed', String(sound))
  $('audio-label').textContent = sound ? 'Sound on' : 'Sound'
  previous = undefined
  paint()
  redraw()
}
function install(next, message, save = true) {
  if (save) {
    past.push(score)
    if (past.length > 48) past.shift()
  }
  score = next
  begin()
  if (printing) selectPair()
  controls()
  hint(message)
}
function nearest(x, y) {
  let best = 68,
    which = -1
  for (const [i, map] of fish.entries()) {
    for (let s = 8; s < 203; s += 20) {
      const [a, b] = map(s),
        d = hypot(x - a, y - b)
      if (d < best) {
        best = d
        which = i
      }
    }
  }
  return which
}
function point(e) {
  const r = canvas.getBoundingClientRect()
  return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height]
}
function brush(e) {
  const { touched, path } = gesture
  const [x, y] = point(e),
    [a, b] = path.at(-1) || [x, y]
  const n = max(1, Math.ceil(hypot(a - x, b - y) / 18))
  for (let j = 1; j <= n; j++) {
    const i = nearest(a + ((x - a) * j) / n, b + ((y - b) * j) / n)
    if (i < 0 || touched.some(([v]) => i === v)) continue
    touched.push([i, gesture.last + ((e.timeStamp - gesture.last) * j) / n])
    ring(1 << i)
    hint(touched.map(([v]) => roomNames[v]).join(' → '))
  }
  gesture.last = e.timeStamp
  path.push([x, y])
  if (path.length > 512) path.shift()
  redraw()
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || !fish.length) return
  if (printing) {
    const i = nearest(...point(e))
    if (i >= 0) {
      $('from').value = i
      chooseSource()
      ring(1 << i)
    }
    return
  }
  gesture = { pointer: e.pointerId, path: [], touched: [], last: e.timeStamp }
  canvas.setPointerCapture(e.pointerId)
  brush(e)
}
canvas.onpointermove = (e) => {
  if (gesture?.pointer === e.pointerId) brush(e)
}
canvas.onpointerup = (e) => {
  if (gesture?.pointer !== e.pointerId) return
  brush(e)
  const next = cast(gesture.touched)
  gesture = null
  if (next) {
    running = true
    install(next, 'Your loop · ' + next.edges.map(([a]) => roomNames[a]).join(' → ') + ' ↺')
  } else {
    hint(promptPond)
    previous = undefined
    redraw()
  }
}
canvas.onlostpointercapture = () => {
  if (gesture) {
    gesture = null
    hint(promptPond)
    redraw()
  }
}
for (const id of ['from', 'to']) roomNames.forEach((n, i) => $(id).add(new Option(n, i)))
function displayPair() {
  const n = Number($('delay').value)
  $('ticks').textContent = n ? n + (n === 1 ? ' tick' : ' ticks') : 'Off'
  const [a, b] = $('pair').children
  a.style.background = pigmentsOfTide[n >> 2]
  b.style.background = pigmentsOfTide[n % 4]
  hint(
    roomNames[$('from').value] +
      ' → ' +
      roomNames[$('to').value] +
      ' · ' +
      (n >> 2) +
      ' × 4 + ' +
      (n % 4) +
      ' = ' +
      n +
      (n ? ' ticks' : ' · silent'),
  )
}
function selectPair() {
  const link = score.edges.find(([a, b]) => a === Number($('from').value) && b === Number($('to').value))
  $('delay').value = link?.[2] || 0
  displayPair()
  if (printing && plate) paint()
}
function chooseSource() {
  const link = score.edges.find(([a]) => a === Number($('from').value))
  $('to').value = link?.[1] ?? (Number($('from').value) + 1) % 8
  selectPair()
}
$('from').onchange = chooseSource
$('to').onchange = selectPair
$('delay').oninput = displayPair
$('delay').onchange = () => {
  const [a, b, d] = ['from', 'to', 'delay'].map((id) => Number($(id).value))
  const edges = score.edges.filter(([i, j]) => i !== a || j !== b)
  if (d) edges.push([a, b, d, []])
  install({ start: score.start, edges }, $('hint').textContent)
}
$('print').onclick = () => {
  printing = !printing
  if (printing) {
    $('from').value = score.start
    chooseSource()
  } else hint(promptPond)
  controls()
}
$('undo').onclick = () => {
  if (past.length) install(past.pop(), 'Restored the previous song.', false)
}
$('run').onclick = () => {
  running = !running
  if (running && !beat) tick()
  controls()
}
$('sound').onclick = async () => {
  if (sound) {
    sound = false
    ac.suspend().catch(() => {})
  } else {
    try {
      if (!ac) {
        ac = new AudioContext()
        bus = instrument(ac)
      }
      await ac.resume()
      sound = true
      running = true
      begin()
    } catch {
      hint('This browser could not start audio.')
    }
  }
  controls()
}
$('help').onclick = () => {
  $('lead').textContent = 'Lead with ' + roomNames[$('from').value]
  show(false)
}
$('reset').onclick = () => {
  guide.close()
  printing = false
  install(initial, promptPond)
}
$('lead').onclick = () => {
  guide.close()
  const start = Number($('from').value)
  install({ ...score, start }, roomNames[start] + ' leads the song.')
}
$('read').onclick = () => $('art').click()
$('art').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  const before = score
  $('read').disabled = true
  hint('Looking for the circle…')
  const result = await readArtwork(file).catch(() => undefined)
  $('read').disabled = false
  if (score !== before) return
  if (!result) {
    hint('No score found. Try a clear, upright print.')
    return
  }
  printing = false
  install(
    result.score,
    result.second !== undefined
      ? 'Found the score at ' + result.second.toFixed(1) + ' s. Undo to return.'
      : result.repaired
        ? 'Recovered ' + result.repaired + ' stones from the scales.'
        : 'Read all 144 stones. Undo to return.',
  )
}
function show(files) {
  $('heading').textContent = files ? 'Keep this pond' : 'A pond that remembers'
  $('files').hidden = !files
  $('about').hidden = files
  guide.showModal()
  previous = undefined
}
$('close').onclick = () => guide.close()
guide.onclose = () => {
  for (const url of urls.splice(0)) URL.revokeObjectURL(url)
  for (const a of guide.querySelectorAll('a')) a.removeAttribute('href')
  previous = undefined
  redraw()
}
function file(id, content, type, name) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  urls.push(url)
  $(id).href = url
  $(id).download = 'Nereid.' + name
}
$('keep').onclick = () => {
  if (parent !== window) {
    running = false
    controls()
    parent.postMessage({ nereid: score }, '*')
    return
  }
  const doc = document.documentElement.cloneNode(true)
  doc.querySelector('#nereid-score').textContent = JSON.stringify(score)
  for (const id of ['from', 'to']) doc.querySelector('#' + id).replaceChildren()
  file('html', '<!doctype html>' + doc.outerHTML, 'text/html', 'html')
  file('midi', midi(phrase(score)), 'audio/midi', 'mid')
  $('png').removeAttribute('href')
  show(true)
  picture(1600).toBlob((blob) => {
    if (blob && guide.open && !$('files').hidden) file('png', blob, 'image/png', 'png')
  })
}
document.addEventListener('visibilitychange', () => {
  previous = undefined
  redraw()
})
reduce.addEventListener('change', () => {
  if (reduce.matches) {
    running = false
    controls()
  }
})
new ResizeObserver(measure).observe($('field'))
$('from').value = initial.start
begin()
measure()
hint(promptPond)
controls()
