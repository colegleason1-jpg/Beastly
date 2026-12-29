import { mountReef } from './reef-ui.js'
import { laws, experiment, combine, measure } from './engines/descent.js'
import { cluster, step, pack, unpack, lastGalaxy } from './engines/galaxy.js'
import { spiral } from './engines/galaxy-art.js'
import { survey } from './engines/cronus.js'
import { freeze } from './engines/cronus-archive.js'
import { mountCronus } from './cronus-ui.js'

const $ = (id) => document.getElementById(id)
const text = (id, message) => ($(id).textContent = message)
const on = (id, action) => ($(id).onclick = action)
const count = (n) => n.toLocaleString('en-US')
const label = (i) => String(i + 1).padStart(2, '0')
const coords = [
  [28, 45, 44, '#d69658'],
  [59, 29, 37, '#83ccd1'],
  [75, 50, 42, '#b6686e'],
  [45, 69, 32, '#a1cf9f'],
  [12, 68, 32, '#84a6d7'],
  [13, 28, 25, '#b594d2'],
  [36, 17, 34, '#db8766'],
  [79, 15, 35, '#e8c789'],
  [91, 36, 23, '#6fb795'],
  [85, 72, 32, '#967eaf'],
  [63, 85, 33, '#d67448'],
  [28, 82, 26, '#89c4d5'],
]
let g,
  selected = 0,
  running = false,
  previous = 0,
  credit = 0,
  lastDraw = 0,
  closePlanet,
  frame
