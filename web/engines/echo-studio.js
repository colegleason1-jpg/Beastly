import {
  answerTo,
  bellMidi,
  echoOrder,
  exampleSong,
  humFrames,
  melodyOf,
  transcribe,
  vocalise,
  voiceWave,
} from './echo-voice.js'
import { cloudForest, songStars, sunbird, birdCard } from './echo-art.js'
import { beginCapture, decodeClip } from './echo-audio.js'
import { midi } from './midi.js'
import { roomNames } from './amphion.js'
import { lineage } from './orpheus.js'

// Optional, self-contained instrument. The owner receives only a fresh
// array of 48 integers after the player explicitly chooses Grow tree.
export function openEcho({ song: input, onPlant, onClose } = {}) {
  const seed = lineage({ season: 1, song: input })
  const host = document.createElement('ath-echo')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
 :host{all:initial;color-scheme:dark}
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 dialog{padding:0;margin:0;border:0;background:#061728;color:#fff4df;max-width:none;max-height:none;width:100%;height:100%;height:100dvh;font:15px/1.4 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain}
 dialog[open]{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(200px,1fr) auto}
 header,footer{background:linear-gradient(112deg,#071326,#102c40 54%,#0b182e);padding:14px 4vw}
 header,.row,nav,#roll,.choices{display:flex;align-items:center;gap:9px}
 header{border-bottom:1px solid #dbb5766b;padding-top:max(12px,env(safe-area-inset-top))}
 h1{outline:none;margin:0;font:normal 36px/1 Georgia,serif;color:#ffedc4;letter-spacing:-1px}
 .sub{font:italic 17px Georgia,serif;color:#bce0e4}
 #keep{margin-left:auto}
 button,a{font:600 14px/1.1 system-ui,sans-serif;color:#e6f6fa;padding:0 15px;min-height:42px;border:1px solid #afd7ec50;background:#183956ae;border-radius:24px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;gap:7px;cursor:pointer;text-decoration:none;touch-action:manipulation}
 button:hover:enabled,a:hover{border-color:#ffe299}
 button:focus-visible,a:focus-visible{outline:2px solid #ffdd79;outline-offset:-3px}
 button[aria-pressed=true],button.current{color:#afffea;border-color:#71e4c9;background:#145051}
 button:disabled{opacity:.48;cursor:default}
 #dismiss{width:42px;padding:0;font-weight:400;font-size:24px}
 figure{margin:0;position:relative;background:#021328;min-height:0;overflow:hidden}
 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
 aside{position:absolute;right:4vw;top:10px;border:1px solid #d0b07680;border-radius:15px;background:#091b32f7;padding:14px;display:grid;gap:9px;max-width:92vw;max-height:calc(100% - 20px);overflow:auto;box-shadow:0 8px 25px #020b16aa}
 aside small{max-width:205px;text-align:center;color:#b7d5e1}
 footer{border-top:1px solid #dbb5766b;text-align:center;padding-bottom:max(16px,env(safe-area-inset-bottom))}
 .row,nav,#roll,.choices{justify-content:center}
 .row{gap:4px}
 .row button{font-size:13px;min-height:34px;color:#c3ddec;background:none;border-color:transparent}
 .row button[aria-pressed=true]{background:#175258;border-color:#54ae9f;color:#bcffed}
 #roll{overflow-x:auto;padding:6px 1px;gap:5px;scrollbar-width:thin;justify-content:safe center;margin:4px auto;max-width:780px}
 #roll button{flex:none;padding:0 8px;min-width:37px;height:41px;border-radius:9px;font-size:13px;font-variant-numeric:tabular-nums}
 #roll .playing{background:#ffdb8d;color:#071425;border-color:white}
 #roll .miss{border-color:#ff8c74;color:#ffbea8}
 #status{font-size:14px;color:#ffdf9f;min-height:1.45em;margin:5px auto 14px}
 #hear:before{content:"";border-left:9px solid currentColor;border-block:6px solid transparent}
 #hear.busy:before{border:5px solid currentColor}
 #record:before{content:"";width:11px;height:11px;background:#ff957d;border-radius:100%;display:block}
 #record.busy:before{border-radius:1px}
 #plant{color:#142238;background:#ffcf7e;border-color:#ffe1a4}
 .choices button{min-height:35px;font-size:13px}
 .privacy{margin-top:11px;color:#abd1dc;font-size:12px}
 @media(max-width:610px){
  header,footer{padding-inline:12px}
  header,nav,.row,.choices{gap:5px}
  button,a,.row button,.choices button{font-size:13px;padding:0 10px}
  .sub{font-size:14px}
  #roll{gap:4px}
  #roll button{min-width:0;width:calc((100% - 32px)/9);padding:0 2px;font-size:12px}
  #status{font-size:13px;min-height:2.8em;margin:3px auto 8px;max-width:380px;text-wrap:balance}
  .privacy{font-size:11px}
 }
 @media(max-width:370px){
  .sub{display:none}
  button,a,.row button,.choices button{font-size:12px;padding-inline:7px}
  #roll button{font-size:11px}
 }
 @media(max-height:610px){
  header, footer{padding-block:5px}
  h1{font-size:25px}
  button,#roll button,#dismiss{min-height:34px;height:34px}
  #roll,#status,.privacy{margin:0}
  #status{min-height:1.5em}
  dialog[open]{grid-template-rows:auto minmax(155px,1fr) auto}
 }
 </style>
 <dialog aria-labelledby="title">
  <header><h1 id="title" tabindex="-1" autofocus>Echo</h1><span class="sub">Call &amp; response</span>
   <button id="keep" aria-expanded="false">Keep</button><button id="dismiss" aria-label="Close Echo">×</button>
  </header>
  <figure><canvas aria-label="A hummingbird follows the pitches of the song"></canvas>
   <aside hidden><a id="print" download="Echo.png">Songbird · PNG</a><a id="wave" download="Echo.wav">Synthesized hum · WAV</a><a id="mid" download="Echo.mid">Melody · MIDI</a><small>Read the picture in Orpheus to hear its song again.</small></aside>
  </figure>
  <footer>
   <div class="row" id="modes"><button id="compose" aria-pressed="true">New song</button><button id="practice" aria-pressed="false">Sing back</button><button id="tree">Tree song</button><button id="undo" disabled>Undo</button></div>
   <div class="choices" hidden><button id="lower">↓ Lower</button><button id="higher">↑ Raise</button><button id="remove">Remove</button><button id="done">Done</button></div>
   <div id="roll" aria-label="Tap a note to edit"></div>
   <div id="status" role="status"></div>
   <nav><button id="hear">Hear</button><button id="record">Record</button><button id="choose">Audio file</button><button id="plant">Grow tree</button></nav>
   <input id="clip" type="file" accept="audio/*,.m4a,.wav,.mp3" hidden>
   <div class="privacy">One voice · 16 seconds · Audio stays on this device</div>
  </footer>
 </dialog>`
  const get = (selector) => root.querySelector(selector)
  const dialog = get('dialog'),
    roll = get('#roll'),
    view = get('canvas')
  const bg = document.createElement('canvas'),
    ctx = view.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let song = exampleSong(),
    selected = -1,
    practice = false,
    closed = false,
    busy = false
  let audio,
    source,
    begin = 0,
    frame,
    scale,
    last = 0,
    live,
    level = 0,
    pitch = 0,
    playing = -1
  let session, finish
  const undo = [],
    urls = []
  const say = (message) => (get('#status').textContent = message)
  const treeSong = seed?.song.map((mask) => (mask ? 1 << melodyOf([mask])[0].pitch : 0))
  get('#tree').hidden = !treeSong?.some(Boolean)
  get('#plant').hidden = !onPlant
  const listenHint = 'Hear the call, then sing it back in any key. Only pitch order counts.'
  const demoHint = 'Synthesized example · Tap a note to change it, or hum your own melody.'
  const hint = () => say(practice ? listenHint : 'Hum a few notes with a little space between them.')
  function paint(t) {
    if (!scale) return
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(bg, 0, 0)
    ctx.setTransform(scale, 0, 0, scale, view.width / 2, view.height / 2)
    let tick = -1,
      current = -1,
      power = 0,
      alt = 0
    if (source) {
      tick = (audio.currentTime - begin) * 3
      const notes = melodyOf(song)
      current = notes.findLastIndex((n) => n.t <= tick)
      if (current >= 0) {
        const note = notes[current]
        power = Math.max(0, Math.min(1, (2.45 + note.t - tick) * 1.7))
        alt = (bellMidi[note.pitch] - 62) / 14
      }
    } else if (live) {
      power = Math.min(1, live.rms * 8)
      alt = Math.max(-1, Math.min(1, (live.note - 62) / 16))
    }
    if (playing !== current) {
      roll.children[playing]?.classList.remove('playing')
      playing = current
      const el = roll.children[playing]
      if (el) {
        el.classList.add('playing')
        if (roll.scrollWidth > roll.clientWidth)
          roll.scrollLeft +=
            el.getBoundingClientRect().left - roll.getBoundingClientRect().left - roll.clientWidth / 2
      }
    }
    level += (power - level) * 0.58
    pitch += (alt - pitch) * 0.26
    sunbird(ctx, reduced.matches ? 0.26 : t, level, reduced.matches ? 0 : pitch)
    songStars(ctx, song, t, tick)
  }
  function refresh(time = performance.now()) {
    cancelAnimationFrame(frame)
    if (closed || document.hidden) return
    if (time - last >= 40 || reduced.matches) {
      paint(time / 1000)
      last = time
    }
    if (!reduced.matches || source || finish) frame = requestAnimationFrame(refresh)
  }
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2, 2048 / Math.max(1, view.clientWidth, view.clientHeight))
    view.width = bg.width = Math.max(1, Math.round(view.clientWidth * d))
    view.height = bg.height = Math.max(1, Math.round(view.clientHeight * d))
    scale = Math.min(view.width / 930, view.height / 780)
    const c = bg.getContext('2d')
    c.setTransform(scale, 0, 0, scale, view.width / 2, view.height / 2)
    cloudForest(c, view.width / scale, view.height / scale)
    paint(0.26)
  }
  function stop() {
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
      source = null
    }
    get('#hear').classList.remove('busy')
    get('#hear').textContent = 'Hear'
    level = pitch = 0
    paint(0.26)
  }
  function play() {
    if (source) return stop()
    try {
      audio ??= new AudioContext()
      audio.resume().catch(() => {
        if (!closed) {
          stop()
          say('Playback unavailable. Try the WAV in Keep.')
        }
      })
      const pcm = vocalise(song)
      const buffer = audio.createBuffer(1, pcm.length, 24000)
      buffer.copyToChannel(pcm, 0)
      source = audio.createBufferSource()
      source.buffer = buffer
      source.connect(audio.destination)
      source.onended = stop
      begin = audio.currentTime
      source.start()
      get('#hear').classList.add('busy')
      get('#hear').textContent = 'Stop'
      refresh()
    } catch {
      stop()
      say('Playback unavailable. Try the WAV in Keep.')
    }
  }
  function collapse() {
    get('aside').hidden = true
    get('#keep').setAttribute('aria-expanded', 'false')
    for (const url of urls) URL.revokeObjectURL(url)
    urls.length = 0
  }
  function showFiles() {
    if (!get('aside').hidden) return collapse()
    function link(id, bytes, mime) {
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
      urls.push(url)
      get(id).href = url
    }
    const card = document.createElement('canvas')
    card.width = card.height = 1600
    birdCard(card.getContext('2d'), song, 1600)
    get('#print').href = card.toDataURL('image/png')
    link('#wave', voiceWave(song), 'audio/wav')
    link('#mid', midi({ chords: song }), 'audio/midi')
    get('aside').hidden = false
    get('#keep').setAttribute('aria-expanded', 'true')
  }

  function edit(index = -1) {
    selected = index
    const notes = melodyOf(song)
    get('#modes').hidden = selected >= 0
    get('.choices').hidden = selected < 0
    if (selected >= 0) {
      const position = echoOrder.indexOf(notes[index].pitch)
      get('#lower').disabled = position === 0
      get('#higher').disabled = position === 7
      get('#remove').disabled = notes.length === 1
      say('Note ' + (index + 1) + ' of ' + notes.length + ' · ' + roomNames[notes[index].pitch])
    }
    for (const [i, button] of Array.from(roll.children).entries())
      button.classList.toggle('current', i === index)
  }
  function controls() {
    for (const button of root.querySelectorAll('button:not(#dismiss,#record)')) button.disabled = busy
    get('#undo').disabled = busy || !undo.length
    get('#record').classList.toggle('busy', busy)
    get('#record').textContent = busy ? (finish ? 'Stop' : 'Cancel') : 'Record'
    get('#practice').setAttribute('aria-pressed', practice)
    get('#compose').setAttribute('aria-pressed', !practice)
    if (!busy) edit(selected)
  }
  function update(next, message, index = -1, remember = true) {
    stop()
    collapse()
    if (remember) {
      undo.push(song)
      if (undo.length > 32) undo.shift()
    }
    song = next
    const buttons = melodyOf(song).map(({ pitch, t }, i) => {
      const button = document.createElement('button')
      button.textContent = roomNames[pitch]
      button.title = 'Note ' + (i + 1) + ' · Step ' + (t + 1)
      button.onclick = () => {
        stop()
        collapse()
        edit(i)
        roll.children[i].focus()
      }
      return button
    })
    roll.replaceChildren(...buttons)
    selected = index
    say(message)
    controls()
    paint(0.26)
  }
  function adjust(delta) {
    const { pitch, t } = melodyOf(song)[selected]
    const next = song.slice()
    next[t] = delta ? 1 << echoOrder[echoOrder.indexOf(pitch) + delta] : 0
    update(next, 'Note removed.', delta ? selected : -1)
  }
  function compare(tones) {
    const answer = answerTo(song, tones)
    const { total, heard, offsets, matched } = answer
    const error = offsets.findIndex((d) => Math.abs(d) > 1)
    const extra =
      heard > total
        ? ' · ' + (heard - total) + ' extra'
        : heard < total
          ? ' · ' + (total - heard) + ' missing'
          : ''
    const tip =
      error < 0 ? '' : ' · Try note ' + (error + 1) + (offsets[error] > 0 ? ' lower' : ' higher')
    say(matched + ' of ' + total + ' pitches matched' + extra + tip)
    for (const [i, button] of Array.from(roll.children).entries())
      button.classList.toggle('miss', i >= heard || Math.abs(offsets[i]) > 1)
  }
  function resetSession() {
    session?.abort()
    session = finish = live = undefined
    busy = false
    controls()
    if (!closed) paint(0.26)
  }
  function startSession() {
    stop()
    collapse()
    edit()
    for (const button of roll.children) button.classList.remove('miss')
    busy = true
    controls()
    session = new AbortController()
    return session.signal
  }
  async function read(file, signal) {
    finish = live = undefined
    controls()
    say('Listening for the notes…')
    try {
      const { samples, trimmed } = await decodeClip(file)
      if (signal.aborted) return
      const result = transcribe(humFrames(samples))
      resetSession()
      if (!result) return say('No clear notes. Try humming one sustained pitch at a time.')
      if (practice) return compare(result.tones)
      const count = melodyOf(result.song).length
      const fit = trimmed || result.skipped ? ' · Shortened to fit 16 seconds' : ' · Tap a note to edit'
      update(result.song, count + (count === 1 ? ' note' : ' notes') + ' fitted to eight bells' + fit)
    } catch (e) {
      if (signal.aborted) return
      resetSession()
      say(
        file.size > 8 * 1024 * 1024
          ? 'Choose an audio clip under 8 MB.'
          : 'Could not read that clip. Try a WAV file.',
      )
    }
  }
  async function record() {
    if (finish) return finish()
    if (busy) {
      resetSession()
      return hint()
    }
    const signal = startSession()
    say('Waiting for microphone access…')
    try {
      const end = await beginCapture(
        signal,
        (file) => read(file, signal),
        (f, seconds) => {
          live = f
          const note = f ? Math.round(f.note) : 0
          const name = f
            ? ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][note % 12] +
              (Math.floor(note / 12) - 1)
            : 'Listening'
          say(name + ' · ' + Math.ceil(16 - seconds) + 's left · Stop when ready')
        },
      )
      if (signal.aborted) return
      finish = end
      controls()
      refresh()
    } catch {
      if (signal.aborted) return
      resetSession()
      say('Microphone unavailable. Choose Audio file to try a saved recording.')
    }
  }
  function visibility() {
    if (document.hidden) {
      stop()
      if (busy) {
        resetSession()
        say('Recording cancelled when the page was hidden.')
      }
    }
    refresh()
  }
  function close() {
    if (closed) return
    closed = true
    resetSession()
    stop()
    audio?.close().catch(() => {})
    collapse()
    cancelAnimationFrame(frame)
    observer.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    reduced.removeEventListener('change', refreshMotion)
    dialog.close()
    host.remove()
    onClose?.()
  }
  function refreshMotion() {
    last = 0
    refresh()
  }
  get('#dismiss').onclick = close
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.onclose = close
  get('#keep').onclick = showFiles
  get('canvas').onclick = collapse
  get('#lower').onclick = () => adjust(-1)
  get('#higher').onclick = () => adjust(1)
  get('#remove').onclick = () => adjust(0)
  get('#done').onclick = () => {
    edit()
    hint()
  }
  get('#hear').onclick = play
  get('#record').onclick = record
  get('#choose').onclick = () => get('#clip').click()
  get('#clip').onchange = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (file && !busy && !closed) read(file, startSession())
  }
  function mode(isPractice) {
    practice = isPractice
    controls()
    hint()
    for (const button of roll.children) button.classList.remove('miss')
  }
  get('#practice').onclick = () => mode(true)
  get('#compose').onclick = () => mode(false)
  get('#undo').onclick = () => update(undo.pop(), 'Previous melody restored.', -1, false)
  get('#tree').onclick = () => {
    update(treeSong.slice(), '')
    mode(true)
  }
  get('#plant').onclick = async () => {
    stop()
    get('#plant').disabled = true
    try {
      await onPlant(song.slice())
      close()
    } catch {
      say('Could not plant the song. Keep a copy or try again.')
      get('#plant').disabled = false
    }
  }
  const observer = new ResizeObserver(resize)
  document.body.append(host)
  dialog.showModal()
  observer.observe(view)
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener('change', refreshMotion)
  update(song, demoHint, -1, false)
  resize()
  refresh()
  return close
}
