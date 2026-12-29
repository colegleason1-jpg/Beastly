# The Wild · Twelve pools

[Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Wild.html) · [Simulation](web/engines/wild.js) · [Drawing](web/engines/wild-art.js)

Choose **Step** to pause and advance one tide. Select a pool, burn it and watch its neighbors recolonize it. Undo restores the entire world just before the fire. New sky starts a fresh set of founders. Each bead is one individual. The center portrait favors the resident with the largest memory capacity, then the deepest generation.

This is a separate experiment from Pneuma. Its 76 founders compete in twelve pools connected in a ring. Lotus plants spend soil to produce nectar. Moths drink nectar and help plants gain energy through pollination. Spiders consume moths. A living lotus shields a solitary moth. Fungi recycle litter into soil. Death adds litter. Rain and a little litter arrive from outside. Each tide shuffles the actors. The order of visits matters.

Individuals spend energy to live and reproduce locally or next door. Birth requires 2.45 energy, spends 1.25 and gives the child 1. Pace affects intake, movement, upkeep and lifespan. Every child inherits a slightly changed pace. There are limits on births in crowded pools. No species is automatically replenished after extinction.

## What can evolve?

Every founding moth has zero memory slots. Each birth has a one-in-four chance of attempting to add or subtract one slot, bounded by zero and twelve. Personal experience starts empty. Each slot costs 0.002 energy every tide. A moth with memory compares the expected nectar at home with a proposed destination. Estimates fade toward an unknown pool over time. The decision rule, species, links and mutation operators are human choices. Moths can evolve storage capacity inside that design. They have no mechanism for inventing new faculties or species.

In sky 417, at tide 500, 31 of 34 moths had memory capacity. The largest capacity was four. At tide 1,000 the largest was two. Chance, ancestry and selection can all change this distribution. More time alone gives no guarantee of increasing complexity.

## Does memory do anything?

Run `node scripts/measure-wild.mjs`. After a sweep of eight skies the script reruns sky 417. Before each of 1,000 tides it makes a twin with the same clock, random state, occupants, energy and capacity but no recorded visits. Advance both just one tide and discard the twin. In 956 comparisons at least one shared surviving moth occupied a different pool. Interactions and subsequent random draws can diverge within a tide. This tests the effect of erasing records on the whole system. It does not isolate individual advantage, demonstrate open-ended evolution or test consciousness.

Use `npm run portable`, `npm test`, and `python test/wild.py` for the build, engine tests and offline Chromium checks. The sky seed and interventions determine the run. Reloading resets it.
