// Numeric data passes between steps. Each adapter calls a known engine.
// The suggested plan is separate from execution. Text is never evaluated.
import { hatch, lifespan, tick, melody as mothSong, saveWorld, measure } from './anima.js'
import { lagoon, procession, portrait } from './anima-art.js'
import { bequest } from './noesis.js'
import { render as rainMirror, names } from './noesis-art.js'
import { sow, dawn, intervene, census, chorus, encode } from './binah.js'
import { scene, tapestry } from './binah-art.js'
import { specialists, steer, swarm, advance } from './hermes.js'
import { founder, seedFrom, grow, bloomScore, plate } from './physis.js'
import { listenTo, germinate, generations } from './orpheus.js'
import { treeRing, canopy, gardenPlan, horizon } from './orpheus-art.js'
import { cycleAtlas } from './atlas.js'
import { step as orbit } from './orbit.js'
import { day } from './solar.js'
import { drawGarden } from './garden.js'
import { capturePath } from './motion.js'
import { flight } from './thread.js'
import { chain } from './aurelia.js'
import { meanField } from './monsoon.js'
import { sequencer } from './vesper.js'
import { midi } from './midi.js'
import { readScore } from './score.js'
import { glassOf, cityProgram } from './amphion.js'
import { cityPainting, survey } from './amphion-art.js'
import { cast } from './tide.js'
import { imprint } from './nereid.js'
import { flower, lily, water } from './nereid-art.js'
import { birdCard } from './echo.js'
import { cloudForest, sunbird, songStars } from './echo-art.js'
import { exampleSong, voiceWave, transcribe, humFrames } from './echo-voice.js'
import { decodeClip } from './echo-audio.js'
import { openEcho } from './echo-studio.js'
import { orrery } from './sky.js'
import { plate as emblem } from './plates.js'
import { features, forward, weights } from './rank.js'
import { backup } from './backup.js'
import { fixtures, parseChecks } from './checks.js'
import { journal, record, timeline } from './journal.js'
import { clean } from './stream.js'

