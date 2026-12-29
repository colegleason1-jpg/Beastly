# The Glass Reef

Can a structure built by a parent's generation make it possible for descendants to live without the tool that built it?

[Download Asteria](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Asteria.html), open it in a current browser and choose **Glass reef**. The first planet opens at generation 6. Tap the numbered circles to follow a single family. **Remove one pane** replays the history with one change. **Compare** shows the outcomes of four different laws.

## A family that lost a branch and lasted longer

On Sky 417, a founder from family 9765 made a pane. A folded descendant shared the scattered light in generation 2. The pane made the difference between one child and two. The second child's branch expressed an open sail in generation 6 after five generations of folded sails.

Remove the founder's pane immediately before the generation 2 harvest. The second child's line disappears. Other branches persist through generation 44. In the original history the last family member appeared at generation 26. Counting immediate births and measuring how long a family persists answer different questions.

This is a selected example. The viewer finds the first sail to return after at least three folded generations whose direct line includes an extra birth attributable to the latest open ancestor's pane. The generator has no instruction to produce such an event. A source with no qualifying family displays an ordinary census. The observation stops after 120 generations. The plus sign on a lifespan means that the family was still present at the end.

## Two kinds of inheritance

This digital experiment starts from a copy of the selected planet's living population. Each body supplies a founding family ID, location and a tint derived from its planning weight. The reef gives each founder an open sail. It runs under its own rules, and leaves the source galaxy and the ThinkPad service unchanged. No family starts on an empty planet.

In each of sixteen sectors, a wave supplies a fixed amount of light for that harvest. Each pane redirects a fraction of the direct beam into a pool of scattered light. The panes persist into the next seven generations. Each form competes with others using the same pool. Both crowding and mismatch with the changing color of the light reduce the harvest.

| Form | Food | Cost per offspring | What can change at birth |
| --- | --- | ---: | --- |
| Open | Direct light | 1.27 | A child can fold its sail. Open bodies leave a pane. |
| Folded | Scattered light | 0.72 | A child may reopen its sail or permanently lose the pattern. |
| Lost sail | Scattered light | 0.68 | The pattern cannot return in its descendants. |

The chance of folding is 6.5% at an open parent's birth event. Folded parents give each child a 6.5% chance of reopening and a 1.4% chance of permanent loss. The remaining children retain their parent's form. These are designed probabilities. An unsuccessful body cannot select a useful change. Each child's tint can vary and it may drift one sector. Adults produce at most three children, then disappear.

A **fold** and a **loss** have different consequences. The first is reversible in descendants. The second removes that capacity. The glass is another kind of inheritance altogether. It can be used by unrelated neighbors. The experiment illustrates niche construction and ecological inheritance.

## What happened in the first twelve worlds

These are four separate 120-generation runs per planet, seeded from the tick 6,000 survey. Each comparison shares external light and uses matching random draws for corresponding family branches. In the one-pane replay all occupants are identical through the start of the chosen harvest. Then removing the pane changes the available light for everyone at its site.

| Rule | Open at 120 | Folded at 120 | Lost sail at 120 | Returns across all generations |
| --- | ---: | ---: | ---: | ---: |
| Living reef | 246 | 120 | 776 | 2,123 |
| No glass | 773 | 81 | 2 | 23 |
| No reopening | 250 | 364 | 523 | 0 |
| Always open | 239 | 0 | 0 | 0 |

For the living reef, 239 births occurred that would have been absent if the folded parent's most recent open ancestor's pane were missing for that harvest. This count measures individual decisions under the current conditions. It cannot be subtracted from the total population to predict another history.

**Competition and change.** The share of each form changes from one generation to the next. The turnover measure is half the sum of the absolute changes in the three shares, averaged across transitions with living bodies at both ends. Direct competition counts other open sails sharing each builder's light at each harvest. Averaging planet results equally, turnover rose from 3.12% without glass to 4.52% with glass. Mean rivals fell from 3.95 to 1.55 per open sail. All twelve planets showed these directions. Fewer direct rivals can still leave a builder with less light when more of it is scattered. Turnover includes chance, inheritance and differential reproduction. It does not establish a faster rate of adaptive evolution.

Among the twelve selected one-pane replays, six families were observed later with the pane, two later without it and four had the same last observed generation. Some were still present at the cutoff.

[Download all 48 results as CSV](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Glass-Reef.csv). Blank witness fields indicate no qualifying case.

## Natural history behind the question

Real populations can lose costly traits, and existing variants can become common again under changed conditions. [Colosimo and colleagues (2005)](https://doi.org/10.1126/science.1107239) describe the repeated spread of an old low-armor variant in freshwater sticklebacks. Standing variation in a population is distinct from the dormant pattern in the reef. [Tishkoff and colleagues (2007)](https://doi.org/10.1038/ng1946) describe different genetic routes to adult milk digestion in African and European populations. Local adaptation gives no overall ranking of human populations.

## Reuse

The `reef` engine works in Node or a browser. The `reef-art` module draws its frames. Rebuild the galaxy as described in [Asteria](ASTERIA.md), then run `node scripts/reef.mjs` for the CSV, `python test/reef.py` for the offline UI check and `npm test` for the engine tests.

```js
import { source, grow, removePane } from './web/engines/reef.js'
const input = source(sky)
const original = grow(input)
const pair = removePane(input, original)
if (pair) console.log(pair.family, pair.lastWith, pair.lastWithout)
```
