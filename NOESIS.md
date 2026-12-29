# Noesis · The rain mirror

[Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis.html) · [Watch the stereo film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis.mp4) · [Continue the forest](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis-Dawn156.html)

What if the first useful thing a creature could learn about itself was the boundary of its influence?

Two small learners hear the same rain. Each records the key it pressed just before the rain fell. For eighteen beats only one learner can affect the outcome. How could the other one discover the difference?

## Three ways to listen

1. **Start on trial 417.** Choose Sound. A low bell is a key, a high bell is a landing. Linked plays on the left in mint. Echo plays on the right in rose. During the first eighteen beats their high notes agree. Then each gets its own pipes. The two melodies split. With the original choices, Linked sends 24 drops to the Vale. Echo sends 9.
2. **Select Move the pipes.** This changes the destinations just before the first gift. Linked keeps playing the Moon. Only 3 drops reach the Vale. Select **Keep learning**. Replay, or scrub to gift 2. Watch the green line fall. The learner releases its bet, explores, and finds the Star. With exactly the same wind and thirty chances, it sends 17 drops. Echo, which started with less confidence, sends 22.
3. **Select False certainty.** This loads a deliberately selected failure from the sweep, trial 24026. All keys are disconnected. Pure chance gives the Star 95.2% of Linked’s support. Under **Hold the weather still**, try Sun, Moon and Star. The rain lands in the same place each time. Turn **Keep learning** back on. The learner eventually withdraws the bet. Its acts remain powerless.

The ordinary print from **Save art** is a picture of the selected beat. **Save forest** exports a separate 144-byte continuation. Read that file in [Binah](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah.html). The film ends with a different kind of image, a Binah tapestry. Its colored border holds the linked forest at dawn 156. Use the original MP4 or [the closing print](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis-garden.png). Cropping or heavy recompression can break the border.

In full Athanor, start in **House of Binah**. Draw a forest, choose **Noesis**, then **See result**. Compare the three futures and choose which one to enter. Repeat to carry the garden through another 156 dawns. The soil, living trees, inherited weights, seed banks and weather history continue. The two experimental controllers start fresh each time. In [Hermes](HERMES.md), try “Guide the rainfall → Paint the rain mirror → Weave a tapestry → Write MIDI”.

## What learns

The [learner](web/engines/noesis.js) is a finite Bayesian model, small enough to inspect. It starts with half its probability on independent uniform rain. The other half is shared equally by six possible one-to-one wirings at three possible reliabilities, 0.55, 0.75 and 0.95. For a wiring of reliability q, a match contributes likelihood q. Each miss contributes (1 − q) / 2. The independent model always contributes 1 / 3.

- **Belief in control** is the total posterior mass on the eighteen wiring hypotheses. **Best route** is the largest total mass behind one key for your target. These are different quantities. They express confidence within this limited model. They can be wrong.
- If a key has at least 80% support the controller uses it. Otherwise it follows a schedule that balances the three keys in shuffled triplets. The initial eighteen probes are also balanced, with independent schedules for each learner. Echo watches Linked’s landings regardless of its own keys.
- During the thirty gifts the controllers use independent copies of the pipes and the same gusts. The default freezes both models after the probes. **Keep learning** updates each from its own most recent eighteen observations after each drop. A new decision can only affect a later drop. **Move the pipes** rotates all destinations once. Neither model is told about the change.
- Gusts follow a deterministic logistic map, x → 4x(1 − x). For a requested fraction f, a gust occurs below sin²(πf/2), based on the map’s invariant density. A gust redirects rain to a seeded uniform grove. Short runs vary. At 100% all keys always yield the same externally chosen destination on each beat. The counterfactual buttons replay all keys under exactly the same exogenous conditions. Only the human can inspect that table.
- The model sees key and landing pairs, never the wiring, gust state, alternative outcomes, forest future or other controller. Its assumptions omit temporal dependence, the triplet structure of the replay and changing pipes. Even when Echo is disconnected its replay need not look like independent uniform rain. The difference between the learners is a useful control for sensory history, with no guarantee of calibrated causal inference.

The person picks a grove. The controller attempts to deliver water. Neither learner optimizes tree survival, predicts ecological consequences, chooses its own purpose or reports subjective experience.

## What the garden inherits

The controllers seal their allocations after 48 dawns. The code advances the same forest another 60 dawns and checks that every tree alive at sealing has died. Only then does it fork three identical copies, giving each thirty measures distributed according to Linked, Echo or an equal split. Each measure adds 0.02 soil moisture to all five plots of a grove, capped at 1. The water budgets match before saturation. The independent rain process inside Binah continues unchanged.

