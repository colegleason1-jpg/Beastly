# Pneuma · The breath of a moth

[Offline instrument](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Pneuma.html) · [Engine](web/engines/pneuma.js) · [Artwork](web/engines/pneuma-art.js)

A moth sings to three flowers. The flowers answer. Sometimes the wind answers for them.

Turn on **Sound**. The left voice belongs to the moth, the right to a twin. Each low bell is an action and the higher bell is the resulting visit. **Next dream** pauses inside the rehearsal. Press **Step** to hear its consequence. **Turn the world** advances a beat and moves every destination. **Wind takes over** removes control entirely.

At any moment select one faculty to withhold from a copy. Changing the menu immediately creates a fork. **Fork now** repeats it at another point. **Live 3 lives** advances three generation boundaries. Both sides receive identical external weather on the same beat. Their consumption histories change the flowers separately. In full Athanor, **Grow forest** plants the last 48 beats in Binah. The portable page saves MIDI. A score captures music only. Reloading starts a new run.

## A feedback loop inside a feedback loop

Norbert Wiener’s *Cybernetics, or Control and Communication in the Animal and the Machine* (1948), particularly Chapter IV on feedback and oscillation, suggests a useful question. How does a regulator respond when the consequences of its actions return as information? Here a moth regulates its visits. A second loop regulates which memory it trusts. Fast correction helps after a rotation but can chase gusts. Slow correction resists noise but carries obsolete beliefs.

- **Curiosity.** Uncertainty and recent surprises raise the urge to probe. Repeated visits reduce it. If energy exceeds two, a sufficiently strong urge can spend 0.18 energy on a second pulse.
- **Identity.** During that pulse the weather is held still. Different landings indicate that the chosen action mattered. A failed probe prevents the waking map from absorbing an externally forced landing. The control display is the fraction of positive tests with one prior count on each side. This is a narrow distinction between action and environment.
- **Imagination.** Each candidate note branches into three possible landings. For each one, deplete that flower to a quarter, evaluate all next actions and discount the best by 0.84. Weight those futures by the learned probabilities. This approximation omits replenishment.
- **Metacognition.** Two three-by-three probability tables learn at rates 0.68 and 0.14. Before each update the moth scores both forecasts against the observed landing with squared error. An exponential average selects the better predictor for the next beat.
- **Dreaming.** After each nine-beat interval of life, a sleep beat replaces feeding. Three high-error memories among the last nine visits are replayed on a scratch copy. The best imagined key on that copy gets the next waking action. Rehearsal does not add fictitious observations to the waking record.
- **Culture.** At death the winning table is rounded to twelfths and normalized into a public map. The next moth blends it with 35% uniform uncertainty. Its personal episodes, test counts and prediction errors start empty. The no-inheritance twin stops transmission at the next death. This is one lineage passing a learned convention, with no language or society implied.

A life ends after 36 beats or on energy exhaustion. A changing sky combines six seeded rhythms held for 1, 2, 4, 8, 16 and 32 beats. This approximates pink noise over a limited range. Weather above 0.565 forces a landing. Independent of gusts, the destinations rotate every 41 beats. The nine-beat sleep rhythm, 36-beat lifespan and 41-beat world gradually fall out of phase.

## The cost of a faculty

Run `node scripts/measure-pneuma.mjs`. Each pair shares one initial beat and then lives another 108 beats in each of 96 skies, seeds 1–96. Positive differences favor the complete moth.

| Faculty withheld from twin | Mean extra nectar for complete moth | Complete moth ahead |
| --- | ---: | ---: |
| Curiosity and paired tests | −0.39 | 39/96 |
| Transmission at death | −0.60 | 26/96 |
| Sleep and rehearsal | −1.90 | 11/96 |

Nectar is gross intake. Sleep also restores energy, and curiosity consumes it. The comparison with a sleepless twin bundles a lost feeding opportunity with the effects of rehearsal. Measuring rehearsal alone would require a sleeping control with no replay. Every model and objective here is designed. Nothing in these measurements resolves subjective experience.

Build with `npm run portable`. Run `npm test` and `python test/pneuma.py` with Playwright and Chromium. The standalone engine kit supports direct use.

~~~js
import { hatch, beat } from './pneuma.mjs'
const life = hatch(417)
for (let i = 0; i < 10; i++) beat(life)
const twin = structuredClone(life)
console.log(beat(life), beat(twin, {dream:false}))
~~~
