# A circuit, a lifetime, a lineage

A question for Athanor prompted by the history of artificial life. **What can a child inherit from a parent who has forgotten every weight?**

In [Anima](ANIMA.md) the child receives a way to learn, a place in an altered garden, and a fragment of what the parent sang. These are three distinct routes through time. The simulator keeps them separate so we can turn one off, listen, and measure what changes.

## What the historical systems actually did

The original *Creatures* reached Europe in late 1996. Its agents, called Norns, coordinated perception and action through individual modular recurrent networks. The authors describe local associative learning, modulation by an internal chemical system, and a genetic description capable of variation across generations. The useful engineering idea is that an experience can change the state that will interpret the next experience.

Sources include the [1997 agents paper](https://doi.org/10.1145/267658.267663) and the authors’ [1999 account of the digital ecosystem](https://doi.org/10.1162/106454699568683). For implementation details, the links below refer to a specific snapshot of the independent [openc2e project](https://github.com/openc2e/openc2e/tree/dfcd46f2d6748f6fedc8ba61c3269bdf02956786). It contains multiple generations of the architecture, outstanding questions, and incomplete behavior. It is useful evidence of how a reimplementation works. Conclusions about the original software require more care.

### 1. What exists before a decision

The community [brain reference](https://creatures.wiki/Brain) describes one early layout. The nine lobe sizes in that table sum to 952 cells. The concept lobe alone occupies 640. A version number matters here. Other releases and genomes have different architectures.

| Role in the early layout | Cells | A question for instrument design |
| --- | ---: | --- |
| Perception | 112 | What combination of signals can the agent distinguish? |
| Drive | 16 | What does it need right now? |
| Source, verb, noun | 40 + 16 + 40 | Where did a signal come from, which operation was suggested and what did it refer to? |
| General sense | 32 | What just happened to the agent? |
| Decision and attention | 16 + 40 | Which action and which object win? |
| Concept | 640 | Which combinations deserve a place in memory? |

This is a useful allocation of a small budget. Most of the cells in that example live where signals meet. Anima makes an even smaller bet. When a moth first sees a particular sky in a particular state of need, it allocates one row of six adjustable weights. Every such row can be inspected with ordinary JavaScript.

### 2. The body changes the value of a signal

The reimplementation separates [simulated internal processes](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/Biochemistry.cpp#L690-L935) into operations that generate, transform and read internal signals. This allows an observation to acquire a different significance as internal state changes.

Anima reduces that idea to energy and fatigue. Two moths can receive exactly the same nectar and learn opposite preferences. For example, a meal of 0.11 units gives a moth starting at energy 0.2 a net change of +0.0239, while the same meal at energy 0.9 gives −0.01845. The sign follows from the fixed cost of 0.074 and a benefit of `yield × (1 − 0.55 × energy)`. Neither moth sees a label telling it where to go.

### 3. A memory can fade, consolidate or lose its place

The older [dendrite update code](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/oldBrain.cpp#L765-L855) tracks susceptibility, shorter and longer term weights, and strength. This suggests several questions that a single scalar tends to hide. How receptive is a connection to an event? How quickly does its influence change? Is it still worth keeping the connection?

The later architecture describes [tracts connecting lobes](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/c2eBrain.cpp#L65-L165) and a [small instruction interpreter](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/c2eBrain.cpp#L605-L695) for local updates. These details belong to different versions. Combining their descriptions into a single historical brain would be misleading.

Anima uses explicit arithmetic and a sparse table. Retention depends on both age and use. If a row is evicted, its pending replay events leave with it. Otherwise the next sleep could mistakenly strengthen a newly allocated row occupying the old one's place.

### 4. Sleep can teach from different sources

The [community account of instincts](https://creatures.wiki/Instinct) and the later [instinct processing routine](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/CreatureAI.cpp#L207-L327) describe a way to stage associations specified by inherited instructions. In that implementation, comments flag uncertainty about timing and the [earlier dreaming path](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/openc2e/creatures/CreatureAI.cpp#L36-L55) is incomplete.

Anima's sleep is an original experiment in episodic replay. Everything available to it happened to that individual. Twin gardens holds rest, energy recovery and timing constant and changes only whether a sleeper revisits those events. A different future comparison could give a third twin an inherited lesson and test how long that lesson stays useful when the flowers change.

### 5. Offspring inherit a construction process

The [genome format](https://github.com/openc2e/openc2e/blob/dfcd46f2d6748f6fedc8ba61c3269bdf02956786/src/fileformats/genomeFile.h#L65-L89) carries flags for mutability, duplication, deletion and expression. A description that can generate a functioning agent gives selection a structure to vary. Replicating every transient value would also replicate yesterday's accidents.

Anima uses a much smaller one-parent scheme. A mutation can change which experiences last, how quickly reward changes a weight or how often replay occurs. Learned weights start empty. One event can leave a musical trace if a performed note enters the family phrase. Earlier visitors also determine how full each flower is when the next brood arrives. That last inheritance is easy to overlook because it exists entirely outside the agent.

## Following one connection

[FlyWire's 2024 adult female fly reconstruction](https://doi.org/10.1038/s41586-024-07558-y) reports 139,255 neurons and about 50 million chemical synapses. A wiring diagram records connectivity. Predicting an individual decision also requires assumptions about inputs, activity, timing and internal state. Anima uses no fly data. The inspiration here is the ability to follow an individual signal and check an interpretation against it.

In **Anima → Pause → 2 → One beat**, the bars show how likely each action was. Look at the pre-meal energy, the chosen flower and the signed weight change. The second probability in the sentence uses the new weights with the same original inputs. That number answers a narrower question than predicting the next decision. It asks how much this particular experience changed a preference.

## What surprised us

At the level of one decision, replay helps moths find the most productive flower. At the level of a population, returning often enough can exhaust it. The [paired measurements](ANIMA.md#measured-outcomes) isolate carrying a deficit into the next beat as a particularly consequential rule. In those trials the sign of replay's average effect on harvest flipped when we enabled depletion. The overhead of sharing a simultaneous visit changed the magnitude.

An open experiment is to let a moth leave a second, quieter signal when it departs. Would a note that predicts future scarcity help the next visitor find a different bloom? The control would leave the same number of notes at scrambled times. The outcome to measure would be the harvest of the whole garden and how evenly its voices remain represented.