const galaxies = []
const nodes = coords.map(([x, y, d, tone], i) => {
  const node = document.createElement('button')
  node.className = 'orb'
  node.style.cssText = 'left:' + x + '%;top:' + y + '%;--d:' + d + 'px;--tone:' + tone
  node.setAttribute('aria-label', 'Planet ' + label(i))
  node.append(document.createElement('i'), document.createElement('b'))
  node.lastChild.textContent = label(i)
  node.onclick = () => choose(i)
  $('markers').append(node)
  return node
})
function choose(i) {
  selected = (i + nodes.length) % nodes.length
  show()
}
function backdrop() {
  if (!g || $('atlas').hidden) return
  const c = $('stars'),
    ratio = Math.min(2, window.devicePixelRatio || 1, 1230 / c.clientWidth)
  c.width = Math.round(c.clientWidth * ratio)
  c.height = Math.round(c.clientHeight * ratio)
  if (c.width && c.height) spiral(c.getContext('2d'), g.number)
}
function chart(p) {
  const samples = p.trend
  const peak = Math.max(45, p.peak)
  const scale = 400 / Math.max(1, p.sky.time)
  const lines = ['#9bead8', '#f3c888'].map((color, k) => {
    const points = [
      '0,82',
      ...samples.map(
        (pair, i) =>
          ((i + 1) * p.step * scale).toFixed(2) + ',' + (82 - (79 * pair[k]) / peak).toFixed(1),
      ),
    ]
    const s = survey(p.sky)
    points.push('400,' + (82 - (79 * (k ? s.joined : s.bodies)) / peak).toFixed(1))
    return (
      '<polyline fill="none" stroke="' +
      color +
      '" stroke-width="1.5" points="' +
      points.join(' ') +
      '"/>'
    )
  })
  const gaps = p.gaps.map(
    ([from, until]) =>
      '<rect fill="#ed847e" opacity=".66" x="' +
      from * scale +
      '" width="' +
      Math.max(1.5, ((until ?? p.sky.time) - from) * scale) +
      '" height="85"/>',
  )
  $('trend').innerHTML = lines.concat(gaps).join('')
}
function show() {
  if (!g) return
  let bodies = 0,
    silent = 0,
    returns = 0
  const p = g.worlds[selected],
    w = p.sky,
    s = survey(w)
  g.worlds.forEach(({ sky }, i) => {
    bodies += sky.life.length
    if (sky.quiet !== null) silent++
    returns += sky.totals.revivals
    nodes[i].classList.toggle('dark', !sky.life.length)
    nodes[i].setAttribute('aria-pressed', String(i === selected))
    nodes[i].title = 'Sky ' + sky.seed + ' · ' + count(sky.life.length) + ' bodies'
  })
  text('census', '12 planets   ·   ' + count(bodies) + ' bodies   ·   ' + count(returns) + ' returns')
  text('age', silent ? silent + ' silent now' : w.time ? 'Galaxy ' + g.number : 'Before first light')
  text('time', 'Tick ' + count(w.time))
  text('now', 'Tick ' + count(w.time))
  text(
    'tag',
    'Sky ' + w.seed + '   /   ' + (s.bodies ? 'Inhabited' : w.quiet !== null ? 'Silent' : 'Dust'),
  )
  text('name', 'Planet ' + label(selected))
  text('bodies', s.bodies)
  text('families', s.kin)
  text('returns', count(w.totals.revivals))
  chart(p)
  const e = w.first.across
  if (w.quiet !== null) {
    text('notehead', 'Silence   /   Tick ' + count(w.quiet))
    text(
      'note',
      'The last body dissolved. ' +
        s.records +
        ' marks still remain on the rings. Dust is gathering in the absence of witnesses.',
    )
  } else if (e) {
    const d = e.decision
    text('notehead', 'First echo   /   Tick ' + count(e.time))
    text(
      'note',
      'A mark left by ' +
        d.writer +
        ' survived extinction. It turned body ' +
        d.body +
        ' ' +
        (d.d === 1 ? 'east' : 'west') +
        ' instead of ' +
        (d.d === 1 ? 'west' : 'east') +
        '. The current ran ' +
        (d.answer === 1 ? 'east' : 'west') +
        '.',
    )
  } else {
    const event = w.events.at(-1)
    text('notehead', event ? event.title : 'First light')
    text(
      'note',
      event?.detail ??
        'There are no inhabitants yet. Start the clock to see where dust gathers and the first bodies form.',
    )
  }
}
function run(active) {
  running = active
  previous = credit = 0
  cancelAnimationFrame(frame)
  text('start', running ? 'Pause galaxy' : 'Run galaxy')
  if (active) frame = requestAnimationFrame(animate)
  else show()
}
function animate(ms) {
  if (!running) return
  const rate = Number($('speed').value),
    start = performance.now()
  credit = rate
    ? Math.min(4, credit + (previous ? (Math.min(200, ms - previous) * rate) / 1000 : 0))
    : 16
  previous = ms
  while (credit >= 1 && performance.now() - start < 12) {
    step(g)
    credit--
  }
  if (ms - lastDraw >= 145) {
    show()
    lastDraw = ms
  }
  frame = requestAnimationFrame(animate)
}
function selectGalaxy(i) {
  run(false)
  g = galaxies[i]
  selected = 0
  $('list').selectedIndex = i
  text('status', '')
  show()
  backdrop()
}
function include(world) {
  galaxies.push(world)
  const name = 'Galaxy ' + world.number
  const copies = galaxies.filter((x) => x.number === world.number).length
  $('list').add(new Option(name + (copies === 1 ? '' : ' · ' + copies), galaxies.length - 1))
  selectGalaxy(galaxies.length - 1)
}
function download(name, data) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function tableRow(t, items, tag = 'td') {
  const r = t.insertRow()
  for (const item of items) {
    const cell = document.createElement(tag)
    cell.append(String(item))
    r.append(cell)
  }
  return r
}
function compare() {
  run(false)
  const parent = $('report')
  parent.replaceChildren()
  const table = document.createElement('table')
  tableRow(table, ['Planet', 'Bodies', 'Deepest generation', 'Returns', 'First echo'], 'th')
  let matched = 0,
    observed = 0,
    turns = 0,
    aligned = 0
  for (const [i, p] of g.worlds.entries()) {
    const w = p.sky,
      e = w.first.across,
      d = e?.decision
    const outcome = !d ? '—' : d.d === d.answer ? 'With' : 'Against'
    if (d) {
      observed++
      if (d.d === d.answer) matched++
    }
    turns += w.totals.relay
    aligned += w.totals.rightRelay
    const row = tableRow(table, ['', w.life.length, count(p.depth), count(w.totals.revivals), outcome])
    const b = document.createElement('button')
    b.textContent = label(i)
    b.setAttribute('aria-label', 'Select planet ' + label(i))
    b.onclick = () => {
      choose(i)
      $('dialog').close()
    }
    row.cells[0].appendChild(b)
  }
  const paragraph = (message) => {
    const p = document.createElement('p')
    p.textContent = message
    parent.appendChild(p)
  }
  paragraph(
    'Galaxy ' +
      g.number +
      ' at tick ' +
      count(g.worlds[0].sky.time) +
      '. Choose a planet number to inspect it. Generation zero forms from dust.',
  )
  parent.append(table)
  paragraph(
    'First echo counts the first time a mark from before an extinction reversed a later decision on each planet. ' +
      matched +
      ' of ' +
      observed +
      ' went with the current.',
  )
  if (turns)
    paragraph(
      'Across all ' +
        count(turns) +
        ' turns redirected by a dead author’s mark, ' +
        ((aligned * 100) / turns).toFixed(1) +
        '% went with the current. Alignment measures one decision. Its long-term value is still open.',
    )
  paragraph(
    'All planets share the same Cronus rules. Each starts from its own seed. Positions and colors identify planets. Dim planets have no living bodies. The chart marks the last 64 extinctions in coral.',
  )
  $('dialog').showModal()
}
function toBase64(value) {
  const data = new TextEncoder().encode(value)
  let out = ''
  for (let i = 0; i < data.length; i += 8192) out += String.fromCharCode(...data.subarray(i, i + 8192))
  return btoa(out)
}
async function boot() {
  $('atlas').inert = true
  const bytes = Uint8Array.from(atob($('data').textContent), (c) => c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  include(unpack(await new Response(stream).text()))
  $('atlas').inert = false
  let size
  new ResizeObserver(() => {
    const width = $('stars').clientWidth
    if (width && size && width !== size) backdrop()
    if (width) size = width
  }).observe($('sky'))
  on('prev', () => choose(selected - 1))
  on('next', () => choose(selected + 1))
  on('start', () => run(!running))
  let closeReef
  function toggleReef() {
    if (location.hash === '#reef') {
      if (closeReef) return
      if (!$('visitpage').hidden) $('back').click()
      run(false)
      $('atlas').hidden = true
      $('lagoon').hidden = false
      closeReef = mountReef($('lagoon'), g, selected, (i) => {
        selected = i
        location.hash = ''
      })
      scrollTo(0, 0)
    } else if (closeReef) {
      closeReef()
      closeReef = null
      $('lagoon').hidden = true
      $('atlas').hidden = false
      show()
      scrollTo(0, 0)
      $('glassReef').focus({ preventScroll: true })
    }
  }
  on('glassReef', () => {
    location.hash = 'reef'
  })
  window.addEventListener('hashchange', toggleReef)
  toggleReef()
  on('evolve', heredity)
  on('leave', () => $('descent').close())
  $('where').onchange = $('cost').onchange = renderTrials
  on('compare', compare)
  on('close', () => $('dialog').close())
  on('save', () => {
    run(false)
    download('Asteria-' + g.number + '-' + g.worlds[0].sky.time + '.json', pack(g))
    text('status', 'Use Open here to resume this galaxy from the downloaded file.')
  })
  on('export', () => {
    run(false)
    const { sky } = g.worlds[selected]
    download('Cronus-' + sky.seed + '-' + sky.time + '.json', freeze(sky))
    text('status', 'Open this planet in Cronus using Archive → Open world.')
  })
  on('open', () => {
    run(false)
    $('file').click()
  })
  $('file').onchange = async () => {
    const f = $('file').files[0]
    if (!f) return
    try {
      if (f.size > 36e6) throw Error()
      include(unpack(await f.text()))
    } catch {
      text(
        'status',
        'Could not read this galaxy. Your open worlds are unchanged. Use Cronus for a single planet.',
      )
    }
    $('file').value = ''
  }
  $('list').onchange = () => selectGalaxy($('list').selectedIndex)
  on('new', () => {
    const next = galaxies.reduce((a, b) => Math.max(a, b.number), 0) + 1
    if (next > lastGalaxy) {
      text('status', 'Last galaxy address reached.')
      return
    }
    include(cluster(next))
    run(true)
  })
  on('visit', () => {
    run(false)
    const holder = $('planet')
    holder.dataset.capsule = toBase64(freeze(g.worlds[selected].sky))
    $('atlas').hidden = true
    $('visitpage').hidden = false
    scrollTo(0, 0)
    closePlanet = mountCronus(holder)
  })
  on('back', () => {
    closePlanet()
    closePlanet = null
    $('visitpage').hidden = true
    $('atlas').hidden = false
    scrollTo(0, 0)
    $('visit').focus({ preventScroll: true })
  })
}
boot().catch(() => {
  text('census', 'This atlas needs a current browser with gzip support.')
  $('atlas').inert = false
})

const studies = JSON.parse($('experiments').textContent)
let runId = 0
function heredity() {
  run(false)
  $('where').replaceChildren(new Option('All 12 planets', 'all'))
  g.worlds.forEach((p, i) => $('where').add(new Option('Planet ' + label(i), String(i))))
  $('where').value = g.number === 1 ? 'all' : String(selected)
  $('descent').showModal()
  $('descent').scrollTop = 0
  renderTrials()
}
async function renderTrials() {
  const token = ++runId
  const free = Number($('cost').value)
  const subset = $('where').value === 'all' ? g.worlds : [g.worlds[+$('where').value]]
  const panel = $('results')
  panel.replaceChildren()
  const line = (value) => {
    const p = document.createElement('p')
    p.textContent = value
    panel.append(p)
    return p
  }
  const results = []
  for (const { sky } of subset) {
    if (!studies[free][sky.seed]) {
      const iterator = experiment(sky.seed, !!free)
      const progress = line('')
      let part,
        n = 0
      do {
        const deadline = performance.now() + 18
        do {
          part = iterator.next()
          n++
        } while (!part.done && performance.now() < deadline)
        if (!part.done) {
          progress.textContent =
            'Running planet ' +
            (1 + results.length) +
            ' of ' +
            subset.length +
            ' · ' +
            Math.floor((n / 2005) * 100) +
            '%'
          await new Promise((resolve) => requestAnimationFrame(resolve))
          if (token !== runId || !$('descent').open) return
        }
      } while (!part.done)
      studies[free][sky.seed] = part.value
      progress.remove()
    }
    results.push(studies[free][sky.seed])
  }
  const pooled = combine(results)
  line(
    'Positive values mean founders who weighted the future more heavily left proportionally more descendants. Negative values favor a shorter outlook.',
  )
  const t = document.createElement('table')
  tableRow(t, ['Inheritance', 'Children', 'Grandchildren', 'Great-grandchildren'], 'th')
  for (const [index, rows] of pooled.entries()) {
    const cells = [1, 2, 3].map((j) => measure(rows, j)?.selection)
    const row = tableRow(t, [
      laws[index].name,
      ...cells.map((v) => (v === undefined ? '—' : (v >= 0 ? '+' : '') + v.toFixed(3))),
    ])
    cells.forEach((v, k) => {
      row.cells[k + 1].className = v === undefined ? '' : v >= 0 ? 'pos' : 'neg'
    })
  }
  panel.append(t)
  const all = pooled[3],
    m = measure(all)
  if (m) {
    const p = line('')
    const strong = document.createElement('strong')
    strong.textContent =
      'With both forms of memory, ' +
      count(all[3].founders) +
      ' of ' +
      count(all[0].n) +
      ' founders left great-grandchildren. '
    p.append(
      strong,
      'The mean planning weight went from ' +
        m.base.toFixed(3) +
        ' to ' +
        m.mean.toFixed(3) +
        '. The table shows the part explained by differences in descendant counts. Variation during inheritance accounts for the rest.',
    )
  }
  line('Separate simulations from the original seeds. These trials leave your galaxy untouched.')
}
