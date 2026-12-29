// A short duet. Transcribe a synthetic voice and use only the printed
// pixels to determine the tree, its growth and its answering bells.
function film() {
  const call = vocalise(exampleSong(), echoRate)
  const { song } = transcribe(humFrames(call))
  const card = document.createElement('canvas')
  card.width = card.height = 1600
  const paper = card.getContext('2d', { willReadFrequently: true })
  birdCard(paper, song, 1600)
  const read = scanPrint(paper.getImageData(0, 0, 1600, 1600))
  if (String(read?.song) !== String(song)) throw Error('Print failed to carry the melody')
  window.prints = [card.toDataURL()]
  const reply = listenTo(read.score)
  install({ song: read.song, season: 1 }, false)
  const forest = document.createElement('canvas')
  forest.width = canvas.width
  forest.height = canvas.height
  const landscape = forest.getContext('2d')
  landscape.setTransform(scaleO, 0, 0, scaleO, canvas.width / 2, canvas.height / 2)
  cloudForest(landscape, W, H)
  const smooth = (n) => boundO(n) ** 2 * (3 - 2 * boundO(n))
  const melody = melodyOf(read.song)
  const { wash } = brushO(ctx)
  let altitude = 0
  window.recordFrame = (i) => {
    time = i / 24
    const beat = (time - 9) * 3
    if (beat < 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.drawImage(forest, 0, 0)
      ctx.setTransform(scaleO, 0, 0, scaleO, canvas.width / 2, canvas.height / 2)
      const note = melody.findLast((n) => n.t <= time * 3)
      const age = time - note.t / 3
      altitude += 0.22 * ((bellMidi[note.pitch] - 62) / 16 - altitude)
      sunbird(ctx, time, smooth(age * 14) * smooth((0.72 - age) * 6), altitude)
      songStars(ctx, song, time, time * 3)
    } else {
      standing = false
      elapsed = Math.min(48, beat)
      if (i % 8 === 0) {
        recut()
        trigger(reply[i / 8 - 27] || 0, false)
      }
      paint()
    }
    ctx.save()
    const veil = smooth(time - 6.6) * smooth(10 - time)
    if (veil) {
      ctx.globalAlpha = veil
      ctx.fillStyle = '#061329'
      ctx.fillRect(-W / 2, -H / 2, W, H)
      const size = 930 * (0.88 + 0.12 * veil)
      ctx.drawImage(card, -size / 2, -size / 2, size, size)
    }
    ctx.globalAlpha = 1
    for (const s of [-1, 1]) {
      const y = (s * H) / 2
      ctx.fillStyle = wash(0, y, 0, y - s * 165, '#061129fc', '#081226cc', '#08122600')
      ctx.fillRect(-W / 2, y, W, -s * 165)
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffedbf'
    ctx.font = 'italic 52px Georgia,serif'
    const scenes = [
      [0, 'Echo', 'A hummingbird sings nine notes'],
      [7.2, 'The song in the picture', 'Two rings remember two melodies'],
      [9.65, 'The tree answers', 'Each branch gives the bells a new path'],
      [18, 'A second song', 'Its notes will grow the next tree'],
    ]
    ctx.globalAlpha = Math.min(...scenes.map(([at]) => smooth(Math.abs(at - time) * 2.75)))
    const [, title, caption] = scenes.findLast(([at]) => time >= at)
    ctx.fillText(title, 0, -H / 2 + 68)
    ctx.font = 'italic 34px Georgia,serif'
    ctx.fillText(caption, 0, H / 2 - 67)
    if (beat >= 0) songStars(ctx, reply, time, beat)
    ctx.globalAlpha = 1 - smooth(Math.min(time * 2, (26 - time) / 1.2))
    ctx.fillStyle = '#041327'
    ctx.fillRect(-W / 2, -H / 2, W, H)
    ctx.restore()
    return canvas.toDataURL('image/jpeg', 0.95).split(',')[1]
  }
  window.soundtrack = async () => {
    const ac = new OfflineAudioContext(2, 44100 * 26, 44100)
    const source = ac.createBufferSource(),
      buffer = ac.createBuffer(1, call.length, echoRate)
    buffer.copyToChannel(call, 0)
    source.buffer = buffer
    const soft = ac.createGain()
    soft.gain.value = 0.42
    source.connect(soft).connect(ac.destination)
    source.start()
    const bus = instrument(ac)
    for (const [step, mask] of reply.entries()) {
      const pitches = pitchOrder.filter((i) => mask & (1 << i))
      for (const i of pitches) {
        const pan = ac.createStereoPanner()
        pan.pan.value = (0.55 * heights[i]) / 12
        pan.connect(bus)
        voice(ac, pan, i, 9 + step / 3, 1 / Math.sqrt(pitches.length))
      }
    }
    const result = await ac.startRendering()
    const pcm = new Int16Array(result.length * 2)
    for (let k = 0; k < 2; k++) {
      const channel = result.getChannelData(k)
      for (let j = 0; j < result.length; j++)
        pcm[2 * j + k] = clamp(channel[j] * 64000 * smooth((result.length - j) / 67000), -32767, 32767)
    }
    let data = ''
    const bytes = new Uint8Array(pcm.buffer)
    for (let j = 0; j < bytes.length; j += 8192) data += String.fromCharCode(...bytes.slice(j, j + 8192))
    return btoa(data)
  }
}
