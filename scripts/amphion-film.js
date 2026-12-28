// Drive the same city and clock as the interactive instrument at 24 fps.
// Capture the sounding chords in the simulated frame time for offline synthesis.
async function film() {
  const sheet = new Image()
  sheet.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(glassOf(initial))
  await sheet.decode()
  const print = await createImageBitmap(sheet)
  const tracks = []
  let at = 0
  const original = ring
  ring = (chord) => {
    tracks.push([at, chord])
    original(chord)
  }
  const ramp = (t) => {
    const u = bound(t, 0, 1)
    return u * u * (3 - 2 * u)
  }
  window.recordFrame = (i) => {
    at = i / 24
    if (i === 0) begin()
    else if (i === 192) view('walk')
    else if (i === 384) view('map')
    else advance(1 / 24)
    paint()
    ctx.save()
    const { box, halo, line, star, disc, linear } = atelier(ctx)
    const curtain = linear(0, 0, 0, 225, '#080625d6', '#0b133800')
    box(0, 0, W, 225, curtain)
    const windowFade = ramp((at - 16) / 1.25) * ramp((26 - at) / 1.55)
    if (windowFade > 0) {
      ctx.save()
      ctx.globalAlpha = windowFade
      box(0, 0, W, 1000, '#050721e0')
      ctx.translate(W / 2, 500)
      const size = 930 * (0.38 + 0.62 * windowFade)
      halo(0, 0, 760, '#da9c38ac')
      ctx.rotate((1 - windowFade) * -0.48)
      ctx.drawImage(print, -size / 2, -size / 2, size, size)
      const angle = ((at - 16) * Math.PI) / 4
      for (let k = 0; k < 2; k++) {
        const a = k * Math.PI + angle
        const x = size * 0.463 * sin(a),
          y = -size * 0.463 * cos(a)
        halo(x, y, 59, '#ffeab0cc')
        star(x, y, 25, paper)
      }
      ctx.restore()
    }
    if (at < 8 || at > 26) {
      ctx.globalAlpha = at < 8 ? ramp((8 - at) * 1.6) : ramp(at - 26)
      ctx.fillStyle = paper
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.font = 'italic 67px Georgia,serif'
      ctx.fillText('Amphion', 44, 70)
      ctx.font = '18px system-ui'
      ctx.fillStyle = '#ffdb92'
      ctx.fillText('A T H A N O R    /    I X', 48, 128)
    }
    ctx.globalAlpha = max(
      1 - ramp(at * 2),
      1 - ramp((28 - at) / 1.25),
      1 - ramp(abs(at - 8) * 2.6),
      1 - ramp(abs(at - 16) * 2.6),
    )
    box(0, 0, W, 1000, '#06091c')
    ctx.restore()
    return canvas.toDataURL('image/jpeg', 0.96).split(',')[1]
  }
  window.soundtrack = async () => {
    const engine = new OfflineAudioContext(2, 44100 * 28, 44100)
    const master = instrument(engine)
    // The live timbres are panned to the towers they come from.
    for (const [when, chord] of tracks) {
      const hits = notes.map((_, i) => i).filter((i) => chord & (1 << i))
      for (const i of hits) {
        const pan = engine.createStereoPanner()
        pan.pan.value = 1.6 * (plan.rooms[i].x / W - 0.5)
        pan.connect(master)
        voice(engine, pan, i, when, 1 / sqrt(hits.length))
      }
    }
    const buffer = await engine.startRendering()
    const [l, r] = [buffer.getChannelData(0), buffer.getChannelData(1)]
    const data = new Int16Array(l.length * 2)
    for (let i = 0; i < l.length; i++) {
      const gain = 53000 * ramp((l.length - i) / 84000)
      data[2 * i] = bound(l[i] * gain, -32767, 32767)
      data[2 * i + 1] = bound(r[i] * gain, -32767, 32767)
    }
    let bytes = ''
    const pcm = new Uint8Array(data.buffer)
    for (let i = 0; i < pcm.length; i += 8192) bytes += String.fromCharCode(...pcm.slice(i, i + 8192))
    return btoa(bytes)
  }
}