Each column of canopy is the average Binah growth score per plot over the following 48 dawns. An empty plot contributes zero. Watering one grove can leave another thinner. Trial 417 with the pipes moved and learning enabled makes the tradeoff visible.

| Allocation | Drops to Vale | Vale canopy | All 15 plots |
| --- | ---: | ---: | ---: |
| Linked | 17 | 74.52% | 74.40% |
| Echo | 22 | 74.65% | 73.88% |
| Equal | 10 | 74.29% | 75.92% |

These are fictional dynamics. No real ecosystem or biological process is being modeled for prediction. The Binah archive records irrigation as one event per nonempty grove, using codes 17–106. Original codes 0–16 retain their meanings. Updated readers accept old seeds. Older readers cannot open irrigated forests. The experiment reserves three free events and 156 dawns within the 24-event and 24,000-dawn limits.

## How much disorder helps?

The [measurement script](scripts/measure-noesis.mjs) pairs seeds 24001–24240 with Binah seeds 71001–71240, always starting from the example song. Goals rotate evenly. The same seeds recur across all seven conditions. Counts include every run. Commits are decisions to back one key at the end of probing. The last two columns compare Linked with equal watering in percentage points, averaged over the same 48 dawns. This first sweep freezes both controllers and keeps the wiring fixed.

| Wind | Linked commits | Echo commits | Linked drops | Echo drops | Grove change | Forest change |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0% | 240 | 35 | 30.00 | 9.54 | +0.528 | −0.565 |
| 15% | 240 | 26 | 27.09 | 9.68 | +0.468 | −0.454 |
| 30% | 224 | 21 | 23.09 | 9.84 | +0.397 | −0.245 |
| 50% | 147 | 12 | 16.22 | 10.06 | +0.192 | −0.131 |
| 70% | 22 | 5 | 10.55 | 10.05 | −0.024 | −0.080 |
| 85% | 6 | 6 | 10.09 | 10.07 | −0.023 | −0.030 |
| 100% | 7 | 2 | 10.14 | 10.14 | +0.007 | −0.036 |

A second sweep holds the budget fixed and compares frozen and updating controllers. The last two columns compare Linked with its own frozen twin. Ties are omitted there.

| Wind | Wiring after probe 18 | Linked frozen | Linked updating | Echo updating | More drops | Fewer drops |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 0% | Same | 30.00 | 30.00 | 24.15 | 0 | 0 |
| 0% | Moved | 0.00 | 19.36 | 24.61 | 240 | 0 |
| 30% | Same | 23.09 | 23.03 | 18.03 | 16 | 60 |
| 30% | Moved | 3.43 | 15.87 | 18.14 | 240 | 0 |
| 50% | Same | 16.22 | 16.02 | 13.45 | 78 | 110 |
| 50% | Moved | 7.03 | 12.83 | 13.48 | 214 | 0 |
| 100% | Same or moved | 10.14 | 10.14 | 10.14 | 0 | 0 |

For the moved pipes at 30% wind, the first gift with a commitment to the new correct key came at 12.60 for Echo and 16.07 for Linked on average. The metric counts lucky guesses. A controller that never commits correctly gets a score of 31. This comparison changes both the contents and the strength of the initial belief. It cannot isolate the effect of confidence alone.

Disorder alone erased information here. A change in a learnable relationship created a use for forgetting. The result depends on a deliberately abrupt shift that invalidates every old route. A gradual change, correlated noise, a different prior or an agent that chooses its own experiments might reverse it.

## The next question

What would it take for the learner to *choose* to challenge a successful belief? Give every test a cost in drops, hide the time of the switch, and let the learner predict the value of finding out. Compare that with a fixed exploration schedule at the same cost. Then let another grove inherit a prediction and its uncertainty. Can a descendant tell when a memory is worth keeping?

These are experiments in learning, action and memory. There is no established amount of chaos, level of performance or test of control that demonstrates consciousness. [Butlin and colleagues](https://arxiv.org/abs/2308.08708) survey several competing accounts and indicators. A claim of experience would require a separate argument.

## Reproduce

~~~sh
npm run portable
npm test
node scripts/measure-noesis.mjs
npm run engines
SHOT_DIR=dist python test/noesis.py
python scripts/noesis.py
python test/noesis-film.py
~~~

The last three commands use Python Playwright and Chromium. Set CHROMIUM to override /usr/bin/chromium. Rendering the film also uses FFmpeg. The [engine kit](web/engines/README.md) shows how to use the standalone modules without a browser or a server.
