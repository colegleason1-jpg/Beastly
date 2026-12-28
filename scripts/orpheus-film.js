// Two consecutive performances. The print at the midpoint must recover
// the same chord sequence as the performance, even with no sound.
function film() {
  function printOf(song) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 1600
    const c = cv.getContext('2d', { willReadFrequently: true })
    treeRing(c, germinate(song), 1600)
    const check = scanPrint(c.getImageData(0, 0, 1600, 1600))
    if (String(check?.song) !== String(song)) throw Error('Unreadable tree ring')
    return cv
  }
  const root = initial.song
  const next = listenTo(germinate(root).fruit)
  const rings = [printOf(root), printOf(next)]
  window.prints = rings.map((x) => x.toDataURL())
  const smooth = (t) => boundO(t) ** 2 * (3 - 2 * boundO(t))
  const { wash, light, star } = brushO(ctx)
  window.recordFrame = (i) => {
    const t = i / 24
    if (i === 0) {
      playing = true
      install(initial, false)
    } else advance(1 / 24)
    paint()
    const veil = Math.max(smooth(t - 12.8) * smooth(18 - t), smooth(t - 28.1))
    ctx.save()
    if (veil > 0) {
      ctx.globalAlpha = veil
      ctx.fillStyle = indigo
      ctx.fillRect(-W / 2, -H / 2, W, H)
      ctx.save()
      const size = 930 * (0.8 + 0.2 * veil)
      ctx.rotate((veil - 1) * 0.2)
      ctx.drawImage(rings[t < 20 ? 0 : 1], -size / 2, -size / 2, size, size)
      ctx.restore()
    }
    ctx.globalAlpha = 1
    for (const s of [-1, 1]) {
      const y = (s * H) / 2
      ctx.fillStyle = wash(0, y, 0, y - s * 194, '#061129ff', '#081226ce', '#08122600')
      ctx.fillRect(-W / 2, y, W, -194 * s)
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.globalAlpha = Math.min(
      ...[4, 9, 13.25, 17.5, 23, 28.6].map((v) => smooth(Math.abs(v - t) * 2.75)),
    )
    ctx.font = 'italic 51px Georgia,serif'
    ctx.fillStyle = linen
    const title =
      t < 4
        ? 'Orpheus'
        : t < 9
          ? 'A melody takes root'
          : t < 13.25
            ? 'The first flowering'
            : t < 17.5
              ? 'Two songs in one picture'
              : t < 23
                ? 'The child takes root'
                : t < 28.6
                  ? 'The orchard remembers'
                  : 'Saturn’s return'
    ctx.fillText(title, 0, -H / 2 + 73)
    ctx.font = '25px Georgia,serif'
    ctx.fillStyle = leafGold
    const caption =
      t < 4
        ? 'A T H A N O R    /    X I'
        : t < 9
          ? 'Low bells bend the shoot left. High bells bend it right.'
          : t < 13.25
            ? 'The tree writes a new song from its own curves.'
            : t < 17.5
              ? 'Inner beads hold the parent. Outer diamonds carry the child.'
              : t < 23
                ? 'The second tree grows from the first tree’s music.'
                : t < 28.6
                  ? 'The two songs have become a lineage.'
                  : 'Season 77 will return at season 98.'
    ctx.fillText(caption, 0, H / 2 - 79)
    ctx.globalAlpha = 1
    if (veil < 1) {
      ctx.globalAlpha = 1 - veil
      const x0 = -324,
        dx = 13.5
      for (let j = 0; j < 48; j++) {
        const x = x0 + j * dx
        ctx.fillStyle = '#d4a56270'
        ctx.fillRect(x, H / 2 - 39, 9, 1.5)
        for (let k = 0; k < 8; k++) {
          const p = pitchOrder[k]
          if (state.song[j] & (1 << p)) {
            ctx.fillStyle = flowerDyes[p]
            ctx.fillRect(x, H / 2 - 28 - 4 * k, 9, 3)
          }
        }
      }
      const x = x0 + elapsed * dx
      light(x, H / 2 - 40, 23, '#ffb231aa')
      star(x, H / 2 - 40, 13)
    }
    ctx.globalAlpha = 1 - smooth(Math.min(t * 2, (32 - t) / 1.15))
    ctx.fillStyle = indigo
    ctx.fillRect(-W / 2, -H / 2, W, H)
    ctx.restore()
    return canvas.toDataURL('image/jpeg', 0.955).split(',')[1]
  }
  window.soundtrack = async () => {
    const ac = new OfflineAudioContext(2, 44100 * 32, 44100)
    const master = instrument(ac)
    for (const [step, mask] of [...root, ...next].entries()) {
      const pitches = pitchOrder.filter((i) => mask & (1 << i))
      for (const i of pitches) {
        const pan = ac.createStereoPanner()
        pan.pan.value = (0.56 * heights[i]) / 12
        pan.connect(master)
        voice(ac, pan, i, step / 3, 1 / Math.sqrt(pitches.length))
      }
    }
    const b = await ac.startRendering()
    const pcm = new Int16Array(b.length * 2)
    for (let k = 0; k < 2; k++) {
      const channel = b.getChannelData(k)
      for (let j = 0; j < b.length; j++)
        pcm[2 * j + k] = clamp(channel[j] * 68000 * smooth((b.length - j) / 62000), -32767, 32767)
    }
    let data = ''
    const bytes = new Uint8Array(pcm.buffer)
    for (let j = 0; j < bytes.length; j += 8192) data += String.fromCharCode(...bytes.slice(j, j + 8192))
    return btoa(data)
  }
}
