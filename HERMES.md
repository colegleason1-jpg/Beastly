# Hermes · pocket Athanor

[Open the source](web/engines/hermes.js) · [Download the pocket edition](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Hermes.html)

Run `npm run portable`. Open `dist/Hermes.html` in a modern browser, serve the single file `dist/pocket/index.html` from any static host, or choose **Open Hermes** from the full Forge. For a small cloud deployment upload just that pocket directory. JavaScript runs on the visitor's device. No functions, weights service, training corpus, API keys, fonts or editor bundle are needed at runtime. A secure context is needed for microphone access. The full editor still supports its optional large code model.

## An engine you can move

Copy `hermes.mjs` from the engine kit to use the specialist networks alone, or add `ensemble.mjs` to run the included adapters. A browser canvas is needed for painting. Here is a complete Node example.

~~~js
import { plan } from './hermes.mjs'
import { perform } from './ensemble.mjs'
import { writeFile } from 'node:fs/promises'
const steps = plan('Trace an orbit then grow a tree then paint a city then write MIDI')
console.table(steps.map(({text, id}) => ({text, id})))
// In an interactive app, let the person review these IDs before executing.
if (steps.every(s => s.id)) {
  const frames = await perform(steps)
  await writeFile('orbit.mid', frames.at(-1).files[0].data, {flag:'wx'})
}
~~~

In the editor, change any menu to override the match. Use one to eight clauses, separated by “then”, an arrow, a newline or a semicolon. A stroke provides normalized points. Orbit, solar, fireflies and the spring ring can write a new path. Physis turns the path into a tree, its branch geometry into a graph, and the graph into a 48-step score. Painting, listening and exports use that state. Return to earlier results to inspect their data. Each run starts fresh. Behind a declined match is a small vocabulary, not an ability to write new programs. An unsupported request can also score high, so review the list.

- **Path controls** accept launch speed in circular units from 0.7 to 1.28, solar array size from 0 to 30 kW, fractal branch angle from 8 to 64 degrees, or target synchrony from 0 to 100 percent. Put one positive number in each phrase. Fireflies run a six-second simulation for the saved sample. The slider changes live control and Scatter perturbs the display. Run again to change the snapshot.
- **Lantern moths** runs [Anima](ANIMA.md) to beat 72 in the requested brood (1–32). The replay file carries this particular world. A portrait carries its song. In full Athanor use **Continue Anima** to inspect the learned weights. **Seed Anima** starts a fresh world from any other song.
- **Rain mirror** calls [Noesis](NOESIS.md) on a forest from the previous step, or starts one with the current song. Try “Guide the rainfall east 40” to target the eastern grove at 40% wind. The default is Vale at 30%. The next steps can paint the mirror, weave the resulting forest and export the 48-beat action and rain score. Use the Noesis page for the changing pipes and adaptive policies.
- **Living forest** takes a song through [Binah](BINAH.md). Choose 1–480 dawns, with a clearing at dawn 24 if reached. The default is 96. **Weave a tapestry** saves the current forest in its colored border. A tapestry requested alone grows a forest first. In full Athanor, choose **Continue Binah** to open the same world. Its chorus also feeds the next engine.
- **Utilities** are intentionally scoped. Check validates the graph and prepares the Orpheus checks. The archive stores a prompt compatible with Athanor import. The journal covers the current run. Open Echo to use its voice studio, or choose Import a recording to feed an audio file into a chain. The clip stays local.
- **Cloud and CPU** measurements cover the standalone page. The full editor grew slightly because it now embeds the pocket UI. A small download does not guarantee the same drawing performance on every device. There is no continuous model polling outside the swarm.

## Model card

The 5→12→1 shape comes from inspecting THETA-0 at Fruscupper.io-Frumblog revision 909e33e, `src/theta0/pinn.ts`. Its hidden layer, explicit dynamics and deterministic CPU training suggested a design pattern. Hermes uses fresh parameters and different tasks and losses. Athanor’s older 289-parameter search ranker is separate.

Each of 37 independent networks sees the evidence for one existing module. Five inputs are capped exact keyword hits, stem hits, supporting term hits, best character-trigram overlap and the strongest competing evidence. Vocabulary, feature extraction and the adapters are hand-authored. The neural networks learn the mapping from evidence to relevance using 1,143 positive, contrasting and neutral training phrases. Each model starts from seeded random weights and takes 16,000 stochastic gradient steps. After quantization the output is a match score, not a probability estimate. No evidence, a score below 0.50 or a lead under 0.08 leaves the step unresolved. The runtime has no free-form text generation or execution of prompt code.

The 38th network learns an actual continuous control decision. A teacher runs 1,400 simulated Monsoon swarms, testing 21 possible coupling strengths for twelve 50 ms steps each. It selects a force for eight goals per swarm using squared error plus a small penalty for large forces. The student trains for 160,000 steps. It observes target error, current phase coherence, natural phase drift, angular dispersion and a speed-weighted moment. It emits a signed coupling between −4 and 6. Every quarter second simulated, it measures the new state and adjusts. Monsoon integrates the equations. The controller cannot write the measured synchrony.

## Reproduce

~~~sh
npm run teach
npm run portable
npm run measure
npm test
python test/hermes.py
~~~

The trainer is plain JavaScript, with seeded initialization and logistic cross-entropy. 38 × 85 parameters occupy 3,230 signed bytes plus 152 bytes for 38 scales. Base64 and the code add overhead. With Anima, Binah and Noesis the HTML measured 157,942 bytes and 73,617 bytes with gzip. A Node 24 run in the cloud workspace took 59 microseconds median per routing decision after warmup, excluding drawing. Measure again on the target CPU.

On the authored English suite 71 of 74 phrases went to their intended engine, two were declined and one selected a different related engine. Fifteen of 16 unsupported phrases were declined. No first choice changed after quantization on the 74 examples. This suite shares vocabulary with the lessons and is a regression check. It cannot estimate general natural-language understanding.

The control comparison used 50 unseen initial seeds and six target values per seed, 64 fireflies, six simulated seconds. Mean absolute final synchrony error was 28.97 percentage points with Monsoon’s fixed 1.12, 4.86 with a proportional feedback rule and 1.68 with the learned controller. The fixed setting has no target input. The proportional rule was a single reference gain, not an optimized baseline. These results describe simulations only. Inspect [the measurements](scripts/measure-hermes.mjs) and [the teacher](scripts/teach-swarm.mjs).
