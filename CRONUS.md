# Cronus · Saturn Observatory

**What can the next inhabitants inherit if every parent dies?**

[Open the offline observatory](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus.html) in a modern browser or use **Cronus** in Athanor. Save the HTML locally first. For an independent clock, see the [ThinkPad guide](THINKPAD.md).

## An observation in sky 417

[One tick before extinction](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus-Before.html) opens paused. Press **Resume** at four ticks per second. Give it about 17 seconds. Or open the [moment of the reversal](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus-Silence.html). In **Journal**, expand the first appearances to see the decisions.

| Tick | What happened |
| ---: | --- |
| 4,360 | Body 7211 wrote a mark. |
| 4,399 | Its author died. |
| 4,437 | One living body remained among 24 public records. |
| 4,438 | The last body dissolved. |
| 4,502 | Dust condensed into a body without a parent. |
| 4,504 | Body 7344 at site 17 read the old mark. The world now had six bodies and twenty records. |

With that mark hidden, the two options scored equally at 0.706 and the traveler's inherited or initial drift favored east. With the mark visible, west scored 0.746 and east 0.665. It went west. **The current ran east.** The first trace of the old world to change a decision in the new one was a mistake.

This comparison holds the body, time, resources and other records fixed for one decision. In the first 6,000 ticks, 12,225 turns changed when a dead writer's local mark was hidden. Of those, 10,514 matched the current with the mark present. These counts come from one seed. They measure immediate alignment. They cannot tell us if a longer journey paid off.

## Reading the sky

- Lights represent bodies. Select one, or choose **Inspect life** for a snapshot of a complex body. Each small light within a shared outline represents one cell. Diamonds mark records. A flash accompanies a learning rule change. The chart shows bodies in mint and joined bodies in gold, sampled every eight ticks.
- **Listen** turns births, unions and the population into sound. **Journal** keeps first appearances, a sample of recent events, and totals. Reading a note or inspecting an individual leaves time running unless you pause.
- **Archive → Save world** exports the numerical state as JSON. **Save picture** exports a PNG of the sky. The JSON carries continuity. Open it in any standalone copy. Imports and embedded examples start in preview with local saving disabled. **Replace local save** explicitly adopts the new branch. Export the old one first.
- A standalone browser tab saves locally every 20 seconds when possible. Closing it stops the clock. Avoid running multiple copies against one local save. The Linux service advances without a browser, and **Freeze view** holds only its display. Reduced motion starts the display paused.

## What the eight ideas mean here

| Idea | Mechanism and limit |
| --- | --- |
| Matter | Waves of charge sweep three 40-site rings. Dust moves toward denser neighbors. A threshold converts accumulated matter and charge into a cell. This conversion is a designed law. |
| Metabolism | Bodies move, consume charge, spend energy on maintenance, writing, reproduction and learning, and return dust on death. Two overlapping shadows can starve every inhabitant. |
| Heredity | Offspring inherit cell lineages, a fraction of their maps, and the parent's rule. Sensitivity, affinity and planning horizon can mutate. |
| Multicellularity | Encounters sometimes fuse bodies. Up to four cells can move, feed and reproduce together. |
| Nervous systems | Each cell hears a weighted, delayed signal from its neighbor. Prediction errors adjust the link. The journal counts turns that reverse with those links muted. |
| Imagination | The controller scores four two-step paths using learned estimates, visible resources and a clock cue. It cannot read the true current or future harvests. |
| Civilization | Energy buys public memory. Each sector holds one mark for up to 190 ticks. Contradictory observations can replace it. This is a primitive shared record, with no language or institutions. |
| Recursive intelligence | A controller replays up to 24 encounters to test three edits every 12 ticks when it can afford them. Each proposal changes an estimator coefficient and the radius for future edits. Only a lower rehearsal error is accepted. |

The laws, sensors, action space and range of possible edits are fixed by design. A rehearsal can overfit. There is no evidence of subjective experience or guarantee of increasing intelligence. The timings and choices above come from running those laws. The engine contains no scheduled extinction, resurrection or milestone script.

## Reuse or reproduce

```js
import { universe, advance, survey } from './web/engines/cronus.js'
import { freeze, thaw } from './web/engines/cronus-archive.js'
const sky = universe(417)
while (sky.time < 4437) advance(sky)
const branch = thaw(freeze(sky))
while (sky.time < 4504) advance(sky)
console.log(survey(sky), sky.first.across)
while (branch.time < 4504) advance(branch, { records: false })
console.log(survey(branch))
```

Removing all records changes future paths and energy use. The one-turn comparison in the journal isolates the effect of a single record more narrowly. Other engine switches are `look`, `coupled` and `rewrite`.

Run the following from a checkout with Node 24 and the project dependencies installed.

```sh
npm run portable
node scripts/observe-cronus.mjs
npm run engines
npm test
bash scripts/pack-cronus.sh
python test/cronus.py
python test/station.py
```

The packaging script accepts an optional path to the pinned npm runtime archive. It checks the archive digest before extraction. Output goes into `dist/`. Browser checks use Python Playwright with Chromium. For local development on Linux, `bash station/start.sh` uses the system Node if the bundled one is absent. Configure the launcher via `CRONUS_RATE` (1–240 ticks/s, default 24), `CRONUS_HOME`, `CRONUS_PORT` and an optional first-run `CRONUS_IMPORT`. The service exposes only the page and the current snapshot on loopback. A checksum detects accidental damage. Import only worlds you trust.
