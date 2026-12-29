# Athanor

A local harness for turning a brief into one inspectable, testable file. An athanor was a furnace designed to keep a steady heat. Here, the part held steady across attempts is the behavior you want.

**First run** — Choose **Solar planner**, press the gold arrow, open **Checks** and run them. The empty-sun case has a known answer. A constant 0.6 kW load for 24 hours needs 14.4 kWh. The 8 kWh battery starts half full, so the unmet load must be 10.4 kWh. Change the initial charge in a fork and see which assumptions break.

## Run locally

Use Node 24 (tested on Linux x64), npm and curl. Start from the directory containing package.json.

```sh
npm ci
npm run model
npm start
```

The default address is `http://127.0.0.1:3000`. The UI can open while the weights are being verified. The green dot indicates that the model loaded. PORT changes the port. Keep the server on loopback for personal use. There is no account system, TLS termination or multi-user isolation.

The model step downloads 1,117,320,768 bytes from [Qwen's pinned GGUF release](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/tree/f86cb2c1fa58255f8052cc32aeede1b7482d4361), marked Apache-2.0 by the publisher. The installer verifies SHA-256 before promotion into .models. Startup verifies again. Skip that step for examples, search, manual editing, checks and export without Qwen. Fonts, artwork and scripts are served locally after installation.

## Workflows

- **New idea** — Describe an interaction and a visible result. Build asks Qwen for HTML with inline CSS and JavaScript. Plan asks for a short engineering brief. Use Ctrl/⌘ + Enter or the arrow. CPU generation can take minutes. Stop retains partial text.
- **Test first** — Open **+ → Behavior checks → Counter example**, then apply it in an empty composer. This loads a brief and a matching contract. The checks stay in your browser unless you choose a repair brief and submit it. Name the elements and expected behavior explicitly in the brief.
- **Edit by hand** — Choose **Manual editor** in the model menu. The plus menu accepts one text file up to 20 KB. A standalone HTML file works best. In AI mode its contents are sent to the server as context. Avoid private data or credentials.
- **Grimoire** — Save a prompt, search for an example or browse the nine idea briefs and eight other experiments. Only an exact, unchanged starter in Automatic / Build mode takes the instant path. Editing it uses Qwen. The engine menu can force inference.
- **Review** — Source is editable while a draft. Preview and Checks each require a deliberate launch. Checks run against a fresh document. Edits invalidate the last result. A pass is evidence for those steps alone. Acceptance is a human decision, even if checks failed.
- **Fork** — Copy into the editor or ask the model for a revision. Each fork snapshots its parent's source and inherits the checks. Changes compares against that snapshot. Fork a plan to build from the brief. The fork operation sends only the parent content and current request to the model unless you also attach a file.
- **Keep it** — Accept freezes source and checks locally. Download exports HTML or Markdown. History, saved prompts and last results live in this browser's local storage for this origin. Use one tab at a time. Clearing site data removes them. Export important work. Downloaded files run outside the preview sandbox.

## Behavior checks

One action per line. Choose a single element with a CSS selector. The first match receives the action. The separator is a literal vertical bar. The small runner waits 80 ms per step and is intended for synchronous tools.

```text
input #name | Ada
click #submit
expect output | Ada
equals #total | 1
```

Input writes a value and dispatches input and change events. Expect checks a substring. Equals compares trimmed text. Both are case sensitive. The latter catches a counter that displays 10 when asked for 1.

## Boundaries

One inference at a time, two CPU threads, a 6,144-token context and a 4,300-token input cap. Generation stops at 1,550 tokens for HTML or 500 for plans. Responses stream from /generate as newline-delimited JSON. The server has no shell, project-editing or deployment tools available to the model. A page refresh can interrupt generation.

The preview uses an iframe with only allow-scripts and a restrictive content policy. Generated code can still hang a tab, attempt navigation, or interfere with checks inside its own frame. This is a convenience for reviewing your own experiments. Never treat it as trusted isolation or attestation for hostile code. Inspect a draft before launch. External resources and browser persistence inside the preview are intentionally limited.

## Validate

```sh
npm test
npm run train
# While npm start is running, in a second shell with Python Playwright and Chromium
python test/browser.py
python test/model.py
```

The last script requires loaded weights. It evaluates a real response and may fail on different platforms or runtime versions. Set CHROMIUM to the browser executable and TEST_URL to the origin when using non-default paths. The browser tests open isolated headless profiles. See [the research notes](FIELDNOTES.md) for the experiments and next steps.

## Illustration

The sky is procedurally drawn from a fixed seed. The mountain height fields, strata, trees and dust are rendered by `python scripts/valley.py` from the project root using NumPy, SciPy and Pillow. The WebP is included, so this step is optional. The instrument and the three miniature illustrations are generated from SVG paths in web/engines/sky.js and web/engines/plates.js.

## The night garden

Choose **Play Monsoon** to open a fresh preview from the Forge. Tap the landscape to plant a tree at that horizontal position, or use Call rain. Up to 27 trees can grow before a reset. Sound is opt-in. Each storm interrupts the rhythm of 120 simulated fireflies. With reduced motion enabled, the garden stays still and planting is immediate.

**Run details** tracks elapsed time since submission, first model text, the draft, first preview launch, first passing suite and acceptance when those happen. An edit session is a group of changes to the source editor separated by less than five seconds. The journal also counts preview launches, check runs and failures. Every fork has its own journal. Time away from the tab counts as elapsed time. None of these numbers measures the quality of an idea or the time you spent thinking before submission. No telemetry leaves the browser.

**Portable edition** — Run `npm run portable` to build dist/Athanor.html, dist/Monsoon.html, dist/Aurelia.html, dist/Red-Thread.html, dist/Vesper.html, dist/All-Is.html, dist/Physis.html, dist/Physis-Vesper.html, dist/Amphion.html, dist/Physis-Amphion.html, dist/Nereid.html, dist/Nereid-Amphion.html, dist/Physis-Nereid.html and the Orpheus editions below, plus MIDI scores, executable scores and vector illustrations. The first file includes the editor, examples, retrieval model, checks and history. For Qwen generation, use the server edition. Storage for a local file varies by browser. Download versions you want to keep. If opening a local file is disabled, serve the dist folder with a local static server. The offline edition's settings and runs are independent of the hosted app.

Run `python test/monsoon.py` against the running app. Run `python test/portable.py` after the portable build. The latter uses a temporary static server. Both tests deliberately introduce a JavaScript exception into a test fork to verify that an otherwise passing page surfaces the error.

For an authenticated cloud preview, bind HOST to 0.0.0.0, set PORT to the configured port, and set CODEX_PREVIEW_HOST to the exact hostname from the current cloud HTTP portal. Start with npm start again after a runtime restart when automatic startup is unavailable. Keep the hostname outside the checkout.

## Working with gestures

- **Red Thread** starts as a red sun on paper. Tap the circle, then draw across the landscape to give the birds a route. Up to four routes remain on screen. Touch the sun again to clear them. Reset returns to blank paper.
- **Aurelia** is a ring of coupled springs. Turn sound on with the waveform button. Tap, drag or use Disturb. Switch between white, pink and brown driving signals. The pause control stops motion. The sound control is independent.
- **Draw motion** works on a running Preview. Drag from an element to teach it a path. Redraw to replace the trial, cancel to discard it, or use **Save & play fork**. This replays the page from the beginning in a new draft. Download the fork to keep the motion in its HTML. By default, the path follows the viewport and plays back and forth. Use **Set trigger** after drawing, then tap the element that should start the trip. Tap it again to try it. A triggered animation makes one round trip each time. You can keep adding movements in later forks. Reduced-motion preferences pause this animation. Canvas drawings move as a single element. An element selected by its position in the document tree can change if a page rebuilds its structure on each load.
- **Expand** makes more room for a running preview without restarting it.
- After a failed check, **Fork → Repair failed check with Qwen** turns the result and expected steps into a visible, editable brief. Review it and press Forge to send it along with the original source. The model can still make mistakes. Re-run the inherited checks. The local input cap applies to repairs too.
- **History → Move workspace** exports a readable JSON file of saved prompts and runs, including code, checks, fork relationships and journals. Import adds copies. Repeating an import adds duplicates. Existing work stays in place. Imported checks start unchecked and interrupted generations remain partial. Unsubmitted composer text and the current state of a running preview are transient.

See [hosting and costs](HOSTING.md) for the optional Cloudflare edition. For expanded browser coverage, run the following after a portable build with the local server running.

```sh
python test/aurelia.py
python test/thread.py
python test/motion.py
python test/vesper.py
python test/physis.py
python test/amphion.py
python test/nereid.py
python test/orpheus.py
python test/move.py
python test/portable.py
python test/repair.py
```

The last command uses a live local model. The other scripts use local pages and isolated browser profiles.

## Vesper

Choose **Vesper** in the Forge and press **Expand**. Turn on the waveform button for sound. Each of the eight flowers has a pitch. Tap one to send a pulse along every outgoing thread. Draw from one flower to another to create a connection. Drawing it slowly gives the note a longer journey. A finger lift commits the connection and starts the new score from its source flower. Arrows mark the direction. Drawing the same connection again changes its timing and shape.

Try pressing **Clear**. Make a triangle with three strokes in the same direction around the triangle. Once the loop plays, draw a line from one of its corners to a fourth flower. Listen for the new voice. Use **Cut** to break the loop, **Undo** to reverse an edit, or **Restore** to return to the file's opening score. To connect flowers by keyboard, focus the source and destination in turn and press Shift + Enter on each. Enter by itself rings a flower.

**Keep** opens the export menu inside Athanor. **Save & play fork** stores your drawing, its delays and its starting flower in a new HTML run. The separate standalone Vesper file downloads this HTML directly. Save before switching tabs or closing the preview. Unfinished gestures, temporary extra notes, playback position and sound settings are transient. This instrument works without any model. The full source exceeds the current model input budgets.

**Download MIDI** is available in the Athanor export menu. It writes notes at 90 BPM with a celesta program and loop markers when the pattern repeats. It captures the score from its starting flower. Live taps, effects, panning and the sound of the custom chimes stay outside the MIDI file. A long pattern exports up to 4,096 steps, about 22 minutes and 45 seconds. The live instrument can continue for longer.

Open **? → Play All Is** for a second composition. The standalone All-Is.html opens on this score. After a portable build, the optional scripts below recreate the studio recordings. They use Python Playwright, Chromium and ffmpeg and write to dist by default.

```sh
python scripts/vesper.py
python scripts/all-is.py
```
## Physis

Choose **Physis → Expand** and draw anywhere across the landscape. The seal at the horizon shows the shape passed to all descendants. A quick tap leaves the tree intact. From another running preview, choose **Draw motion**, drag from an element and press **Grow** to plant that path in a new draft.

The waveform button plays three looping voices. **Pause** holds the generation so you can listen to a whole cycle. **Play** advances once every 16 seconds while the page is visible. A background tab, drawing or open guide suspends the timer. Reduced motion starts paused. **Next** grows once. **First** returns to the beginning of this stroke. Tap the generation label or **?** to read its three loop lengths and **Grow 1,000 generations**. Close the guide to cancel a jump. **Undo** restores the state before a jump, step or new drawing, up to 32 changes.

Choose **Keep** before leaving. In Athanor, **Save & play fork** stores a generation in History. **Open in Vesper** keeps the tree as the parent of a playable score. The SVG prints a still illustration. MIDI carries notes and timing into a music editor. In standalone Physis, **Keep → Living HTML** downloads a self-contained copy. It carries the normalized stroke, generation and growth balance. Audio starts muted and the undo stack starts empty. The print always uses a landscape view, so the exact framing and spacing of the flowers can differ on a phone. All growth and sound run in the browser without model calls.

To edit Physis, change the template in `instruments/physis.html` or the generator in `web/engines/physis.js`. Run `node scripts/physis.mjs` to refresh the starter. The portable build also does this and embeds the Vesper sequencer and synth. These optional commands reproduce the comparison print, short film and full stereo score from the project root. Use Python Playwright with Chromium and install ffmpeg for sound and video.

```sh
npm run portable
python scripts/lineage.py
python scripts/physis.py
python scripts/all-is.py --physis
```
## Amphion

Start **Amphion** from the Forge or choose **Keep → Build city** in a Physis or Vesper preview. The latter saves the current tree or composition as the parent of your city. **Keep → Open in Vesper** brings the music back to the flowers. Each translation creates a fork in History. For a good first walk, press Expand, turn on the waveform and choose Walk.

- **City** · Each tower has a pitch. Tap to ring it, or drag from one to another to connect them. The duration of a new stroke sets the number of bays. An existing connection is selected when retraced. Choose a bridge on the map or in the menu. Plus and minus change its delay by one step. The bin removes it. Undo keeps the last 32 edits. Edits restart the bells.
- **Walk** · Follow a note through a perspective arcade. One bay takes one step. Time runs at a quarter of the usual three steps per second. The camera chooses a different exit on successive visits to a fork. All outgoing notes still play. A dead end stops the walk. Tap to pause, then tap the passage to advance manually. Press Play to resume. Reduced motion starts paused.
- **Rose** · Turn on sound and tap one of the small outer petals to isolate a step. Alternatively focus the rose and use the left and right arrow keys. Each pair of opposite circles shows eight steps. One row of the outer border stores the outgoing paths of one tower. **Read art** restores timing, connections and the starting bell from an original Amphion SVG or a clear picture of either print. See Nereid for the limits of the reader. Full HTML retains additional Vesper curves.
- **Code** · Change the number of bays and watch the routes in the program change. Choose Keep for the JavaScript module, SVG, MIDI or a living HTML copy. In Athanor, save the city fork before using Download. In the standalone instrument, Keep opens the file menu directly.

To draw the window outside Athanor, run this in the folder containing the exported module with Node 24.2 or newer. Change the last number of a bridge in the module to any integer from 1 to 12, run it again and open the result in **Rose → Read art**.

```sh
node Amphion.mjs > Rose.svg
```

In another module you can use the same city as an event source.

```js
import { play, notes } from './Amphion.mjs'
const city = play()
for (let step = 0; step < 48; step++) {
  const chord = city.step()
  console.log(step, notes.filter((_, index) => chord & (1 << index)))
}
```

Edit `instruments/amphion.html`, `web/engines/amphion-art.js`, `instruments/amphion-player.js` and `web/engines/amphion.js` to change the instrument. Rebuild with `node scripts/amphion.mjs`. The portable build also includes an edition grown from the very first Physis tree. To recreate the original print and film, use Python Playwright, Chromium and ffmpeg.

```sh
npm run portable
python scripts/correspondence.py
python scripts/amphion.py
```

## Nereid

Start **Nereid** in the Forge or open `dist/Nereid.html` directly. The instrument works offline. Sound starts muted. Reduced motion starts paused.

1. Turn on **Sound**. Tap a koi to play one bell. Hold your finger down to still the pond and draw through two or more fish. On release they repeat the phrase. The first crossing of each fish counts. Slower crossings give longer delays. The final connection returns to the first fish at the average pace of the gesture.
2. Open **Scales**. Tap a fish or select a source and a destination with the two menus. The circles highlight the selected pair on the rim and on its fish. Use the slider to set the delay in thirds of a second. Zero removes that connection. Choose another destination to add a second voice. The help menu can make the selected source the starting bell, or restore the opening composition. Undo holds 48 edits.
3. Choose **Swim** to return to the pond. **Keep** offers a print, MIDI and a playable version. In Athanor, save a fork to download its HTML. In the standalone instrument, download it directly. In a live preview of Physis, Vesper or Amphion, **Keep → Open in Nereid** saves the source and starts a new pond. A pond can become a Vesper garden or an Amphion city.
4. Open **Read art** in Nereid or **Rose → Read art** in Amphion. Try `Under-the-Lilies.png` or the film itself. If the reader recognizes the print, it replaces the current score. Undo takes you back.

The reader runs locally. It accepts an original Amphion SVG up to 1 MB, a PNG or JPEG up to 16 MB, or a browser-decodable MP4, MOV or WebM up to 64 MB. Keep the circle upright and in frame. Use a clear view of the print on the Scales or Rose screen. The free-swimming fish move outside their reading positions. Video sampling tries up to eleven stills, starting at the midpoint. For a missed clip, save a still with a clear rim and try that. Tilted photos, altered colors and severe compression can prevent recovery. The picture remembers the starting bell, connections and timing. Save the HTML fork to preserve drawn curves as well.

Change the geometry in `web/engines/nereid-art.js`, the reader in `web/engines/tide.js`, and the instrument in `instruments/nereid.html` and `instruments/nereid-player.js`. Rebuild both instruments with `npm run portable`. Reproduce the gallery pieces and test the film with Python Playwright, Chromium, ffmpeg and the running app.

```sh
npm run portable
python scripts/nereid.py
python scripts/tide-loop.py
NEREID_FILM=dist/Nereid.mp4 python test/nereid.py
```

## Orpheus

Open **Orpheus** in the Forge or open `dist/Orpheus.html` in a browser. Turn on **Sound** for a performance from the first note. Each tree takes 16 seconds. The next tree grows from its parent's music. The sky shows a mature tree when you first arrive. A preference for reduced motion pauses automatic growth.

- **Play** and **Pause** control the succession of trees. **Next** plants the next season immediately. **Undo** holds the last 32 seasons and edits in memory. The help menu restores the opening song.
- Draw a stroke through the sky to start your own lineage. Physis turns the stroke into music. Orpheus uses its first 48 steps as the seed. Tap near a blossom to strike a bell.
- **Notes** compares the current song to an editable copy. The four pages each show 12 steps. Tap squares to toggle notes or use the keyboard. **Listen** plays the current page. Changes stay in the editor until you plant or jump. The two D5 shortcuts each start from the unedited song.
- **Map** shows the first cycle the selected song reaches. Read clockwise from the top. Choose a tree around the rim, then plant it to start there. Long cycles show up to 32 evenly spaced portraits. **Jump to cycle** plants the first repeating season. If the search reaches 512 seasons without a repeat, you can still plant the edited song.
- **Keep** in the portable instrument offers a living HTML copy, the two individual 16-second MIDI scores, a tree ring and a map. In Athanor it offers an editable fork, the files and translations. The parent is preserved in History when you translate.
- **Read art** accepts the same local files as Nereid. An intact Orpheus print starts a fresh lineage with the original 48 steps. The center of a cycle map starts with the first tree on that cycle. If only the outer ring survives, that song grows the child instead. The print carries the music. Keep the HTML to retain the season number.

To try the entire circuit, draw a tree in **Physis**, choose **Keep → Grow in Orpheus**, then **Keep → Tree ring PNG**. In **Nereid** use **Read art** with the PNG and choose **Keep → Grow in Orpheus**. Compare this song with the first tree's Next MIDI file. You can take the same route through an Amphion rose or start from the threads of Vesper.

The portable build includes `Physis-Orpheus.html`, `Orpheus-Nereid.html` and `Orpheus-Amphion.html`. The first starts with the founding tree's music. The others play the first Orpheus tree's offspring. To regenerate the short film, the cycle map and Saturn's Return, run these commands. The optional browser test needs the server on port 3000. The capture scripts use Python Playwright with Chromium and ffmpeg.

```sh
npm run portable
python scripts/orpheus.py
python scripts/atlas.py
python scripts/saturn.py
ORPHEUS_FILM=dist/Orpheus.mp4 python test/orpheus.py
```

## Echo · sing to the orchard

Choose **Play Orpheus → Hum**, open `/spells/orpheus.html#echo` locally, or open the self-contained `dist/Echo.html`. **Hear** plays a synthesized nine-note example. Tap pitches to change them, remove a note or undo. **New song** makes a recording or imported clip replace the current melody. **Sing back** compares your next take to the current melody while preserving it. **Tree song** follows the highest voice in the current tree. Grow tree plants the result in Orpheus. Athanor creates a separate run so the previous draft remains available.

Hum one clear note at a time. Leave brief gaps between repeated pitches. Echo listens for up to 16 seconds. It fits your melody into eight bells at three steps per second. For a clip, pick a short WAV or another format your browser can decode, up to 8 MB. It takes the first channel. Microphone access needs a secure browser context and explicit permission. If the browser blocks it, use Audio file. Switching away or closing the studio cancels recording.

The raw audio stays in browser memory. **Keep** offers a synthesized WAV, MIDI and a PNG. The picture carries the notes of the call and the score of the answering tree. Read it in Orpheus with **Read art**. Anyone who receives the picture can recover the composition. Only the synthesized example is included in the repository.

~~~sh
npm run portable
npm run engines
# With the server listening on port 3000, Python Playwright and Chromium
python test/echo.py
# Optional film render with ffmpeg
python scripts/orpheus.py --echo
~~~

The browser test uses a simulated microphone fed by the example WAV. To try the film, choose Read art in Orpheus and open Echo.mp4. If the browser cannot decode it or times out, capture a frame at eight seconds and import the image. Run the browser test with ECHO_FILM=dist/Echo.mp4 to check both paths. A clear, upright, uncropped ring works best. See the [engine guide](web/engines/README.md) to reuse Echo in another app.