const turn = 2 * Math.PI
const clampTo = (value, min, max) => Math.min(max, Math.max(min, value))
function amount(text, fallback, min, max) {
  const n = text.match(/\d+(?:\.\d+)?/)
  return n ? clampTo(Number(n[0]), min, max) : fallback
}
function json(data) {
  return { ext: 'json', type: 'application/json', data: JSON.stringify(data, null, 2) }
}
function file(ext, type, data) {
  return { ext, type, data }
}
function vector(svg) {
  return file(
    'svg',
    'image/svg+xml',
    svg.includes('xmlns=')
      ? svg
      : svg.replace(
          '<svg ',
          '<svg xmlns="http://www.w3.org/2000/svg" style="color:#f6d18e;background:#08182b" ',
        ),
  )
}
function trace(c, path, color = '#ffd686', size = 3) {
  c.beginPath()
  for (const p of path) c.lineTo(p[0] * 1000, p[1] * 1000)
  c.strokeStyle = color
  c.lineWidth = size
  c.stroke()
}
function light(c, x, y, r, color) {
  const fill = c.createRadialGradient(x, y, 0, x, y, r)
  fill.addColorStop(0, '#fffccb')
  fill.addColorStop(0.15, color)
  fill.addColorStop(1, color + '00')
  c.fillStyle = fill
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function blue(c) {
  c.fillStyle = '#061933'
  c.fillRect(0, 0, 1000, 1000)
  for (let j = 0; j < 360; j++)
    light(c, 500 + 496 * Math.cos(27 * j), 500 + 500 * Math.sin(82 * j), j % 19 ? 2 : 7, '#65e0ec')
}
function treeView(tree) {
  return (c) => {
    c.translate(500, 500)
    horizon(c, 1000, 1000)
    canopy(c, gardenPlan(tree))
  }
}
function constellation(song) {
  return (c) => {
    blue(c)
    for (let t = 0; t < 48; t++) {
      const theta = (turn * t) / 48
      for (let j = 0; j < 8; j++) {
        const r = 123 + 42 * j
        light(
          c,
          500 + r * Math.sin(theta),
          500 - r * Math.cos(theta),
          song[t] & (1 << j) ? 36 : 4,
          j % 2 ? '#54fbd8' : '#ffb558',
        )
      }
    }
  }
}
function canon(points) {
  const hits = Array.from({ length: 8 }, (_, j) => {
    const [x, y] = points[Math.round((j * (points.length - 1)) / 7)]
    return { j, u: x - 0.58 * y }
  }).sort((a, b) => a.u - b.u || a.j - b.j)
  return cast(hits.map(({ j }, i) => [j, i * 666]))
}

// A fresh ensemble starts with the example call or a path from the user.
// Returned pictures are functions of a 1000 × 1000 canvas, painted on demand.
export async function perform(steps, { points, clip, signal } = {}) {
  if (!Array.isArray(steps) || !steps.length || steps.length > 8)
    throw Error('Choose one to eight steps.')
  const labels = new Map(specialists.map((d) => [d.id, d.title]))
  if (steps.some((s) => !labels.has(s?.id))) throw Error('Choose an engine for each step.')
  const path = points || founder.mark.map(([x, y]) => [0.5 + x / 1200, 0.5 + y / 1200])
  if (
    !Array.isArray(path) ||
    path.length < 2 ||
    path.length > 512 ||
    path.some(
      (p) => !Array.isArray(p) || p.length !== 2 || p.some((x) => !Number.isFinite(x) || x < 0 || x > 1),
    )
  )
    throw Error('Draw a line inside the picture.')
  const run = { time: Date.now(), journal: journal() }
  const brief = steps
    .map((s) => s.text || labels.get(s.id))
    .join(' → ')
    .slice(0, 5000)
  const frames = []
  let family, performanceSong, woodland, forestSong, rain, rainSong
  let line = path.map((p) => p.slice()),
    song = exampleSong(),
    tree = germinate(song).tree,
    score = bloomScore(tree)
  function compose(s) {
    score = readScore(s)
    if (!score) throw Error('The graph is incomplete.')
    song = listenTo(score)
  }
  function plant() {
    tree = grow(seedFrom(line) || founder)
    compose(bloomScore(tree))
  }
  if (points) plant()
  record(run, 'draft')
  for (const step of steps) {
    signal?.throwIfAborted()
    const id = step.id,
      title = labels.get(id),
      text = String(step.text || title).slice(0, 512)
    let note,
      draw,
      art,
      live,
      play = false,
      studio = false
    const files = []
    switch (id) {
      case 'anima': {
        const generation = Math.round(amount(text, 1, 1, 32))
        const w = hatch(song)
        for (let i = 0; i < (generation - 1) * lifespan + 72; i++) tick(w)
        family = w
        song = performanceSong = mothSong(w)
        tree = germinate(song).tree
        score = bloomScore(tree)
        draw = (c) => {
          lagoon(c)
          procession(c, w, w.ticks / 2, 1)
        }
        const stats = measure(w)
        note =
          'Brood ' +
          w.generation +
          ' · ' +
          stats.weights +
          ' weights · ' +
          stats.harvest.toFixed(1) +
          ' nectar'
        files.push(file('json', 'application/json', saveWorld(w)))
        break
      }
      case 'anima-art': {
        const w = performanceSong === song ? family : hatch(song)
        const music = song
        draw = (c) => portrait(c, w, music, 1000)
        note = 'Eight lantern moths · two rings of music'
        break
      }
      case 'noesis':
      case 'noesis-art': {
        if (id === 'noesis' || rainSong !== song) {
          const start = forestSong === song ? woodland : sow(song)
          const goal = /west/i.test(text) ? 0 : /east/i.test(text) ? 2 : 1
          rain = bequest(start, { goal, wind: amount(text, 30, 0, 100) })
          woodland = rain.heirs.linked.world
          song = forestSong = rainSong = rain.linked.song
          tree = germinate(song).tree
          score = bloomScore(tree)
        }
        const trial = rain
        draw = (c) => rainMirror(c, trial)
        note =
          names[trial.goal] +
          ' · ' +
          trial.linked.water[trial.goal] +
          ' of 30 drops · echo ' +
          trial.echo.water[trial.goal] +
          ' · dawn ' +
          woodland.time
        files.push(file('bin', 'application/octet-stream', encode(woodland)))
        break
      }
      case 'binah':
      case 'binah-art': {
        if (id === 'binah' || forestSong !== song) {
          const days = Math.round(amount(text, 96, 1, 480))
          const w = sow(song)
          while (w.time < days) {
            dawn(w)
            if (w.time === 24) intervene(w, 7)
          }
          woodland = w
          song = forestSong = chorus(w)
          tree = germinate(song).tree
          score = bloomScore(tree)
        }
        const garden = woodland
        const stats = census(garden)
        draw = id === 'binah' ? (c) => scene(c, garden) : (c) => tapestry(c, garden)
        note = 'Dawn ' + garden.time + ' · ' + stats.alive + ' trees · ' + stats.families + ' families'
        files.push(file('bin', 'application/octet-stream', encode(garden)))
        break
      }
      case 'orbit': {
        const speed = amount(text, 1.12, 0.7, 1.28)
        let p = [1, 0, 0, speed]
        const coords = []
        for (let i = 0; i < 5200; i++) {
          p = orbit(...p)
          if (i % 16 === 0) coords.push(p.slice(0, 2))
        }
        const radius = Math.max(...coords.flat().map(Math.abs))
        line = coords.map((pair) => pair.map((x) => 0.5 + (x * 0.425) / radius))
        const trail = line
        draw = (c) => {
          blue(c)
          light(c, 500, 500, 150, '#ff983e')
          trace(c, trail)
          light(c, ...trail.at(-1).map((v) => v * 1000), 54, '#7cffe1')
        }
        note = speed + ' × circular speed · ' + line.length + ' points'
        break
      }
      case 'motion': {
        const gesture = capturePath(line.map(([x, y], i) => [x, y, 20 * i]))
        const trail = line
        draw = (c) => {
          blue(c)
          trace(c, trail)
          for (const [x, y] of trail) light(c, x * 1000, y * 1000, 12, '#ffa259')
        }
        note = gesture.frames.length + ' keyframes'
        files.push(json(gesture))
        break
      }
      case 'thread': {
        const trail = line
        const poses = Array.from({ length: 9 }, (_, j) => flight(trail, 1.2, 1000, 1000, j))
        draw = (c) => {
          blue(c)
          trace(c, trail, '#ff8064')
          for (const [x, y, k, a, , ,] of poses) {
            c.save()
            c.translate(x, y)
            c.rotate(a)
            c.scale(k, k)
            light(c, 0, 0, 31, '#ff9a43')
            c.strokeStyle = '#fff1b8'
            c.lineWidth = 3
            c.beginPath()
            c.moveTo(-15, -24)
            c.quadraticCurveTo(7, -18, 4, 0)
            c.quadraticCurveTo(7, 18, -15, 24)
            c.stroke()
            c.restore()
          }
        }
        files.push(json(poses))
        note = 'Nine birds follow the path'
        break
      }
      case 'solar': {
        const power = amount(text, 5, 0, 30)
        const data = day(power, 10, 1)
        line = data.levels.map((v, i) => [0.06 + (i * 0.88) / 23, 0.88 - (v * 0.72) / 10])
        const trail = line
        draw = (c) => {
          blue(c)
          light(c, 495, 290, 220, '#f77a3d')
          trace(c, trail)
          for (const [x, y] of trail) {
            c.fillStyle = '#63eac477'
            c.fillRect(x * 1000 - 12, y * 1000, 24, 900 - y * 1000)
          }
        }
        note = power + ' kW solar · 10 kWh battery · 1 kW load · ' + data.unmet.toFixed(1) + ' kWh unmet'
        files.push(json(data))
        break
      }
      case 'garden': {
        const angle = amount(text, 27, 8, 64)
        draw = (c) => {
          c.scale(1, 1000 / 820)
          drawGarden(c, angle, 0.72, 10)
        }
        note = '1,023 branches · ' + angle + '°'
        break
      }
      case 'aurelia': {
        const ring = chain(/white/i.test(text) ? 0 : /brown/i.test(text) ? 2 : 1)
        ring.pluck(Math.atan2(line[0][1] - 0.5, line[0][0] - 0.5))
        for (let i = 0; i < 108; i++) ring.step(1 / 120)
        line = ring.angles.map((a, i) =>
          [0.5 + 0.38 * Math.sin(a) * (1 + ring.x[i]), 0.5 + 0.38 * Math.cos(a) * (1 + ring.x[i])].map(
            (v) => clampTo(v, 0, 1),
          ),
        )
        const trail = line
        draw = (c) => {
          blue(c)
          for (let j = 0; j < 68; j++) {
            c.save()
            c.translate(500, 500)
            c.rotate(j * 0.021)
            c.scale(1 - j * 0.01, 1 - j * 0.01)
            c.translate(-500, -500)
            trace(c, trail, j % 3 ? '#53ebd56b' : '#ffc164a6', 1.9)
            c.restore()
          }
        }
        note = ['White', 'Pink', 'Brown'][ring.mode] + ' noise · 144 springs'
        break
      }
      case 'monsoon': {
        const target = amount(text, 72, 0, 100) / 100
        const seed = 729 + Math.round(line[0][0] * 144)
        const f = swarm(seed)
        for (let i = 0; i < 24; i++) advance(f, steer(f, target))
        line = f.slice(0, 32).map(([, , a], i) => [0.07 + (i * 0.86) / 31, 0.5 + 0.38 * Math.sin(a)])
        compose(canon(line))
        const reached = meanField(f).synchrony
        note = 'After 6 s · ' + (100 * reached).toFixed(1) + '% synchrony'
        live = { target, seed }
        draw = treeView(tree)
        files.push(json({ target, reached, phases: f.map((v) => v[2]) }))
        break
      }
      case 'physis':
        plant()
        draw = treeView(tree)
        note = 'The branches wrote ' + score.edges.length + ' musical paths'
        files.push(vector(plate(tree, 940)))
        break
      case 'orpheus': {
        tree = germinate(song).tree
        compose(bloomScore(tree))
        draw = treeView(tree)
        note = 'A child tree answered with ' + song.filter(Boolean).length + ' chords'
        break
      }
      case 'orpheus-art': {
        const grove = germinate(song)
        draw = (c) => treeRing(c, grove, 1000)
        note = 'Two generations in one print'
        break
      }
      case 'atlas': {
        const route = generations(song, 192)
        let step
        do {
          const until = performance.now() + 10
          do {
            step = route.next()
          } while (!step.done && performance.now() < until)
          if (!step.done) await new Promise((r) => setTimeout(r, 0))
          signal?.throwIfAborted()
        } while (!step.done)
        const map = step.value
        if (map.period) draw = (c) => cycleAtlas(c, 1000, map, 1)
        note = map.period
          ? 'Repeats after ' + map.period + ' seasons · starts at ' + (map.entry + 1)
          : 'No repeat found in 192 seasons'
        files.push(json(map))
        break
      }
      case 'tide':
        compose(canon(line))
        note = 'Eight fish formed a closed canon'
        draw = constellation(song)
        break
      case 'nereid': {
        const snapshot = score
        draw = (c) => imprint(c, snapshot, 1000)
        note = 'The scales hold ' + snapshot.edges.length + ' musical paths'
        break
      }
      case 'nereid-art': {
        const melody = song
        draw = (c) => {
          water(c, 1000, 1000)
          for (let i = 0; i < 12; i++) {
            const a = (turn * i) / 12,
              x = 500 + 340 * Math.cos(a),
              y = 500 + 340 * Math.sin(a)
            lily(c, x, y, 108, a)
            if (melody[i]) flower(c, x, y, 55 + (melody[i] % 44), i % 2)
          }
          flower(c, 500, 500, 195, 1)
        }
        note = 'Lilies mark the first twelve beats'
        break
      }
      case 'amphion':
        art = vector(glassOf(score))
        files.push(art, file('mjs', 'text/javascript', cityProgram(score)))
        note = 'Rose window and executable city'
        break
      case 'amphion-art': {
        const plan = survey(1000, score)
        draw = (c) => cityPainting(c, 1000, plan)
        note = 'Eight towers · ' + score.edges.length + ' bridges'
        break
      }
      case 'score':
        compose({
          start: score.start,
          edges: score.edges.map(([a, b, n, pts]) => [b, a, n, pts.slice().reverse()]),
        })
        note = 'Reversed every bridge'
        draw = constellation(song)
        files.push(json(score))
        break
      case 'vesper': {
        const seq = sequencer()
        const hits = song.map((mask) => {
          for (let j = 0; j < 8; j++) if (mask & (1 << j)) seq.fire(j)
          return seq.step([])
        })
        play = true
        note = hits.flat().length + ' bell strikes · 16 seconds'
        files.push(json(hits))
        break
      }
      case 'midi':
        files.push(file('mid', 'audio/midi', midi({ chords: song })))
        note = '48 steps · 90 BPM'
        break
      case 'echo': {
        const line = song
        draw = (c) => birdCard(c, line, 1000)
        note = 'Read this songbird in Orpheus'
        break
      }
      case 'echo-art': {
        const line = song
        draw = (c) => {
          c.translate(500, 500)
          cloudForest(c, 1000, 1000)
          sunbird(c, 0.26, 0.92)
          songStars(c, line, 0)
        }
        note = 'One star per sung note'
        break
      }
      case 'echo-audio': {
        if (!clip) throw Error('Choose an audio clip first.')
        const { samples } = await decodeClip(clip)
        const result = transcribe(humFrames(samples))
        if (!result) throw Error('No clear melody. Try a short hum.')
        song = result.song
        tree = germinate(song).tree
        score = bloomScore(tree)
        draw = constellation(song)
        note = result.tones.length + ' tones heard'
        break
      }
      case 'echo-voice':
        files.push(file('wav', 'audio/wav', voiceWave(song)))
        play = true
        note = 'Synthesized voice · 24 kHz'
        break
      case 'echo-studio': {
        const melody = song
        studio = (options) => openEcho({ ...options, song: melody })
        note = 'Open Echo to record or practice'
        break
      }
      case 'sky':
        art = vector(orrery())
        files.push(art)
        note = 'A fixed sky of gold and ink'
        break
      case 'plates':
        art = vector(emblem(/fern|tree/.test(text) ? 2 : /sun/.test(text) ? 1 : 0))
        files.push(art)
        note = 'Copperplate illustration'
        break
      case 'rank': {
        const query = text.replace(/\b(rank|search|suggest|match)\b/gi, '')
        const ranking = specialists
          .filter((d) => d.id !== 'rank')
          .map((d) => [
            d.title,
            forward(features(query, { title: d.title, prompt: d.id }), weights).score,
          ])
          .sort((a, b) => b[1] - a[1])
        note =
          'Closest titles · ' +
          ranking
            .slice(0, 2)
            .map((d) => d[0])
            .join(', ')
        files.push(json(ranking))
        break
      }
      case 'journal':
        record(run, 'preview')
        files.push(json(timeline(run.journal)))
        note = frames.length + ' earlier steps · ' + (Date.now() - run.time) + ' ms'
        break
      case 'checks': {
        if (!readScore(score)) throw Error('Invalid score')
        const tests = parseChecks(fixtures.orpheus)
        note = 'Valid graph · ' + tests.length + ' Orpheus checks prepared'
        files.push(json(tests))
        break
      }
      case 'backup':
        files.push(
          file('json', 'application/json', backup([], [{ title: 'Hermes recipe', prompt: brief }])),
        )
        note = 'Prompt archive for Athanor · no recordings'
        break
      case 'stream':
        files.push(file('txt', 'text/plain', clean(brief)))
        note = 'Plain text recipe'
        break
      default:
        throw Error('Missing adapter')
    }
    const replay = performanceSong === song ? saveWorld(family) : undefined
    const forest = forestSong === song ? encode(woodland) : undefined
    frames.push({ id, title, note, draw, art, files, song, score, live, play, studio, replay, forest })
  }
  return frames
}
export function drawFrame(c, frame, size = 1000) {
  c.save()
  c.scale(size / 1000, size / 1000)
  try {
    ;(frame.draw || constellation(frame.song))(c)
  } finally {
    c.restore()
  }
}
