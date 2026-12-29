# House of Binah

[Offline instrument](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah.html) · [The film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah.mp4) · [Two Skies in stereo](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Two-Skies.flac) · [The garden at dawn 96](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah-Dawn96.html)

A tree dies. How much of what it learned can still be heard in the garden?

[Anima](ANIMA.md) gives each child an empty memory and a fragment of music. Binah lets part of a learned prediction travel with a seed. A second inheritance stays in the ground, available to any family that arrives. One gesture changes the original melody, starting soil and fifteen forecasts. After that the forest can compose on its own.

## Playing

- Draw across the trees. The line is sampled at 24 equal distances. Height chooses pitch and horizontal position sets the early or late half of each pair of beats. The resulting 48-step melody seeds a new world.
- Tap a tree to pause the clock. **One dawn** shows its next choice. The brown line is the family’s original forecast. The green line is today's learned curve. Left to right is the current rain from dry to wet. The gold dot is the forecast for tomorrow. The first-person story is a template filled with the actual observations.
- Look below ground. Each glowing disk shows soil fertility. Gold beads are sleeping seeds. Vertical marks across the bottom trace canopy growth over the last 48 dawns.
- **Burn here** clears as many as seven plots centered on your choice. Watch for shoots after four dawns. A bare plot needs a seed, and sprouts depend on rain and soil. An extinct garden stays extinct. **Undo** goes back one intervention, import, drawing or season jump.
- **Two skies** advances two copies for up to 96 days. Try **One billionth**, **Shuffle rain** and **Fire**. Listen with headphones. A sounds to the left and B to the right. Closing the comparison leaves the original garden paused. **Follow sky B** enters the projected future. After adopting a shuffled sky, use **Two skies → Restore the rule** to resume ordered weather.
- **Keep → Live page** saves the instrument with your current world inside it. Open it offline, let the world change, and save another copy. The file can reproduce itself without a server. The app also exports a picture, a binary seed, and MIDI. Save before leaving the page.
- In full Athanor use **To Anima** to hatch a family of lantern moths from the forest’s music. In Anima use **Plant in Binah** for the reverse journey. Try the Hermes recipe “Raise lantern moths → Grow a learning forest → Weave a tapestry → Write MIDI”.

## Where the chaos comes from

The sky follows the logistic map `x[next] = 3.94 × x × (1 − x)`. At this parameter, nearby starting values can produce very different trajectories. A single step still has a precise answer. A tree only observes rain. It has no access to that equation or the future rain array. The simulator uses finite-precision arithmetic, so the sky cannot supply infinite randomness.

A tree has seven scalar weights. Its current rain observation falls between two adjacent knots. Interpolation gives its expected rain, which determines how far it opens its leaves. A mismatch costs energy in proportion to the squared prediction error. After the rain arrives, the two active weights move toward the outcome in proportion to their interpolation contributions and the tree’s learning rate. A warm, well-fed tree can make seeds. A hungry or old tree dies.

A seed receives 88% of the current curve and 12% of the family's original curve, plus a small bounded perturbation. Learning rate, lifespan, color and pitch can vary too. Each descendant can learn again before it seeds. That is the recursive part. The simulator's code, update rule and seven-weight capacity stay fixed. Success here means a more accurate forecast or a more persistent canopy in a fictional environment. Those goals can disagree.

At death a plot can receive nutrients. Soil diffuses between neighbors. A plot holds up to four seeds and each expires after 60 dawns. Some fall beneath the parent and others travel. Lightning arrives every 144 dawns beginning on dawn 110. The calendar and seed determine its location. All external draws use the seed, date, plot and event type, so losing one tree cannot shift the entire future random stream.

## What the two ears hear

The [recording](scripts/binah-film.js) begins at dawn 12 of the default garden. B starts with a change of one billionth in sky state. The first different chord falls 28 beats into the score, around **9.34 seconds** in the rendered audio. The rains first differ by more than ten percentage points after 35 dawns. In total, 55 of the 96 chords diverge. The sound can split before the weather reaches that threshold because a small change in energy can move a seed release to a different day.

The film uses a different performance. Fire at dawn 24 takes seven adults. By dawn 96 all fifteen plots have living trees, with ten founder families represented above ground. The colors in the closing frame carry that garden. Load the film with **Read** to continue it. MIDI contains the last 48 beats. A fully silent phrase falls back to the original melody for use as a new seed.

