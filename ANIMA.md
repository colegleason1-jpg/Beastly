# Anima · Twin gardens

[Download Anima](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Anima.html) · [Stereo film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Anima.mp4) · [Portrait](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Anima.png) · [MIDI](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Anima.mid) · [Engine](web/engines/anima.js)

**Can eight good decisions make a poor harvest?**

Draw a line on the lagoon. It becomes a 48-step melody and the starting material for eight lantern moths. Look at one moth, then choose **One beat**. You can see the flower it chose, what the meal cost or gave it, and how much its preference changed. Listen to that voice alone. Bring the other seven back with **All**.

## A two-minute experiment

1. Start with the opening melody. Choose **Twin gardens**. The lab finishes the current brood in a copy of the pond and makes twins at the next birth. If you are already at a birth, it uses that brood. Both copies get the same traits, flowers, weather and random stream.
2. Try **Hear** on each score. Both groups rest. Only the second group uses that time to replay meals. Each colored cell is a pitch at one of the 96 decisions. Look at the totals for visits to the richest flower and nectar gathered. A high score in one can accompany a low score in the other.
3. Switch from **Shared blooms** to **Endless nectar**. Both gardens now have full flowers, with no crowd penalty or depletion. The scores and totals recompute. Neither experiment advances the original clock.
4. Close the comparison. Press **Shift nectar** to rotate the hidden food pattern while leaving the sky alone. The change takes effect on the next decision. Watch the weights adapt. **Next brood** stops right at birth. Learned weights return to zero.
5. Use **Keep** before starting a fresh drawing or leaving the instrument. There is no account or automatic cloud save. A **Replay** restores the whole pond. A **Portrait** carries the selected song and the musical graph of its answering tree. **MIDI** carries the selected music into a sequencer. **Read** accepts replays and musical artwork.

In full Athanor, try **Hermes → Lantern moths → Run locally → Continue Anima**. **Grow in Orpheus** plants the selected melody in an editable copy. With the individual offline files, open Orpheus and choose **Read art** with the PNG or the MP4. Keep the upright artwork and original colors for reliable recovery. A heavily compressed or cropped image may lose the rings.

## What the film does

The [renderer](scripts/anima-film.js) advances the default family to generation two. With headphones, follow the upper garden toward the left and the lower one toward the right. At first the voices agree. In this brood they eventually differ on 28 of 96 beats. The last picture encodes the final 48 beats of the group that replayed meals. Orpheus samples video frames and reads colored marks. The soundtrack is unnecessary for recovery.

## What learns

The [headless engine](web/engines/anima.js) is a small, sparse reinforcement learner written from scratch. It models a fictional world. The rules and numerical constants are design choices. All eight agents observe the same available food before anyone eats.

| Part | Mechanism |
| --- | --- |
| A cue | Sky changes every 8 beats. The most productive flower depends on the sky and a hidden offset that changes every two generations or after a manual shift. |
| A need | Energy below 0.46 selects the hungry context. Three skies and two need states give six possible contexts. |
| A connection | A previously unseen context creates three fast and three slow weights, one pair per action. The model borrows weaker evidence from its other energy state under the same sky. |
| A choice | Each logit combines a heritable preference, hunger times visible food, and the learned estimates. A temperature-scaled softmax mixes in 6% uniform exploration. The simulator keeps the best flower's identity out of the model inputs. |
| A consequence | Productivity is 1, 0.28 or 0.06. In the shared garden, food and concurrent visits scale the yield. All trips cost energy. Reward is eight times the change in energy, clipped to ±1. |
| An update | Fast weights move 3.2% toward slow weights. Slow weights move 2.5% toward the adjusted fast weights. The chosen fast weight then moves toward reward at the individual's learning rate. |
| An inspection | Recompute the probability of the chosen action with the updated weights but the same sky, pre-meal energy and food. This isolates the update from the next change in the world. The bars show pre-meal probabilities for a selected moth and remaining food for the whole chorus. |
| Sleep | Fatigue pauses one decision. Replay moves each associated slow weight 33% toward the remembered reward, in visit order, then clears the queue. The awake-only comparison skips the replay while retaining the rest and energy benefit. |
| A limit | A cell's retention value is log(1 + visits) times exponential decay with a 32-beat time constant. A full model evicts its weakest cell and those queued visits. No more than 36 learned weights per moth can exist in this world, plus nine inherited preferences and a few traits. |
| A birth | Every 96 decisions, seven parents win pairwise harvest tournaments. The first slot continues its own lineage. Offspring receive a copy of one parent's preferences, learning rate, temperature, capacity, sleep interval, color and phrase, with bounded mutations. Each starts with empty memory. |

