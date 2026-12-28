# What should survive a model change?

A human can often recognize a missing behavior much faster than they can describe an entire implementation. Record the behavior once. Let different drafts compete against the same example. Keep a record of what each draft actually did. This is the central experiment in Athanor.

## Evidence from the first runs

| Trial | Observation | Implication |
| --- | --- | --- |
| A short request for a click counter with Reset | The first Qwen document included a reset function and no increment path. It streamed to completion in 82 seconds on this instance. | A closed HTML document says very little about task completion. |
| Describe both transitions and the IDs of the controls | The browser observed 0 → 1 → 2 → 0 across seven actions and assertions. | A tiny generator can satisfy a narrow interface. |
| Include the test DSL in the model context as well | The model omitted the button IDs. A selector check failed even though handlers were present. | Keep the executable oracle separate. State any interface requirements in natural language. |
| Change “branches” to “leaves” in a fork | The garden check failed. Reloading the accepted parent restored the original. | Branches can expose regressions, including intentional wording changes. Choose stable assertions. |

These are individual observations on one CPU environment. Repeated, blinded comparisons across tasks would be needed to claim a better prompting strategy.

## Reading the workbook

The eight tabs contain three views of the product list, a master prompt, and four architecture and research sheets. The three views overlap. The IDs are 1 and 3–10. The useful design pattern is the move from a rough product to an explicit state, a transition, an invariant, and an observable test. Here are small experiments derived from those nine concepts. Only the solar experiment has a shipped implementation in this table. The others are editable prompts.

| Concept | Experiment | First check to ask for |
| --- | --- | --- |
| Hardware diagnostic twin | Circuit notebook | An unmeasured component cannot be marked verified. |
| Bioactive vivarium | Glass habitat | Replaying the same mist events yields the same curve. |
| Market shocks | Shock atlas | Holding the seed fixed reproduces a percentile. |
| Soil regeneration | Soil journal | An impossible pH reading leaves the series unchanged. |
| Solar and battery | Solar planner | With no sun, beginning charge plus unmet energy equals demand once storage empties. |
| Missed-call recovery | Follow-up queue | An opted-out contact stays excluded after reimport. |
| Founder video | Cut room | A cut preserves the transcript's source timestamps. |
| Plant diagnostics | Leaf atlas | Revising a hypothesis preserves the recorded symptoms. |
| Patent translation | Claim map | A missing parent stays explicitly unresolved. |

The raw workbook, its embedded prompt, third-party research claims, and private project references are outside this repository. The catalog is independently written.

## Two small models with different jobs

The attached Fruscupper.io-Frumblog revision 909e33e, in src/theta0/pinn.ts, specifies 5 inputs and 12 hidden units. Its parameterCount expression gives 5×12 + 12 + 12 + 1 = **85** for that network. The workbook describes additional 89- and 289-parameter configurations. That is separate evidence. The review and apply sequence in its model card informed this project's draft and accept stages. No THETA weights or source were imported.

Athanor uses a scratch **16 → 16 → 1** network with biases, **289** learned scalars. It scores query and entry pairs in the browser. Title, tags, subtitle and prompt each contribute four overlap features. A tanh layer and sigmoid head are trained by seeded online gradient descent on 11,685 synthetic pairs derived from 19 catalog entries. The trainer is plain JavaScript. The 0.36 suggestion cutoff is a heuristic. The values are uncalibrated. The retrieval tests are regression examples, not a held-out benchmark. The training set favors the English catalog vocabulary. A useful next comparison is against simple lexical ranking on unseen user queries, including irrelevant ones. Remove the net if it loses.

Qwen2.5-Coder-1.5B-Instruct Q4_K_M handles generation only. The smaller network has no authority to start inference, change state or accept work. For a future model trial, keep the same browser contracts and log time to first passing artifact, number of human edits, and memory per run. Treat a timeout or missing feature as a failed attempt.

## Open-source design references

