// Executed on an isolated copy of the instrument. The camera works in the
// print's coordinates. Reuse the actual branch layers, blooms, bees and synth.
async function prepare() {
  const canvas = document.createElement('canvas')
  const W = 1420,
    H = 1000
  canvas.width = 1136
  canvas.height = 800
  const c = canvas.getContext('2d', { alpha: false })
  const svg = document.createElement('div')
  let defs = ''
  async function raster(content, sprite = false) {
    const view = sprite ? '-65 -65 130 130' : '-710 -660 1420 1000'
    const src =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      (sprite ? 192 : canvas.width) +
      '" height="' +
      (sprite ? 192 : canvas.height) +
      '" viewBox="' +
      view +
      '">' +
      defs +
      content +
      '</svg>'
    const raw = new Image()
    raw.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
    await raw.decode()
    return createImageBitmap(raw)
  }
  const trees = [],
    years = [0, 1, 2]
  let s = founder
  for (const year of years) {
    const tree = grow(s)
    s = successor(tree)
    svg.innerHTML = plate(tree)
    const select = (query) => svg.querySelector(query).outerHTML
    defs = select('defs')
    const stages = []
    for (let j = 0; j < 5; j++)
      stages.push(await raster(select('.above .step' + j) + select('.below .step' + j)))
    function sprites(selector) {
      return [...svg.querySelectorAll(selector)].map((el) => {
        const [x, y, a, size] = el
          .getAttribute('transform')
          .match(/-?[\d.]+/g)
          .map(Number)
        return { x, y, a, size, symbol: el.getAttribute('href').slice(1) }
      })
    }
    trees.push({
      tree,
      score: phrase(bloomScore(tree)),
      stages,
      sky: await raster(select('.world')),
      roots: await raster(select('.below .fruit')),
      bees: sprites('.bees use'),
      flowers: sprites('svg > .fruit use'),
    })
  }
  const seal = await raster(svg.querySelector('.seal').outerHTML)
  const grain = await raster(svg.querySelector('svg>rect').outerHTML)
  const sprites = {}
  for (const id of ['bee', ...Array.from({ length: 5 }, (_, i) => 'bloom' + i)])
    sprites[id] = await raster('<use href="#' + id + '"/>', true)
  function ramp(t) {
    const u = clamp(t, 0, 1)
    return u * u * (3 - 2 * u)
  }
  function stage(pic, fade = 1, k = 1) {
    if (fade <= 0) return
    c.globalAlpha = fade
    c.drawImage(pic, -710 * k, -660 * k, W * k, H * k)
    c.globalAlpha = 1
  }
  function sprite(item, dx, dy, angle = 0, z = 1) {
    if (!z) return
    c.save()
    c.translate(item.x + dx, item.y + dy)
    c.rotate(((item.a + angle) * PI) / 180)
    const scale = item.size * z
    c.scale(scale, scale)
    c.drawImage(sprites[item.symbol], -65, -65, 130, 130)
    c.restore()
  }
  function opening(t) {
    // Trace a single stroke in the air, then draw the ink into the seed.
    if (t > 2.5) return
    const u = ramp((t - 1.32) / 1.04)
    const k = 0.39 - 0.338 * u
    const end = 24 * ramp(t / 1.46)
    c.save()
    c.translate(0, -240 * (1 - u))
    c.lineCap = c.lineJoin = 'round'
    c.globalAlpha = 1 - u
    c.beginPath()
    const m = founder.mark
    for (let i = 0; i <= end; i++) c.lineTo(m[i][0] * k, m[i][1] * k)
    const a = Math.floor(end),
      b = min(a + 1, 24)
    const point = m[a].map((x, i) => k * (x + (end - a) * (m[b][i] - x)))
    c.lineTo(...point)
    c.strokeStyle = '#ffefc4'
    c.lineWidth = 14
    c.stroke()
    c.strokeStyle = '#ae381b'
    c.lineWidth = 8
    c.stroke()
    c.beginPath()
    c.arc(...point, 9, 0, PI * 2)
    c.fillStyle = '#e46b12'
    c.fill()
    c.restore()
  }
  function render(t) {
    c.setTransform(0.8, 0, 0, 0.8, 568, 528)
    const year = min(2, Math.floor(t / 8)),
      local = t - year * 8
    const current = trees[year]
    const time = local - (year === 0 ? 1.79 : 0)
    const fade = year === 2 ? 1 : ramp((8 - local) / 0.76)
    if (year && local < 1) stage(trees[year - 1].sky)
    stage(current.sky, year ? ramp(local) : 1)
    for (let j = 0; j < 5; j++) {
      const u = ramp((time - j * 0.46) / 1.21)
      stage(current.stages[j], u * fade, 0.82 + 0.18 * u)
    }
    const u = ramp((time - 2.32) / 1.2)
    stage(current.roots, u * fade * (0.84 + 0.16 * cos(t * 2.9)))
    c.globalAlpha = fade
    current.flowers.forEach((flower, i) => {
      const grow = ramp((time - 2.57 - (0.84 * i) / current.flowers.length) / 0.95)
      sprite(flower, 0, 0, 14 * (1 - grow), grow * (1 + 0.055 * sin(grow * PI)))
    })
    current.bees.forEach((bee, i) => {
      const f = t * (1.3 + i * 0.23) + 2 * i
      sprite(
        bee,
        32 * sin(f) + 10 * sin(f * 1.73),
        12 * cos(f * 0.75) + 4 * cos(f * 4),
        sin(f * 2) * 21,
        ramp((time - 2.85) / 1.5),
      )
    })
    c.globalAlpha = 1
    stage(seal)
    opening(t)
    // Fireflies drifting up from the spring.
    for (let i = 0; i < 64; i++) {
      const f = t * (0.57 + 0.18 * sin(i)) + i * 72.33
      const y = 300 - ((i * 11 + t * (8 + (i % 12))) % 385),
        x = 581 * sin(i * 49) + 14 * cos(f)
      c.fillStyle = y > 0 ? '#91ffde' : '#fff0a4'
      c.globalAlpha = (0.5 + 0.49 * cos(f * 3)) * ramp((300 - y) / 40) * ramp((y + 85) / 60)
      c.beginPath()
      c.arc(x, y, 1 + (i % 3), 0, 2 * PI)
      c.fill()
    }
    c.globalAlpha = 1
    stage(grain, 0.85)
    return canvas.toDataURL('image/jpeg', 0.965).split(',')[1]
  }
  window.renderFrame = render
  window.compose = async () => {
    const ac = new OfflineAudioContext(1, 44100 * 24, 44100)
    const bus = instrument(ac)
    trees.forEach(({ score }, year) => {
      for (let i = 0, j = 0; i < 24; i++) {
        const chord = score.chords[j++]
        const hits = notes.map((_, n) => n).filter((n) => chord & (1 << n))
        for (const n of hits) voice(ac, bus, n, year * 8 + i / 3, 1 / Math.sqrt(hits.length))
        if (j === score.chords.length) j = score.loop ?? 0
      }
    })
    const data = (await ac.startRendering()).getChannelData(0)
    const pcm = new Uint8Array(
      Int16Array.from(data, (x, i) =>
        clamp(x * 54000 * min(1, (data.length - i) / 72000), -32767, 32767),
      ).buffer,
    )
    let bytes = ''
    for (let i = 0; i < pcm.length; i += 8192) bytes += String.fromCharCode(...pcm.slice(i, i + 8192))
    return btoa(bytes)
  }
  return trees.map(({ flowers }) => flowers.length)
}
