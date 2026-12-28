// The film uses the instrument's clock, moving skeletons and print decoder.
// The lily pads actually obscure the top of the code before the second reading.
function film() {
  const raw = picture(1600)
  function bloom(c, amount) {
    if (amount <= 0) return
    c.save()
    for (const [x, y, size, delay] of [
      [377, 15, 68, 0.13],
      [610, 9, 80, 0.19],
      [450, 31, 66, 0.05],
      [551, 40, 57, 0.07],
      [500, 42, 76, 0],
    ]) {
      const f = cap((amount - delay) / (1 - delay))
      if (!f) continue
      lily(c, x, y, size * f, x)
      flower(c, x, y, size * f * 0.72, x < 490 ? 0 : 1)
    }
    c.restore()
  }
  const veiled = picture(1600)
  const layer = veiled.getContext('2d', { willReadFrequently: true })
  layer.scale(1.6, 1.6)
  bloom(layer, 1)
  const scanned = scanPrint(layer.getImageData(0, 0, 1600, 1600))
  if (!scanned?.repaired || JSON.stringify(phrase(scanned.score)) !== JSON.stringify(phrase(initial)))
    throw new Error('The garden lost its score.')
  window.prints = { original: raw.toDataURL(), covered: veiled.toDataURL(), count: scanned.repaired }
  const tracks = []
  let at = 0
  const original = ring
  ring = (chord) => {
    for (let i = 0; i < 8; i++)
      if (chord & (1 << i)) {
        tracks.push([
          at,
          i,
          fish[i](25)[0] / W,
          1 / sqrt(roomNames.filter((_, j) => chord & (1 << j)).length),
        ])
      }
    original(chord)
  }
  const smooth = (n) => cap(n) ** 2 * (3 - 2 * cap(n))
  const { circle, spark, glow, blend } = inks(ctx)
  function caption(line, second) {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'italic 54px Georgia,serif'
    ctx.fillStyle = vellum
    ctx.fillText(line, W / 2, 85)
    ctx.font = '25px Georgia,serif'
    ctx.fillStyle = goldLeaf
    ctx.fillText(second, W / 2, H - 85)
  }
  window.recordFrame = (i) => {
    at = i / 24
    if (i === 0) {
      running = true
      begin()
    } else advance(1 / 24)
    const still = smooth((at - 8) / 2.5) * smooth((22 - at) / 2.5)
    const veil = smooth((at - 11.5) / 2.5) * smooth((18 - at) / 1.5)
    if (i === 24 * 18) {
      score = scanned.score
      begin()
    }
    paint()
    ctx.save()
    if (still > 0) {
      ctx.globalAlpha = still
      ctx.fillStyle = '#031725'
      ctx.fillRect(0, 0, W, H)
      const size = 920 + 54 * still
      ctx.save()
      ctx.translate(W / 2, H / 2)
      ctx.scale(size / 1000, size / 1000)
      ctx.rotate((1 - still) * 0.25)
      ctx.translate(-500, -500)
      ctx.drawImage(raw, 0, 0, 1000, 1000)
      if (veil) bloom(ctx, veil)
      if (at > 14 && at < 18) {
        const t = (at - 14) / 4
        for (let j = 0; j < 18; j++) {
          const k = j < 9 ? j : j - 9 + 135
          const [x, y] = scalePoints[k],
            [u, v] = diamond(k)
          const f = smooth((t - 0.02 * j) / 0.62)
          if (!f || f === 1) continue
          const a = 500 + x * (1 - f) + u * f + sin(f * PI) * 170 * (j < 9 ? 1 : -1),
            b = 500 + y * (1 - f) + v * f
          glow(a, b, 26, '#fff4b7df')
          circle(a, b, 6, stones[k], vellum, 1.5)
          spark(a, b, 10, goldLeaf)
        }
      }
      ctx.restore()
    }
    ctx.globalAlpha = 1
    ctx.fillStyle = blend(0, 0, 0, 191, '#031525fa', '#06192bc5', '#05152400')
    ctx.fillRect(0, 0, W, 191)
    ctx.fillStyle = blend(0, H, 0, H - 191, '#031525fa', '#06192bc5', '#05152400')
    ctx.fillRect(0, H - 191, W, 191)
    ctx.globalAlpha = min(...[4.5, 10, 14, 18, 21].map((t) => smooth(abs(t - at) * 2.75)))
    if (at < 4.5) caption('Nereid', 'A T H A N O R     /     X')
    else if (at < 10) caption('One song, eight voices', 'Each koi carries one part of the score.')
    else if (at < 14) caption('A score in plain sight', 'The rim repeats the colors of the scales.')
    else if (at < 18)
      caption('Under the lilies', scanned.repaired + ' hidden stones can be read across the pond.')
    else if (at < 21) caption('The first note returns', 'The picture remembers all nine threads.')
    else caption('Nereid', 'A T H A N O R     /     X')
    ctx.globalAlpha = 1 - smooth(min(at * 2, (24 - at) * 0.8))
    ctx.fillStyle = midnight
    ctx.fillRect(0, 0, W, H)
    ctx.restore()
    return canvas.toDataURL('image/jpeg', 0.957).split(',')[1]
  }
  window.soundtrack = async () => {
    const engine = new OfflineAudioContext(2, 44100 * 24, 44100)
    const master = instrument(engine)
    for (const [t, i, x, power] of tracks) {
      const pan = engine.createStereoPanner()
      pan.pan.value = (x - 0.5) * 1.7
      pan.connect(master)
      voice(engine, pan, i, t, power)
    }
    const buffer = await engine.startRendering()
    const pcm = new Int16Array(buffer.length * 2)
    for (let k = 0; k < 2; k++) {
      const ch = buffer.getChannelData(k)
      for (let j = 0; j < ch.length; j++)
        pcm[j * 2 + k] = cap(ch[j] * 53000 * smooth((ch.length - j) / 71000), -32767, 32767)
    }
    let data = ''
    const bytes = new Uint8Array(pcm.buffer)
    for (let j = 0; j < bytes.length; j += 8192) data += String.fromCharCode(...bytes.slice(j, j + 8192))
    return btoa(data)
  }
}