## Three experiments

Run `node scripts/measure-binah.mjs`. These are deterministic simulation comparisons with one starting melody and seeds 3001–3064. The numerical design and the simple weather rule strongly shape what can be learned. The experiments make no predictions about real wildfire, plant inheritance or consciousness.

### Can learning travel?

The same 121 evenly spaced rain inputs were given to every founder and to newborn descendants on days 241–336, before each newborn observed its first outcome. We calculated the root mean squared error against the sky rule for each individual and averaged within each world first. Mean error fell from **0.3413 to 0.0726**, with improvement in 64 of 64 worlds. This comparison includes both inherited training and selection among lineages. It alone cannot separate the two.

### Two paths of inheritance

Each run spans ten 48-day seasons, with manual clearings after dawns 48 and 336 in addition to lightning. Canopy is the sum of the trees' age- and energy-dependent size factors, up to 15. Recovery is the mean canopy during the first 24 dawns after the second clearing. Survival means at least one living tree or dormant seed remains at dawn 480. All rows count extinct gardens as zero canopy while empty.

| Conditions | Survived | Mean canopy | Recovery | Living families at end |
| --- | ---: | ---: | ---: | ---: |
| Learn, inherit and compost | 64/64 | 11.66 | 10.16 | 3.48 |
| Reset starting weights, keep learning and compost | 64/64 | 11.22 | 9.53 | 3.53 |
| Keep learned weights, remove compost | 64/64 | 8.59 | 7.77 | 2.59 |
| Learn with neither inherited weights nor compost | 15/64 | 3.09 | 2.02 | 0.23 |
| No learning or learned inheritance, compost on | 46/64 | 5.45 | 5.04 | 0.92 |
| Full model, shuffled rain | 11/64 | 1.81 | 0.63 | 0.22 |
| No learning or learned inheritance, shuffled rain | 16/64 | 1.77 | 0.77 | 0.27 |

Learning with inherited weights improved recovery over resetting the weights in 51 pairs. Withholding compost lowered recovery in 63. Ordered and shuffled skies use the same rain values in every complete 48-day block. Reordering the values removes the reliable local relationship between consecutive observations. Under that change the learner even lost the survival comparison against the fixed control. Memories can preserve a poor strategy too.

### Does the clearing help?

At dawn 336, duplicate the full garden and burn only the second copy's center. Both then receive 96 identical weather observations. Only 2 of 64 burned worlds had more average canopy during those 96 days. At the end, however, 57 had richer soil and 40 held more seeds. More families were standing in 14 burned worlds, fewer in 16, with 34 ties. A fuller seed bank and a flourishing canopy describe different moments in recovery.

## Send a forest to Noesis

In the full editor, **Noesis** pauses the forest and starts an experiment from a copy of it. After 156 dawns you can choose between three possible gardens and return to Binah. The [rain mirror](NOESIS.md) uses up to three intervention slots. This reader accepts original forests and the new grove watering events. Use the latest Binah page to open irrigated forests.

## Carrying a world

The [engine](web/engines/binah.js) encodes a version, settings, seed, original melody, elapsed time and up to 24 ordered interventions in 144 bytes. The [print renderer](web/engines/binah-art.js) maps these to 576 four-color tiles around the perimeter. Two running sums check for accidental damage. The image carries data only. Recovery replays the events, using the same engine revision and arithmetic. Nothing is read from image metadata.

Use the upright, uncropped square. The tests verify the original PNG, a 670-pixel JPEG at browser quality 0.91, and a frame sampled at 97.5% of the supplied MP4. Other compression or cropping can damage the tiles. The binary seed is the smallest reliable backup. Anima and Orpheus artwork instead start new forests from the melodies in their rings.

A chronicle has a limit of 24,000 dawns to bound import work. Starting a new forest from a song carries the music forward. It starts a new learning history. The pocket instrument is about 47 KB uncompressed and 21 KB with gzip.

## Reproduce

~~~sh
npm run portable
npm run engines
npm test
node scripts/measure-binah.mjs
# The following use Python Playwright and Chromium. Media rendering also uses ffmpeg.
python scripts/binah.py
python scripts/binah.py --duet
BINAH_FILM=1 python test/binah.py
~~~

The [engine guide](web/engines/README.md) includes an example you can use from Node without any browser or canvas.
