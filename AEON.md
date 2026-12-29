# Aeon · Deep time

[Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Aeon.html) · [Engine](web/engines/aeon.js) · [Illustration](web/engines/aeon-art.js)

What if an ancestor could leave behind a shorter distance?

Start on sky 417. Advance 3,000 ticks. In **First appearances**, select **Union reproduced** to rewind to tick 976. Tap **Fork now**, turn off **Fold space**, then advance again. The original branch continues under the previous laws. Return to the fork to try a different intervention. Rewinding replaces subsequent history. The sky seed and sequence of changes determine the replay. There is no permanent autosave.

## What the jewels do

Seventy-two sites lie along a single loop drawn in three turns. Two waves of different periods supply food. The 24 founders each have one voice with a single instruction, drawn from left, right, sense the gradient or wander. There is no preset progression to a particular body plan.

A voice accumulates a directional vote. Its score can grow, shrink or change at a birth. Additional operations invert the vote, add a trace of past movement and reward, request a fold, request fusion or multiply the vote by local abundance minus 0.8. Votes pass through a hyperbolic tangent and sum across a body. The sign selects a step. A fold to a richer site overrides this. The trace is personal and resets at birth.

A fold spends energy to link the starting site to a distant one for 32 ticks, with distance determined by the number of voices and fold instructions. Others can travel through it. Disabling folds clears active passages at the next tick. Two willing bodies that meet can merge after feeding. They pool energy and move as one on subsequent ticks. Joined offspring can inherit several scores. Disabling fusion prevents new mergers and leaves existing bodies intact. An optional law charges each voice for every other living voice of the same founder frequency at the start of the tick.

A body can contain up to six voices, each with up to ten instructions. Longer programs have an upkeep cost. The simulator shuffles action order, limits births in crowded worlds and removes exhausted or overage bodies. Mutation, fusion and feedback are mechanisms supplied by the designer. Which scores, families and combinations persist depends on the run. The family count tracks founding ancestry. Distinct scores count unique instruction strings. Neither measures intelligence.

## The first chronology

In sky 417 the first fold appeared at tick 6. A stranger used a fold at tick 7. A feedback instruction was inherited that same tick. The first union occurred at 139, the first union of different founding families at 355, and the first child born with multiple voices at 976. These are separate events and need not follow one ancestry. At 3,000 every living body in this run was solitary again.

The following are means over skies 417–424 after 3,000 ticks each. The last column counts worlds where at least one child inherited several voices. Changes in the rules can change the order of subsequent random draws.

| Laws | Bodies | Founder families | Scores | Mergers | Worlds with inherited unions |
| --- | ---: | ---: | ---: | ---: | ---: |
| Default | 53.13 | 1.00 | 12.25 | 45.75 | 4/8 |
| No folds | 51.13 | 1.50 | 14.50 | 39.38 | 2/8 |
| No fusion | 50.63 | 1.13 | 15.25 | 0 | 0/8 |
| No feedback | 53.00 | 1.13 | 15.38 | 54.13 | 4/8 |
| Interference | 28.88 | 3.13 | 9.25 | 52.38 | 7/8 |

A tick is one simulated round. Speed changes how many rounds run between drawings. Generational depth increments at birth and takes the deeper lineage at fusion. Nothing maps these units to Earth years. More sophisticated cognition would require additional expressive capacity and evidence of generalization across new circumstances.

Run `npm run portable`, `npm test`, `python test/aeon.py` and `node scripts/measure-aeon.mjs`. The browser test uses Playwright and Chromium. Import the engine alone from the standalone kit to run longer experiments.

~~~js
import {create, tick, census} from './aeon.mjs'
const sky = create(417)
for (let i = 0; i < 100000; i++) tick(sky)
console.log(census(sky), sky.births, sky.mergers)
~~~

At 100,000 ticks in sky 417 with default laws there had been 95,731 births and 1,855 mergers. The deepest living lineage had reached generation 2,898. The 51 remaining bodies were solitary and carried eleven distinct scores from one founder family.