**Music is a second channel of inheritance.** Four pairs enter two steps apart. In gaps in the second half, an earlier phrase can answer in reverse order with inverted pitch. An action and its reward alter the note that a moth sings. Successful feeders and one rotating lead voice contribute to a chord. One performed note can enter a child's phrase. A separate mutation can move a note by one scale step. In this version a child's changing phrase influences its music. Its inherited numerical traits influence its behavior. The original melody also shapes the founders' starting preferences. A song reintroduced as a new seed closes that loop.

The live clock runs at two decisions per second. Listening to a saved score or watching the film plays three beats per second, the shared Athanor interchange tempo. Fresh voices borrow unplayed steps from their starting phrases. A wholly silent export falls back to the inherited phrase.

## Measured outcomes

Run `node scripts/measure-anima.mjs`. The [comparison](scripts/measure-anima.mjs) uses seeds 2001–2048, the same opening melody, eight broods per seed and a forced shift halfway through each brood. Each row averages per-brood measurements. Rich visits count the highest underlying productivity, before depletion. Harvest sums yield across all visits, before energy costs. Weights count allocated values at the end of a brood.

| Conditions | Rich visits | Harvest | Learned weights |
| --- | ---: | ---: | ---: |
| Shared, no lifetime learning | 33.37% | 80.18 | 0 |
| Shared, awake only | 59.37% | 99.24 | 171.86 |
| Shared, sleep replay | 64.02% | 95.90 | 173.47 |
| Shared, replay without parent selection | 62.27% | 96.16 | 174.27 |
| Endless, awake only | 58.92% | 135.47 | 159.77 |
| Endless, sleep replay | 64.05% | 144.00 | 160.81 |

Replay improved rich visits in all 48 shared worlds while losing harvest to awake-only learning. With both scarcity mechanisms removed it improved harvest in 47 worlds. Concentrating on the most productive flower can carry a cost when everyone learns the same lesson. To separate the price of sharing a meal now from the price of an emptier flower later, I disabled each cost independently.

| Costs present | Harvest without replay | Harvest with replay | Change | Worlds where replay helped |
| --- | ---: | ---: | ---: | ---: |
| Neither | 135.47 | 144.00 | +8.53 | 47 / 48 |
| Immediate crowding only | 109.24 | 113.82 | +4.58 | 46 / 48 |
| Depletion over time only | 121.91 | 119.46 | −2.46 | 3 / 48 |
| Both | 99.24 | 95.90 | −3.34 | 0 / 48 |

**The garden has a memory too.** In this experiment the sign of the average effect follows depletion. A flower refills by 0.23 each beat while each visitor consumes 0.054. Five or more visitors in a beat leave a deficit until the lower bound of 0.25. The immediate crowd penalty only changes what a visitor gets now. Pass independent boolean options `crowding` and `depletion` to `hatch` to repeat the comparisons.

Selection improved rich visits in 40 of 48 worlds, and harvest in only 20. Stronger individual selection alone gives no guarantee of an improved group harvest. The constants, melody and measurement schedule matter. These are simulations. They do not measure animal cognition, real ecosystems or human creativity.

## Reuse and verification

Copy `anima.mjs` from the [engine kit](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Beastly-Engines.zip) for the headless experiment. [The engine guide](web/engines/README.md) has a runnable example. The renderer is a separate `anima-art.mjs`. The standalone instrument is about 51 KB of HTML, CSS and JavaScript, about 23 KB with gzip. It requires no API or graphics library.

The replay format `anima/1` stores the original notes, seed, options, tick count and ordered manual shifts. Exact reconstruction assumes the same engine version and numerical behavior. Only the last sixteen brood summaries remain in live memory. File imports are bounded at 48,000 decisions or 500 completed broods. Keep the exported file alongside this release if long-term reproducibility matters.

~~~sh
npm run portable
npm run engines
npm test
node scripts/measure-anima.mjs
python test/anima.py
# Optional film and frame recovery, with Python Playwright, Chromium and ffmpeg
python scripts/anima.py
ANIMA_FILM=1 python test/anima.py
~~~

See [the field notes](LIVING-SYSTEMS.md) for the research behind the experiment.
