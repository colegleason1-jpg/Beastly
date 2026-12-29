# Beastly engines

Plain ES modules, zero runtime dependencies. No server startup, microphone access, networking or DOM work on import. Use Node 22.13+ or a modern browser. Canvas, Web Audio and editor adapters require the relevant browser APIs when called.

## Use just one

Build with `npm run engines` at the repository root, or unpack the engines ZIP. Copy any single `.mjs` into a project. It includes all of its own dependencies.

~~~js
import { day } from './solar.mjs'
const { levels, unmet } = day(5, 12, 1)
console.log(levels, unmet)
~~~

## Compose several

For a bundled app, install the local package with `npm install /path/to/Beastly/web/engines` or `npm install ./beastly-engines-0.1.0.tgz`. The package is private and intended for local installation. Each filename is a subpath, for example `import { germinate } from '@beastly/engines/orpheus'`. In a browser you can also serve this entire folder and import `./index.js`. With the ZIP, import `./index.mjs`.

~~~js
import { echoVoice, orpheus, physis, midi } from '@beastly/engines'
const song = echoVoice.exampleSong()
const { tree, fruit } = orpheus.germinate(song)
const svg = physis.plate(tree)
const bytes = midi.midi(midi.phrase(fruit))
~~~

Try `node song-to-city.mjs` from the unpacked kit in a fresh directory. It creates a synthesized call, a botanical print, a MIDI answer, a rose window and an executable city. It refuses to overwrite files. In the source repository run `node /path/to/Beastly/examples/song-to-city.mjs` from an empty folder.

## Engine map

