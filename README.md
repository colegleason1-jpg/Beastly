# Beastly · Athanor

**[The Glass Reef](REEF.md)** lets you remove a single pane built by an ancestor and follow the consequences for 120 generations. Open **Glass reef** in [Asteria](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Asteria.html).

**[Asteria](ASTERIA.md)** lets you visit twelve Cronus worlds, start another galaxy and compare how inherited traits, family memories and public records travel across generations. [Download the offline observatory](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Asteria.html).

**[Cronus · Saturn Observatory](CRONUS.md)** follows a message across a total extinction. [Download the offline observatory](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Cronus.html) or [run the world continuously on a ThinkPad](THINKPAD.md).

**[Aeon](AEON.md)** starts with one instruction per creature. [Fold space and fork time](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Aeon.html) in a world where bodies can merge and pass on their combined scores.

**[The Wild](WILD.md)** puts four life forms into twelve shared pools. [Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Wild.html) and watch the cost of memory across generations.

**[Pneuma](PNEUMA.md)** gives a lantern moth two memories and a dream. Fork a life, change one ability and listen to both paths. [Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Pneuma.html).

**[Noesis · The rain mirror](NOESIS.md)** gives two learners the same rain and different keys. [Play offline](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis.html), move the pipes, then let them change their minds. The last frame of [the stereo film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Noesis.mp4) carries a forest you can continue in Binah.

**[House of Binah](BINAH.md)** grows a forest that learns the weather. Draw a melody. Compare two skies, burn a clearing or save the entire garden in a woven border. [Download the offline garden](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah.html) and use **Read** with [the film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Binah.mp4) to resume at dawn 96.

**[Anima · twin gardens](ANIMA.md)** gives eight lantern moths a melody. Choose a moth to see what it learns. Listen to two copies of the same brood, then feed the [film](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Anima.mp4) to Orpheus. Its final portrait carries a song.

**[Hermes · pocket Athanor](HERMES.md)** uses tiny CPU models to select from 37 local engines in one offline HTML file. Try “Raise lantern moths then make a moth portrait then write MIDI.”

Athanor turns a gesture into an instrument. A line can become a tree, its branches can write music, and the music can grow a new tree. The art carries enough information to play again.

**[Download the engine kit](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Beastly-Engines.zip)** · **[Offline Athanor](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Athanor.html)** · **[Offline Echo](https://github.com/colegleason1-jpg/Beastly/raw/refs/heads/athanor-gallery/gallery/Echo.html)**

In Echo, sing a melody or play the synthesized call. Choose **Grow tree** to plant it. Try **Read art** in Orpheus with the [songbird print](https://github.com/colegleason1-jpg/Beastly/blob/athanor-gallery/gallery/Echo.png) or the [duet film](https://github.com/colegleason1-jpg/Beastly/blob/athanor-gallery/gallery/Echo.mp4) to recover both generations of music.

- **[Engine library](web/engines/README.md)** for using individual pieces in your own applications
- **[Working example](examples/song-to-city.mjs)** for going from a synthesized melody to MIDI, SVG and executable JavaScript
- **[Athanor guide](ATHANOR.md)** for the instruments, editor and local inference
- **[Gallery](https://github.com/colegleason1-jpg/Beastly/tree/athanor-gallery/gallery)** for the films, prints and recordings
- **[Hosting notes](HOSTING.md)** for moving the lab to another machine

## Build on Node 22.13+ or 24

~~~sh
npm ci
npm test
npm run engines
npm run portable
~~~

Open `dist/Athanor.html` offline or copy a module from `dist/engines/`. The instruments and modules work without a model, network, or account. For the local AI editor, follow [the setup guide](ATHANOR.md).

## Where to work

Edit algorithms in [web/engines](web/engines), instrument templates and players in [instruments](instruments), and the editor in [web/app.js](web/app.js). Run `npm run portable` to regenerate the self-contained pages under `web/spells/` and the downloads under `dist/`. Commit the updated pages alongside the source. The local model adapter in [engine.mjs](engine.mjs) and Cloudflare adapter in [worker.mjs](worker.mjs) stay separate from the portable library.