These links pin the upstream documentation inspected for this experiment. Only the llama runtime and Node binding from this list are runtime dependencies. The dependency lock and the model download script identify the actual installed versions.

| Reference | Design decision |
| --- | --- |
| [llama.cpp](https://github.com/ggml-org/llama.cpp/tree/5f73971935fcf0c8a5fbd422d6423b9213c26948) and [node-llama-cpp](https://github.com/withcatai/node-llama-cpp/tree/1549d8babbd5d0b0c5effde72b9e9358640b6a09) | Keep local inference behind one streaming boundary. A candidate for the next experiment is schema-constrained generation of a small set of edits. |
| [OpenCode](https://github.com/sst/opencode/tree/71b3473cb3078abb020afa0f247e008ea9ad3034) | Expose planning and building as separate choices. Both work on supplied text here. |
| [Aider](https://github.com/Aider-AI/aider/tree/5dc9490bb35f9729ef2c95d00a19ccd30c26339c) | Preserve a baseline and review a diff. Use browser snapshots so experiments leave Git alone. |
| [Cline](https://github.com/cline/cline/tree/9989d14323e87ca176c90916100e9437751b9129) | Separate proposals from permission to act. Running a preview and accepting a version are independent actions. |
| [Pi](https://github.com/badlogic/pi-mono/tree/d5c6ac060b2949b62a0ff274da7e27fb10ed0cbb) | The permission boundary of a tool runner matters. Keep execution of host commands out of the first build. |
| [Agent Client Protocol](https://github.com/agentclientprotocol/agent-client-protocol/tree/507bb6e52d209f2e923ac27493478d4661b2fb1b) | Before adding a second agent, test an adapter for session events and cancellation. Keep review records independent of the provider. |
| [LangGraph](https://github.com/langchain-ai/langgraph/tree/b792412387b682fae4e5468f39e197d6bafccd52) | Durable execution is the next infrastructure question. Treat a closed tab as a failure case and test recovery before adding concurrency. |

## A next experiment worth building

Fork one accepted artifact into two versions. Generate a full replacement in one and a structured edit in the other. Hide model names until the same checks have run on both. Measure how much human time elapsed between the expression of intent and the first result the author chose to keep. A fast draft that consumes ten minutes of repair should lose to a slower generation that needs none.

## Decision after the counter trial

With the checks held in the browser, the same explicit counter brief produced another passing seven-step run, this time using exact text equality. The plus menu exposes that experiment directly. A failed check remains visible on the run until its source or test changes. Acceptance does not turn a failed result into a pass.

## Monsoon field trial

The live harness received a request for three glowing trees, one new tree when it rains, and a reset that restores the original three. The first text appeared after 6.84 seconds. The generator finished after 149.43 seconds on this instance. The draft initialized a count of three, drew no starting trees, and installed a listener for a reset button it had omitted. The five-step check caught the missing selector. The failure motivated two changes.

1. The harness now listens for uncaught errors and unhandled rejections in the preview. A visible count alone could have been misleading. Script errors during checks fail the run.
2. I authored a separate implementation against the same contract. It renders seeded ridges and branching crowns, reuses mature canopies, and computes reflections from the landscape. The check also helped catch a rendering fault in a temporarily zero-width frame. The resize handler waits for usable dimensions.

The fireflies are coupled oscillators. For phases θ, compute the means A = mean(cos θ) and B = mean(sin θ). Each fly advances according to its natural angular speed plus K(B cos θ − A sin θ). This gives the all-to-all sine interaction in linear time per frame. The visible percentage is 100 × hypot(A, B). Planting scatters the phases and temporarily weakens coupling. In a sampled Chromium run the reading rose from 7% to 77%, fell to 5% after rain, and returned to 79%. It is an illustrative dynamical system. Timing and exact samples depend on the display.

## The red circle

A mobile screenshot of a completed generation showed a red circle on a pale field. The run was unchecked. A screenshot does not establish the underlying source or the full intended behavior. Two experiments came from it.

Red Thread preserves the minimal opening. Its sun reveals a seeded landscape. The flight paths use the actual positions traced on the surface. Different hands create different routes. The gesture editor takes a second approach. Demonstrate motion directly on a preview, preserve the time coordinates of up to 140 points, and write a reversible Web Animations sequence to a fork. A browser test exports a red circle drawn on a phone-sized viewport and measures the movement again at a different width.

## A system that settles without erasing its history

Aurelia compares three deterministic, finite-band forcing signals. For harmonic k the amplitude is proportional to k raised to −α/2. Squaring yields a power spectrum proportional to k raised to −α. The white, pink and brown settings use α equal to 0, 1 and 2. They share the same phases and unit RMS before interpolation. Pink distributes roughly equal power across equal frequency ratios. The visual driver has 128 harmonics over 32 seconds. Audio uses a separate band with the chosen slope, plus pitched chimes.

A ring of 144 coupled springs advances at 120 simulation steps per second. A pluck changes both velocity and preferred displacement. Damping increases with excess motion. The display maps mean squared speed plus a weighted squared deviation from the preferred positions to a bounded percentage. It omits coupling energy. It is a visual index of motion. No conclusion about physiology, ideal noise or intelligence follows from the experiment.

The numerical tests measure the input spectra and compare the state immediately after a fixed impulse with the state ten simulated seconds later. All three settle below a fifth of their initial disturbance reading while retaining the changed preferred shape. The model exposes the contrast between an external disturbance and an internal change of state.

## One repair trial

A deliberately incomplete counter with a working reset and an inert increment button failed on its first increment. The repair action turned the browser result and seven ordered actions and expectations into an editable request. Local Qwen2.5 Coder 1.5B generated a new version with a click listener. It passed all seven steps. The parent still contained the inert button. This single result warrants further trials across varied failures. It cannot predict how often the model will succeed.

## Timing as a drawing material

Vesper uses a directed graph. A stroke supplies a start flower, end flower, interior points and elapsed time. The time rounds to a delay of one to twelve steps, each a third of a second. Catmull–Rom curves pass through the drawing. The renderer samples the curves by distance to avoid speed changes caused by uneven pointer sampling. The shape affects the route. The duration determines the rhythm.

Each flower emits one pulse per outgoing connection when it rings. Simultaneous arrivals at one flower produce a single ring. A thread with delay d can contain at most d pulses because only one can enter it per step. In a simulation of all 64 possible connections for 10,000 steps, the highest number in flight reached the sum of all delays and never exceeded it. There is no recursion through the graph within a step.

The player tracks individual pulses and arrival times. For MIDI export, the same behavior has a smaller representation. Twelve slots store the future arrivals as eight-bit masks. Repeating the entire queue means the future will repeat in the absence of more gestures. The exporter writes any opening material plus one period, or stops once the queue is empty or its time budget is exhausted. The tests compare the two independent implementations step by step.

### All Is

The lowest flower sends a note to three destinations, all three steps away. From there, two two-flower cycles and one three-flower cycle run independently. Their periods are 3 + 4, 5 + 6 and 4 + 5 + 4 steps. The least common multiple is 1,001. The three starting flowers therefore ring together on steps 3 and 1,004, counting the very first note as step zero. At 90 BPM the interval is 333⅔ seconds.

The MIDI track has one step of introduction and one 1,001-step period, including 700 note attacks. The stereo recording goes through the first reunion and lets the sound decay. It contains 703 attacks. Each flower is panned according to its horizontal position. The shorter Vesper film uses the same browser instrument and adds two strokes on a fixed frame clock.
## Physis · What survives a thousand generations?

The inherited part of the drawing is small. Sample 25 points at equal distances along the stroke, center the bounding box and scale both axes together. Round to signed integers from −500 to 500. Speed, size and placement fall away. The original gesture can never be recovered exactly from these points. The points themselves pass unchanged through every generation.

For each point, measure the signed sideways distance from a straight interpolation between the first and last points. For a nearly closed loop, take the direction to its farthest sample as a reference. Reuse those distances along the local axis of every branch, attenuating them in fine growth. Branch junctions are samples of the parent path. Both halves have 94 branches and 54 tips. The crown and roots share a branching rule. Their environments pull them in different directions.

The two gauges are dimensionless. A tip's score is a Gaussian of its horizontal distance from its target multiplied by its bounded vertical reach. Average the tip scores separately for the sun and spring. The next allocation is half the previous allocation plus 1.15 times water minus light, with the difference taken before multiplication. Clamp to [−1, 1]. Opposite signs shift initial crown and root lengths by at most 24%. Moving the targets too quickly made the last error a poor predictor of the next.

The opening stroke went through 1,000 generations twice with the same sun, spring and branching schedule. Holding allocation at zero gave a mean absolute light–water gap of 7.404 percentage points. With feedback it was 6.604 points, a 10.8% relative reduction. This is one deterministic comparison on the stroke used during tuning. Other drawings or environmental schedules may produce worse balance. No biological measurement is implied.

The stroke also determines the bend and travel time of each musical edge. A single note fans out into three cycles. On the first tree their lengths are 10, 9 and 13 steps. They share a 1,170-step period, 390 seconds at three steps per second. Individual chords can recur much sooner. The MIDI export includes a one-step introduction and one complete period. The stereo performance includes the return of the first three voices and a decay, for 768 attacks in all. The film follows the first three trees for eight seconds each at the original musical tempo. The live instrument advances every sixteen seconds unless paused.
## Amphion · Which part of a building is music?

Start with eight pitches and a one-way passage of one to twelve bays for each connection. Ringing a bell releases a pulse along every outgoing passage. Arrivals at the same bell in the same step merge. A queue of twelve eight-bit chords suffices to run a city of any allowed density. The renderer keeps a separate list of lights in flight. A note can travel indefinitely in a cycle without allocating an ever-growing performance history.

The initial layout with a perimeter loop and two shortcuts filled all eight voices after 198 steps. Its sustained chord made the paths hard to hear. The opening city now sends three pulses into two independent circuits. One takes 19 steps and the other takes 13. Their joint period is 247 steps after a short introduction. The camera walks a selected path at one quarter speed, cycling through exits in order. It never blocks the other pulses.

The window carries two records. Its inner panes show 48 steps. A short excerpt can leave a silent or unreachable bridge entirely invisible. For example, a city with a disconnected bell and another with a self-loop on that bell can sound identical from the same starting point. The outer rim preserves the entire graph.

Starting at twelve o'clock and proceeding clockwise, eight groups of 18 diamonds each hold one row of an eight-by-eight table. White marks the entrance, violet marks the other seven rows. The following sixteen diamonds represent eight two-digit base-four numbers. Indigo, turquoise, coral and yellow mean 0, 1, 2 and 3. Zero means no bridge. The last diamond checks the sum of the digits plus one for the starting row, modulo four. This can catch a single changed digit. It cannot detect every edit. For original SVGs the reader scans text for the colored diamonds. It never renders the incoming markup. Nereid adds a second reader for pixels.

The recovered musical program retains each directed delay and starting note. It discards drawing coordinates, original ordering of exits, playhead and edit history. Exit order can change the route chosen on a walk. Playback and MIDI are invariant to this reordering. The independent module and the browser share the same clock, border encoder and SVG drawing functions. No inference or external audio assets are needed.

## Nereid · What survives the loss of the original?

The first experiment used a screenshot of Amphion. A stained-glass window drawn before the pixel reader existed gave back ten bridges. Its colors already carried the information. The next question was how to preserve that information when part of the picture disappeared.

Each koi wears the eighteen colors of the sector opposite it. A lily can cover the top of the print and leave the corresponding bottom fish visible. In the moving pond the fish follow curved spines with a wave that increases toward the tail. To print, the spines return to a known geometry. The same function places the paint and tells the reader where to look.

The reader looks for connected gold contours. A diameter and an opposing tangent are enough to propose a center when part of a circle is missing. It tries a few nearby sizes and compares color samples against the six pigments. It checks the digits and parity of each sector, rejects disagreements between two valid rows and fills gaps from the opposing copy. A final pass checks the entire 144-stone sequence against a re-encoding of the score. The check is weak against coordinated edits. If the same information disappears in both places, the song may be lost. The film reader tries several moments because a moving highlight can briefly hide both records. It ignores the soundtrack.

In the gallery print, nine rim samples are recovered from the scales. In a separate browser test an opaque strip across the top covers at least twenty. The test compares MIDI bytes after reading the altered canvas. It also tries an ordinary screenshot of swimming fish and checks that a failed import leaves the current composition intact.

The opening D3 sends two pulses. A3 → D4 → D5 → B4 → A3 takes 5 + 4 + 7 + 5 = 21 ticks. B3 → F♯4 → A4 → B3 takes 2 + 6 + 3 = 11. Their first joint return takes 231 ticks, or 77 seconds. The WAV omits the opening strike and renders the repeating part. The voices travel three revolutions in stereo during one lap. Fifteen seconds of preceding music let the bells and echo ring across the join. The renderer checks the first second against the next lap before writing 48 kHz stereo PCM.

## Orpheus · What happens when the music grows the next tree?

A season is a word of 48 chords. Each chord is an eight-bit mask. The order of edges, the starting geometry and any events beyond those 16 seconds drop out once the word is made. A note moves a spring by its signed semitone distance from D4. That center pitch exerts zero horizontal force. Concurrent pitches sum, divided by the square root of their count. Rests let the spring relax. Every other tick fixes a point of the stroke. Two dozen points and the origin make a Physis mark. The relative weight of high and low notes shifts the growth budget toward crown or roots.

Each tree begins at Physis age zero. Its bends, light and water set the delays of its outgoing musical graph. Run the shared bell clock on that graph for 48 steps to get the next word. The visible season number never enters this calculation. The same heard word recreates the same tree and descendants under these rules. The renderer consults that tree as it reveals the branches. This is a deterministic musical simulation.

The editor compares full words for equality. A repeated word establishes a cycle because the transition has no other state. When two complete orbits share no word, they cannot meet even after the search ends. When either search exhausts its budget, the editor reports only what it observed. Season and step numbers below count from one.

| Seed | First season on cycle | First repeated season | Period |
| --- | ---: | ---: | ---: |
| Opening Nereid music | 77 | 98 | 21 |
| Add D5 at step 3 | 13 | 31 | 18 |
| Add D5 at step 6 | 77 | 98 | 21 |

The step 3 orbit and the original are disjoint. The step 6 change vanishes in the very next song. Those are observations about this seed. Other scores can meet out of phase or enter other cycles.

Each tree ring has two readings. The outside is Amphion's 144-diamond graph of the child's song. Inside are 48 spokes. The first four beads of each spoke, read outward, are the two-bit digits of one chord, least significant pair first. The fifth checks the sum of those digits and the zero-based spoke number modulo four. Orpheus grows the candidate parent again and compares its entire output rim before accepting it. A weak color check can miss coordinated changes. Keep original files when exact recovery matters. The reader samples static frames and never transcribes arbitrary audio.

The film runs two consecutive seasons. Its midpoint is a playable picture. The cycle map carries season 77 in its center. One trip around the outer portraits lasts 21 × 16 seconds. The recording renders the eight dry bells once, mixes each attack at a whole-sample offset, then runs the stereo field through the same echo and compressor as the live instrument. It includes 15 seconds of preceding music before the cut. The renderer compares a second of audio on both laps. The FLAC preserves the resulting PCM samples for looping. The M4A is a smaller listening copy.