| Import path | Entry points and purpose |
| --- | --- |
| anima | `hatch(song, options)`, `tick(world)`, `measure(world)`, `melody(world, solo)`, `twinGardens(world, shared)`, `changeSeason(world)`, `saveWorld(world)`, `loadWorld(text)` |
| anima-art | `lagoon(ctx)`, `procession(ctx, world, seconds, fraction, solo)` on a 1000-unit square, `portrait(ctx, world, song, size)` for a readable print |
| binah | `sow(song, options)`, `dawn(world)`, `census(world)`, `twoSkies(world, 96, change)`, `intervene(world, plot)`, `waterGrove(world, index, units)`, `encode(world)`, `restore(bytes)` |
| binah-art | `scene(ctx, world)`, `tapestry(ctx, world)`, `readTapestry(imageData)` for a forest in a woven border |
| reef, reef-art | `source(sky)`, `grow(source, law)`, `compare(source)`, `removePane(source, run)` and `lineage(run, id)`. Render with `renderReef(context, run, generation)` on a 5:3 canvas. |
| galaxy, galaxy-art | `cluster(number)`, `step(group)`, `pack(group)`, `unpack(text)`. Use `spiral(ctx, number)` to draw the galaxy. |
| descent | `experiment(seed, freePlanning)` yields between ticks. Use `combine(results)` and `measure(rows, generation)` to separate selection from changes during inheritance. |
| cronus | `universe(seed)`, `advance(world, {records, coupled, look, rewrite})` and `survey(world)` run the Saturn ecology. |
| cronus-mind | `decide(body, medium, time, options)` compares four paths. `observe(body, zone, sign)` and `revise(body, draw)` teach an individual. |
| cronus-archive | `freeze(world)` and `thaw(text)` round-trip the full numerical world and validate checkpoints. |
| cronus-art | `render(ctx, world)` paints the rings and returns hit positions. Call `firmament(cacheCtx)` once per size and supply its canvas as the fifth argument for animation. |
| aeon, aeon-art | `create(seed)`, `tick(world, {fold, join, retain, resonance})`, `census(world)`. Render with `plate(ctx, world, organism)` at 1000 units. |
| wild, wild-art | `seedWild(seed)`, `seasonWild(world)`, `scorch(world, pool)`, `censusWild(world)`. Draw at 1000 units with `paintWild(ctx, world, pool)`. |
| pneuma, pneuma-art | `hatch(seed)`, `beat(world, {test, dream, culture, shift, cut})`, `imagine(map, food)`, `sky(seed, beat)`. Draw with `paint(ctx, world, phase, cache)` at 1000 units. |
| noesis | `infer(pairs, goal)` for 0–18 observations, `trial({seed, goal, wind, turn, reconsider})` for paired action and replay, `bequest(world, settings)` for three Binah futures |
| noesis-art | `render(ctx, run, step, phase, cache)` on a 1000-unit square. Pass a 1-based beat, a fraction in [0,1] and an optional canvas prepared by `backdrop(ctx, run.seed)` |
| hermes, ensemble | `plan(text)` for 37 specialists, `perform(steps, options)` for their adapters, `drawFrame(ctx, frame, size)` for a square canvas |
| echo-voice | `humFrames(Float32Array)` at 12 kHz mono, `transcribe(frames)`, `answerTo(song, tones)`, `voiceWave(song)` |
| echo-art, echo | `sunbird(ctx, seconds, power, altitude)`, `birdCard(ctx, song, size)`. Echo groups the voice and art exports |
| physis | `seedFrom(points)`, `grow(seed)`, `bloomScore(tree)`, `successor(tree)`, `plate(tree)` for SVG |
| orpheus | `listenTo(score)`, `germinate(song)`, `generations(song)`, `confluence(a,b)` for musical inheritance |
| orpheus-art, atlas | `gardenPlan(tree)`, `canopy(ctx, plan, stage)`, `treeRing(ctx, season, size)`, `mapPng(state)` |
| amphion, amphion-art | `bells(start, edges)`, `glassOf(score)`, `cityProgram(score)`, `survey(width, score)`, `cityPainting(ctx, width, plan)` |
| tide, nereid-art, nereid | `cast(hits)`, `scanPrint(imageData)`, `readArtwork(file)`, `imprint(ctx, score, size)`. Nereid combines water and printmaking |
| score, midi, vesper | `readScore(data)`, `phrase(score)`, `midi({chords})`, `sequencer()`, `instrument(audioContext)`, `voice(ctx, out, index, time, strength)` |
| motion, thread | `capturePath(raw)`, `withMotion(html, score)`, `flight(points, seconds, width, height, index)` on normalized paths |
| monsoon | `meanField(flies)` and `advancePhase(phase, speed, field, seconds)` for coupled oscillators |
| aurelia | `table(alpha)` and `chain(mode)` for noise-driven springs with memory. Call `pluck(angle)` and `step(1/120)` on the chain |
| solar, orbit, garden | `day(power, capacity, load)`, `step(x,y,vx,vy)`, `drawGarden(ctx, degrees, scale, depth)` |
| sky, plates | `orrery()`, `plate(index)` for seeded decorative SVG |
| rank, stream | `forward(features(query, item), weights)` for the small local ranker, `unpack(stream)` for streamed model output |
| checks, journal, backup | `parseChecks(source)`, `frameSource(html, steps)`, `repairBrief(report, checks)`, `record(run, event)`, `backup(runs, saved)`, `readBackup(source, uid)` |

The index uses camelCase for hyphenated paths, for example `echoVoice`. The source package shares imports. The separate bundles intentionally include their dependencies so each file travels alone.

## Interchange

A **song** is an array of 48 integers from 0 to 255, one every third of a second. A zero is a rest. Bit positions 0–7 are D3, A3, D4, A4, D5, B4, F♯4 and B3. A **score** is a graph `{start, edges}`. Each edge is `[from, to, delayInTicks, points]` with a delay of 1–12, and points are normalized coordinate pairs. Validate untrusted data with `orpheus.lineage({season: 1, song})` or `score.readScore(data)` before using it. Keep generated HTML in a sandbox.

Echo expects one unaccompanied voice. A short, steady hum with separate notes works best. Transcription fits the pitches to eight bells and snaps attacks to the nearest available tick. Silence can yield no transcription. Practice compares the order of pitches after transposition, with one semitone of tolerance. It does not grade rhythm.

