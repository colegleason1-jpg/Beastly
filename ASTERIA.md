# Asteria · What survives a generation?

[Download the offline galaxy](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Asteria.html) and open it in a current browser. The first twelve [Cronus](CRONUS.md) planets are paused at tick 6,000. Every point you can select contains the full state of a world.

- **Compare all** lists the living population, deepest generation observed, returns after extinction and first decision changed by a record from a previous era. Select a planet number to go there.
- **[Glass reef](REEF.md)** starts a separate ecology from the inhabitants of the selected planet. Compare families that can fold, regain or lose their sails, and replay a history with one ancestral pane removed.
- **Heredity** runs separate experiments with different routes for transmitting information. Switch between all planets and one planet. Compare **Normal cost** and **Free planning**.
- **Visit in Cronus** opens an independent copy. Read the journal or resume it and export a branch. Returning leaves the galaxy intact.
- **Run galaxy** advances its twelve planets together. **New galaxy** creates twelve new skies from dust. Use the selector to go back. The map illustrates locations. Planets do not interact or exchange inhabitants.
- **Save** exports the selected galaxy as JSON. **Open** loads another copy. **Save planet** produces an individual Cronus record, compatible with the [ThinkPad station](THINKPAD.md). Save every galaxy you want before closing. Only the active galaxy advances while the page runs. The Linux service still runs one world independently.

There are 357,913,941 available galaxy addresses of twelve distinct seeds each. New addresses are allocated in sequence within the session. A repeat visit to an address starts from the same initial conditions. Available memory limits how many you can keep open.

## The first survey

At tick 6,000 the twelve worlds contained 924 living bodies. There had been 17 extinctions and 17 returns. Dust formed new bodies under the ordinary rules. No ancestor survived those gaps.

A record left by a dead author reversed a turn 143,584 times. In 123,411 cases the chosen direction matched the hidden current. On each planet, consider only the first reversal caused by a mark surviving a total extinction. Five of those twelve turns matched. These samples differ in size and context. The contrast raises a question about stale knowledge. It cannot establish that extinction makes knowledge harmful.

## How descent works

Cronus already has variation, inheritance and unequal reproductive success. Eating and moving have consequences for how many children a body can afford. There is no ranking of the inhabitants or reward for intelligence. Every body can learn in its own lifetime. Asteria separates two additional routes through which experience can reach later generations.

| Trial | What a child can use |
| --- | --- |
| Birth traits | The parent's cell structure and inherited traits with variation. The child gets a blank map and an initial learning rule. Link sensitivity starts from the parent's birth value with variation. |
| Family memory | Also copy 22% of each map, the current learning rule, and the learned link values with variation. |
| Public marks | Keep the birth traits and let travelers write and read records in their surroundings. |
| Both | Pass on family memory and use public marks. |

Each condition starts fresh from the planet's seed. All eight trials per planet share an independent stream of external current changes so population events cannot change the weather sequence. Foraging, births and competition can diverge. The historical survey uses the original Cronus clock, so these are companion experiments.

**The trait.** A number between zero and one weights the likely harvest on a second visit when deciding the first move. Every controller evaluates two steps. A higher number gives the second step more influence. In normal conditions each tick costs an additional 0.012 energy times this value. Free planning removes only that charge.

**The population.** Count every founder formed from dust through tick 256, including those with no children. A lifetime lasts at most 82 ticks. Following through tick 502 covers all possible great-grandchildren of those founders. When bodies join, one keeps its planning trait. The study follows that controller's family. Donated cells can have a separate history.

**The calculation.** Let the founder average give each founder equal weight. For each generation, recompute the founder average weighting each founder by its number of descendants in that generation. The difference is the selection term. Subtract the weighted average from the descendants' actual trait average to get the transmission term. Their sum is the total change in mean trait. A positive selection term means greater representation of founders with larger planning weights. Individual planets can show opposite signs.

## A surprising switch on Sky 417

In the trials with both kinds of memory, the third-generation selection term on Sky 417 moved from −0.031 with normal cost to +0.033 with free planning. In the pooled results, 321 of 1,658 founders left great-grandchildren at normal cost, and 325 of 1,645 did so with free planning.

| Inheritance | Selection at normal cost | Selection with free planning |
| --- | ---: | ---: |
| Birth traits | −0.073 | −0.056 |
| Family memory | −0.092 | −0.062 |
| Public marks | −0.080 | −0.057 |
| Both | −0.078 | −0.009 |

The table pools the third generation over twelve seeds, weighting individual founders and descendants by count. Different trials form different numbers of founders. Random drift, other inherited traits, spatial conditions and the weighting across planets can all affect these associations. This small comparison cannot establish an optimal strategy, intelligence or consciousness.

[Download all 288 measurements](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Asteria-Heredity.csv) for the 96 runs across three generations.

## Reproduce the atlas

With project dependencies installed, run from the repository root.

```sh
node scripts/survey-galaxy.mjs
node scripts/descent.mjs
node scripts/galaxy.mjs
npm run engines
npm test
python test/galaxy.py
```

The first two scripts generate the independent histories and experiments. The third embeds both with their engines and writes the CSV. New planets run the same experiment locally on demand. Browser checks use Python Playwright with Chromium. The reusable modules are `galaxy`, `galaxy-art` and `descent`.