## Add the instrument to another app

Serve `echo-studio.mjs` in your project. The studio has its own styles inside a shadow root. Call the function from a button after the document body exists. The returned function closes it. The studio only asks for microphone access when the player chooses Record.

~~~js
import { openEcho } from './echo-studio.mjs'
document.querySelector('#hum').onclick = () => {
  openEcho({
    onPlant(song) {
      console.log('48 steps', song)
    },
  })
}
~~~

Pass an optional `song` to offer its upper voice under Tree song. Only the numeric melody is passed to `onPlant`. Leave out the callback to use the studio for export alone. For a custom interface, use `echo-audio` for file decoding and recording and `echo-voice` for the pitch tracker. The combined `echo` entry includes these, the studio and the bird artwork.

## Pocket controller

Use `hermes.mjs` to propose a sequence of engine IDs with `plan(text)`, and `ensemble.mjs` to call `await perform(steps, {points})` after review. For a closed-loop controller use `swarm(seed)`, `steer(flies, target)` and `advance(flies, coupling)` from Hermes. See HERMES.md in the source tree for the model card.

## Learn in a garden

~~~js
import { hatch, tick, changeSeason, twinGardens, saveWorld, loadWorld } from './anima.mjs'
const song = Array.from({length: 48}, (_, i) => i % 4 ? 0 : 1 << ((i / 4) % 8))
const world = hatch(song, {seed: 193})
for (let i = 0; i < 36; i++) tick(world)
changeSeason(world)
const {awake, dreams} = twinGardens(world)
console.log(awake.harvest, dreams.harvest)
const copy = loadWorld(saveWorld(world))
console.log(tick(world) === tick(copy))
~~~

The simulation has its own fixed clock. One call to `tick` advances one decision and returns the current eight-bit chord. For all 96 beats of a projected brood, use `dreams.music`. To plant its last 48 beats in Orpheus, use `dreams.song`. Projections leave the original world untouched. A replay stores initial conditions and scheduled changes. For export stay within 48,000 beats, use the same engine revision to load it, and change the world only via the public operations. See ANIMA.md in the source tree.

## A gesture, a forest and a score

~~~js
import { fromStroke, sow, dawn, intervene, chorus, encode, restore, twoSkies } from './binah.mjs'
import { midi } from './midi.mjs'

const garden = sow(fromStroke([[0, .25], [.3, .8], [.6, .4], [1, .5]]))
for (let n = 0; n < 24; n++) dawn(garden)
intervene(garden, 7)
const replay = encode(garden)
const { a, b, changed } = twoSkies(restore(replay), 96, 'nudge')
const track = midi({ chords: chorus(b) })
console.log(replay.length, changed, track.length)
~~~

Input points are normalized to the unit square. Plot numbers in code are 0–14. Use `'shuffle'` in place of `'nudge'` to permute rainfall in 48-day blocks, or a plot number to compare a clearing with an undisturbed copy. The returned worlds can continue independently. The 144-byte replay stores initial conditions and up to 24 interventions during 24,000 dawns. Reconstruct with the same engine revision. The visual module draws onto a 1000-unit square. Scale the context before drawing to change resolution. Pass the whole, uncropped print as ImageData to `readTapestry` to recover a world.

## Give a future grove the water

~~~js
import { bequest } from './noesis.mjs'
import { sow, encode } from './binah.mjs'
import { exampleSong } from './echo-voice.mjs'
import { midi } from './midi.mjs'

const now = sow(exampleSong())
const run = bequest(now, {goal: 1, wind: 30, turn: true, reconsider: true})
const seed = encode(run.heirs.linked.world)
const track = midi({chords: run.linked.song})
~~~

The original world stays at its original dawn. Choose `heirs.linked`, `heirs.echo` or `heirs.even` to continue at dawn +156. Each uses at most three of the 24 events in a Binah archive. Updated readers accept older forests. Use the current reader for a forest that has received water. A trial seed controls the pipes and wind independently of the forest seed.
