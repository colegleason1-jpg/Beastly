import { mountCronus } from './cronus-ui.js'
import { mountAeon } from './aeon-ui.js'
import { mountWild } from './wild-ui.js'
import { mountPneuma } from './pneuma-ui.js'
import { mountNoesis } from './noesis-ui.js'
import { mountBinah } from './binah-ui.js'
import { mountAnima } from './anima-ui.js'
import { mountHermes } from './hermes-ui.js'
import { openEcho } from './engines/echo-studio.js'
import { mapPng } from './engines/atlas.js'
import { germinate, groveCopy, lineage, listenTo } from './engines/orpheus.js'
import { treeRing } from './engines/orpheus-art.js'
import { pondCopy } from './engines/tide.js'
import { imprint } from './engines/nereid-art.js'
import { midi, phrase } from './engines/midi.js'
import {
  bloomScore,
  grow,
  plate as treePrint,
  readSeed,
  seededCopy,
  seedFrom,
} from './engines/physis.js'
import { cityCopy, cityProgram, glassOf } from './engines/amphion.js'
import { scoredCopy, readScore } from './engines/score.js'
import { enableMotion, withMotion } from './engines/motion.js'
import { backup, readBackup, storeImport } from './engines/backup.js'
import { journal, record, duration, timeline } from './engines/journal.js'
import { orrery } from './engines/sky.js'
import { plate } from './engines/plates.js'
import { spells } from './spells.js'
import { features, forward } from './engines/rank.js'
import weights from './engines/weights.js'
import { fixtures, parseChecks, frameSource, repairBrief } from './engines/checks.js'
import { clean, unpack } from './engines/stream.js'

const kit = globalThis.athanorPortable
const remote = kit?.remote === true
const offline = kit && !remote
let playOnOpen
const $ = (q) => document.querySelector(q)
const $$ = (q) => [...document.querySelectorAll(q)]
const main = $('main'),
  dialog = $('dialog')
const icon = (name, mini = false) =>
  `<i aria-hidden="true" class="${mini ? 'mini' : ''}" style="--url:url(${kit ? kit.icons[name] : '/icons/' + name + '.svg'})"></i>`
const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
$$('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))
const date = (t) =>
  new Date(t).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('')
let timer
function notify(text) {
  $('#notice').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('#notice').textContent = ''), 4800)
}
function modal(title, body) {
  dialog.innerHTML = `<div class="row"><h2 id="heading">${esc(title)}</h2><button id="close" aria-label="Close">${icon('x')}</button></div>${body}`
  $('#close').onclick = () => dialog.close()
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}

let storage,
  volatile = false
try {
  storage = window.localStorage
} catch {
  volatile = true
  storage = { getItem: () => null, setItem: () => {} }
  notify('Browser storage unavailable. Download important drafts before closing.')
}
let runs = JSON.parse(storage.getItem('athanor:runs') || '[]')
let saved = JSON.parse(storage.getItem('athanor:saved') || '[]')
let auto = storage.getItem('athanor:suggest') !== 'off'
let status = 'checking',
  job,
  tab,
  prompt = '',
  mode = 'build',
  engine = 'auto',
  attachment,
  parent,
  undoPrompt,
  specification
const catalog = () => [...saved, ...spells]
const byId = (id) => runs.find((r) => r.id === id)
const modelName = remote ? 'Qwen Coder 32B' : 'Qwen2.5 Coder'
function persist() {
  try {
    storage.setItem('athanor:runs', JSON.stringify(runs))
    storage.setItem('athanor:saved', JSON.stringify(saved))
  } catch {
    notify('Browser storage full. Download your work before leaving.')
  }
}
async function ping() {
  if (offline) {
    status = 'offline'
    $('#state').textContent = 'Offline edition'
    return
  }
  try {
    status = (await (await fetch('/status')).json()).status
  } catch {
    status = 'offline'
  }
  $('.dot').classList.toggle('ready', status === 'ready')
  $('#state').textContent =
    status === 'ready'
      ? remote
        ? 'Workers AI'
        : 'Local engine'
      : status === 'checking'
        ? 'Loading model'
        : 'Templates only'
  if (status === 'checking') setTimeout(ping, 2500)
}
ping()
$('#local').onclick = $('#settings').onclick = () => {
  modal(
    'Engine settings',
    `<h3>${remote ? 'Workers AI · Qwen2.5 Coder 32B' : offline ? 'Portable edition' : 'Qwen2.5 Coder · 1.5B'}</h3><p>${remote ? 'Cloud inference uses your Cloudflare Workers AI allowance.' : offline ? 'This portable edition has no inference server. Use the hosted version for generation.' : status === 'ready' ? 'Ready on the local server · Q4_K_M · CPU. Generation may take several minutes.' : status === 'checking' ? 'Checking the local weights.' : 'To enable AI, run npm run model and restart the server.'} Built-in examples and manual edits work without the model.</p>
  <h3>Grimoire suggestions</h3>
  <label class="row">Rank spells while typing<input type="checkbox" id="suggest" ${auto ? 'checked' : ''}></label>
  <p>A 289-parameter network scores word and character matches on this device. It never chooses a tool for you.</p>
  <h3>Privacy</h3><p>History and saved prompts live in this browser. ${remote ? 'Generating sends your brief, any attached file and parent code to Cloudflare Workers AI.' : offline ? 'The portable editor works without network requests.' : 'Generated runs send the brief and attached context to this server. No third-party inference.'} Review code before running or exporting it.</p>`,
  )
  $('#suggest').onchange = (e) => {
    auto = e.target.checked
    try {
      storage.setItem('athanor:suggest', auto ? 'on' : 'off')
    } catch {
      notify('Preference active for this tab only.')
    }
    suggest()
  }
}
function go(hash) {
  if (location.hash === '#' + hash) render()
  else location.hash = hash
}
let closeEcho, unmountLab, founderSong, founderReplay, forestSong, forestReplay, rainWorld
function render() {
  unmountLab?.()
  unmountLab = undefined
  closeEcho?.()
  const route = location.hash.slice(1) || 'forge'
  const r = byId(route.split('/')[1])
  if (dialog.open) dialog.close()
  $$('nav a').forEach((a) => a.classList.toggle('active', a.hash === '#' + (r ? 'history' : route)))
  main.className = ''
  window.scrollTo(0, 0)
  if (route === 'hermes')
    unmountLab = mountHermes(
      main,
      prompt,
      (song, replay) => {
        founderReplay = replay
        founderSong = song.slice()
        go('anima')
      },
      (replay) => {
        forestReplay = replay
        go('binah')
      },
    )
  else if (route === 'cronus') unmountLab = mountCronus(main)
  else if (route === 'aeon') unmountLab = mountAeon(main)
  else if (route === 'wild') unmountLab = mountWild(main)
  else if (route === 'pneuma')
    unmountLab = mountPneuma(main, {
      plant: (song) => {
        forestReplay = undefined
        forestSong = song
        go('binah')
      },
    })
  else if (route === 'noesis')
    unmountLab = mountNoesis(main, {
      world: rainWorld,
      enter: (archive) => {
        forestReplay = archive
        go('binah')
      },
    })
  else if (route === 'binah')
    unmountLab = mountBinah(main, {
      song: forestSong,
      study: (world, archive) => {
        forestReplay = archive
        rainWorld = world
        go('noesis')
      },
      replay: forestReplay,
      template: async () => kit?.binah ?? (await fetch('/binah.html')).text(),
      send: (song, archive) => {
        forestReplay = archive
        founderSong = song
        founderReplay = undefined
        go('anima')
      },
    })
  else if (route === 'anima')
    unmountLab = mountAnima(main, {
      song: founderSong,
      replay: founderReplay,
      forest: (song, archive) => {
        founderReplay = archive
        forestSong = song
        forestReplay = undefined
        go('binah')
      },
      plant: async (song) => {
        const html = await readStarter('orpheus')
        if (!html || location.hash !== '#anima') throw Error()
        const code = groveCopy(html, { season: 1, song })
        if (!code) throw Error()
        playCopy({
          id: uid(),
          mode: 'build',
          time: Date.now(),
          prompt: 'Grow the moths’ song in Orpheus.',
          title: 'Anima · A tree from the chorus',
          checks: fixtures.orpheus,
          engine: 'Anima',
          state: 'Draft',
          journal: journal(),
          code,
        })
      },
    })
  else if (route === 'grimoire') library()
  else if (route === 'history') historyView()
  else if (r) review(r)
  else forge()
}
window.onhashchange = render

function match() {
  if (parent || attachment || mode !== 'build' || engine !== 'auto') return
  return spells.find((s) => s.id && s.prompt === prompt.trim())
}
function loadSpell(s) {
  if (prompt || attachment || parent || specification)
    undoPrompt = { prompt, engine, mode, attachment, parent, specification }
  prompt = s.prompt
  specification = undefined
  parent = null
  attachment = null
  engine = 'auto'
  mode = 'build'
  go('forge')
}
const counterChecks =
  'equals #count | 0\nclick #add\nequals #count | 1\nclick #add\nequals #count | 2\nclick #reset\nequals #count | 0'
function forge() {
  main.className = 'forge'
  main.innerHTML = `<div class="scape">${orrery()}</div>
  <div class="horizon">
   <h1>What shall we <em>forge?</em></h1>
   <div class="composer">
     <div id="context"></div>
     <textarea aria-label="Prompt" id="prompt" maxlength="6000" rows="2" placeholder="Describe a tool, a simulation, or a wild idea…"></textarea>
     <div class="actions">
       <button title="Add a file or behavior checks" aria-label="Add context" id="attach">${icon('plus')}</button>
       <button class="action-model" id="engine"></button>
       <button id="mode"></button>
       <button class="send" aria-label="Forge" title="Forge · Ctrl / ⌘ + Enter">${icon('arrow-up')}</button>
     </div>
   </div>
   <div class="tips"></div>
   <a class="hermes-link" href="#hermes"><span aria-hidden="true">☿</span> Open Hermes <small>37 local engines</small> →</a> <a class="hermes-link" href="#anima">Anima</a> <a class="hermes-link" href="#binah">House of Binah</a> <a class="hermes-link" href="#noesis">Noesis</a> <a class="hermes-link" href="#pneuma">Pneuma</a> <a class="hermes-link" href="#wild">The Wild</a> <a class="hermes-link" href="#aeon">Aeon</a> <a class="hermes-link" href="#cronus">Cronus</a>
   <div class="section row"><h2><span>✧</span>Starter spells</h2><div class="shortcuts"><button class="link accent" aria-label="Play Orpheus" id="orpheus">${icon('play')}Orpheus</button><button class="link accent" aria-label="Play Nereid" id="nereid">${icon('play')}Nereid</button><button class="link accent" aria-label="Play Amphion" id="amphion">${icon('play')}Amphion</button><button class="link accent" aria-label="Play Physis" id="physis">${icon('play')}Physis</button><button class="link accent" aria-label="Play Vesper" id="vesper">${icon('play')}Vesper</button><button class="link accent" aria-label="Play Red Thread" id="thread-play">${icon('play')}Red Thread</button><button class="link accent" aria-label="Play Aurelia" id="aurelia">${icon('play')}Aurelia</button><button class="link accent" aria-label="Play Monsoon" id="play">${icon('play')}Monsoon</button><a href="#grimoire" aria-label="View grimoire" class="link"><span>View grimoire</span> ${icon('arrow-right')}</a></div></div>
   <div class="cards">${spells
     .slice(0, 3)
     .map((s, i) => `<button class="card">${plate(i)}<h3>${s.title}</h3><p>${s.subtitle}</p></button>`)
     .join('')}</div>
  </div>`
  $('#orpheus').onclick = () => playStarter('orpheus')
  $('#nereid').onclick = () => playStarter('nereid')
  $('#amphion').onclick = () => playStarter('amphion')
  $('#physis').onclick = () => playStarter('physis')
  $('#vesper').onclick = () => playStarter('vesper')
  $('#thread-play').onclick = () => playStarter('thread')
  $('#play').onclick = () => playStarter('monsoon')
  $('#aurelia').onclick = () => playStarter('aurelia')
  async function playStarter(id) {
    const s = spells.find((item) => item.id === id)
    const r = {
      id: uid(),
      mode: 'build',
      time: Date.now(),
      prompt: s.prompt,
      title: s.title,
      checks: fixtures[s.id],
      engine: 'Built-in',
      state: 'Draft',
      journal: journal(),
    }
    r.code = await readStarter(s.id)
    if (!r.code) return
    record(r, 'draft')
    playOnOpen = r.id
    runs.unshift(r)
    persist()
    go('run/' + r.id)
  }
  const field = $('#prompt')
  field.value = prompt
  field.oninput = () => {
    if (prompt !== field.value) undoPrompt = null
    prompt = field.value
    field.style.height = 'auto'
    field.style.height = field.scrollHeight + 'px'
    refresh()
  }
  field.oninput()
  field.onkeydown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      submit()
    }
  }
  $('.send').onclick = submit
  $('#attach').onclick = (e) =>
    menu(
      e.currentTarget,
      [
        ['file', 'Attach a file', 'Use text or code as context'],
        ['checks', 'Behavior checks', 'Define success before generating'],
      ],
      (value) => {
        if (value === 'file') return $('#file').click()
        modal(
          'Behavior checks',
          `<p>Describe a sequence of actions and expected results. Checks stay in the browser unless you put them in a repair brief. Include required IDs in your prompt.</p>
      <p>Use CSS selectors. <b>expect</b> checks for a substring and <b>equals</b> matches the full text.</p>
      <textarea id="criteria" aria-label="Behavior checks" rows="7" maxlength="2000" placeholder="input #name | Ada&#10;click button&#10;expect output | Ada"></textarea>
      <p class="accent" role="alert" id="invalid"></p>
      <div class="row"><button id="example">Counter example</button><button class="primary" id="use">Apply checks</button></div>`,
        )
        const box = $('#criteria')
        box.value = specification ?? parent?.checks ?? fixtures[match()?.id] ?? ''
        $('#example').onclick = () => {
          box.value = counterChecks
        }
        $('#use').onclick = () => {
          const steps = box.value.trim()
          try {
            if (steps) parseChecks(steps)
          } catch (e) {
            $('#invalid').textContent = e.message
            return
          }
          specification = steps
          if (steps && !prompt.trim() && steps === counterChecks) {
            prompt =
              'Build a small counter. A button with id add increases the integer in a span with id count from zero by one per click. A button with id reset sets count to zero. Use short inline onclick handlers. Minimal CSS.'
            field.value = prompt
            field.oninput()
          }
          dialog.close()
          refresh()
        }
      },
    )
  $('#engine').onclick = (e) =>
    menu(
      e.currentTarget,
      [
        ['auto', 'Automatic', 'Use a built-in for exact starters, otherwise Qwen'],
        ['model', modelName, remote ? 'Always use Workers AI' : 'Always use local inference'],
        ['manual', 'Manual editor', 'Open a draft without AI'],
      ],
      (v) => {
        engine = v
        if (v === 'manual') mode = 'build'
      },
    )
  $('#mode').onclick = (e) =>
    menu(
      e.currentTarget,
      [
        ['build', 'Build', 'Create a single-file HTML tool'],
        ['plan', 'Plan', 'Draft a brief with invariants and tests'],
      ],
      (v) => {
        mode = v
        if (mode === 'plan' && engine === 'manual') engine = 'auto'
      },
    )
  $$('.card').forEach(
    (b, i) =>
      (b.onclick = () => {
        loadSpell(spells[i])
        $('#prompt').focus()
      }),
  )
}
function menu(btn, options, select) {
  const existing = $('.popover')
  existing?.remove()
  if (existing?.dataset.owner === btn.id) return
  const box = document.createElement('div')
  box.className = 'popover'
  box.dataset.owner = btn.id
  box.style.left = Math.min(btn.offsetLeft, Math.max(8, $('.composer').clientWidth - 330)) + 'px'
  for (const [value, label, detail] of options) {
    const button = document.createElement('button')
    button.innerHTML = `<span>${label}<small>${detail}</small></span>`
    button.onclick = () => {
      select(value)
      box.remove()
      refresh()
      btn.focus()
    }
    box.append(button)
  }
  $('.composer').append(box)
  box.firstChild.focus()
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('#mode,#engine,#attach,.popover')) $('.popover')?.remove()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !dialog.open && !closeEcho) {
    $('.popover')?.remove()
    if ($('.drawing #draw')) $('#draw').click()
    else $('.expanded #expand')?.click()
  }
})
$('#file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  if (file.size > 20000 || !/\.(txt|js|css|md|html|csv|json)$/i.test(file.name))
    return notify('Choose a text or code file up to 20 KB.')
  attachment = { name: file.name, text: await file.text() }
  refresh()
}
function refresh() {
  if (!$('#prompt')) return
  const s = match()
  $('#context').innerHTML = [
    parent && 'Fork · ' + parent.title,
    attachment?.name,
    specification && 'Behavior checks',
  ]
    .map((str, i) =>
      str ? `<button data-remove="${i}" class="pill">${esc(str)} ${icon('x', true)}</button>` : '',
    )
    .join('')
  $$('.pill').forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.remove === '0') parent = null
        else if (b.dataset.remove === '1') attachment = null
        else specification = undefined
        refresh()
      }),
  )
  if (offline) {
    $('#engine').style.display = 'none'
    $('#mode').style.display = 'none'
    $('#prompt').placeholder = 'Describe a project for the manual editor…'
    if (!$('#manual-label'))
      $('#engine').insertAdjacentHTML('afterend', '<span id="manual-label"></span>')
    $('#manual-label').textContent = s ? 'Built-in spell' : 'Manual editor'
  }
  $('#engine').innerHTML =
    icon(s ? 'zap' : engine === 'manual' ? 'code-xml' : 'orbit') +
    (s ? 'Built-in spell' : engine === 'manual' ? 'Manual' : modelName) +
    icon('chevron-down', true)
  $('#mode').innerHTML =
    icon(mode === 'build' ? 'hammer' : 'scroll-text') +
    (mode === 'build' ? 'Build' : 'Plan') +
    icon('chevron-down', true)
  suggest()
}
function ranked(q) {
  return catalog()
    .map((item) => ({ item, score: forward(features(q, item), weights).score }))
    .sort((a, b) => b.score - a.score)
}
function suggest() {
  const tips = $('.tips')
  if (!tips) return
  tips.replaceChildren()
  if (job)
    tips.innerHTML = `<a class="accent" href="#run/${job.id}">${icon('loader')} View running generation →</a>`
  if (remote && !match() && engine !== 'manual')
    tips.append('Your brief and context go to Cloudflare Workers AI.')
  if (undoPrompt) {
    const undo = document.createElement('button')
    undo.textContent = 'Restore previous brief'
    undo.onclick = () => {
      ;({ prompt, mode, attachment, parent, engine, specification } = undoPrompt)
      undoPrompt = null
      forge()
    }
    tips.append(undo)
  }
  if (match()) {
    const quick = document.createElement('button')
    quick.innerHTML = icon('play') + ' Play now'
    quick.onclick = () => submit(true)
    tips.append(quick, offline ? 'Built-in example' : 'Edit the prompt to use Qwen.')
  } else if (offline)
    tips.append('Offline · opens a manual HTML draft. Use a starter for a working example.')
  else if (engine === 'manual') tips.append('Start from a file, a parent, or an empty HTML document.')
  else if (auto && prompt.length > 2 && !parent) {
    const results = ranked(prompt)
      .filter((d) => d.score > 0.36 && d.item.prompt !== prompt)
      .slice(0, 2)
    if (results.length) tips.append('Related spells')
    for (const { item } of results) {
      const b = document.createElement('button')
      b.textContent = item.title
      b.onclick = () => loadSpell(item)
      tips.append(b)
    }
  }
}
function library() {
  main.innerHTML = `<div class="page"><div class="row"><h1>Grimoire</h1><button class="primary" id="save">${icon('plus')} Save prompt</button></div>
   <p>Reusable prompts and instant examples. Choose one to edit in the Forge.</p>
   <input id="query" type="search" placeholder="Search spells…" aria-label="Search spells"><div class="stack"></div></div>`
  function list() {
    const q = $('#query').value.trim().toLowerCase()
    const results = q
      ? ranked(q)
          .filter(
            ({ item, score }) =>
              score > 0.15 ||
              [item.title, item.subtitle, item.prompt, item.tags].some((t) =>
                t?.toLowerCase().includes(q),
              ),
          )
          .map((x) => x.item)
      : catalog()
    $('.stack').innerHTML =
      results
        .map(
          (item) =>
            `<div class="row"><button class="entry">${icon(item.id ? 'zap' : 'scroll-text')}<span>${esc(item.title)}<small>${esc(item.subtitle || item.prompt)}</small></span></button>${saved.includes(item) ? '<button aria-label="Remove spell">' + icon('trash-2') + '</button>' : '<small>' + (item.id ? 'Instant' : 'Prompt') + '</small>'}</div>`,
        )
        .join('') || '<p>No matching spells.</p>'
    $$('.entry').forEach((b, i) => {
      b.onclick = () => loadSpell(results[i])
      if (saved.includes(results[i]))
        b.nextElementSibling.onclick = () => {
          if (confirm('Remove this saved prompt?')) {
            saved = saved.filter((s) => s !== results[i])
            persist()
            list()
          }
        }
    })
  }
  $('#query').oninput = list
  $('#save').onclick = () => {
    modal(
      'Save a spell',
      `<form><label>Title<input required maxlength="64" id="name"></label><label>Prompt<textarea required rows="6" maxlength="6000" id="brief">${esc(prompt)}</textarea></label><button class="primary">Save to Grimoire</button></form>`,
    )
    $('form').onsubmit = (e) => {
      e.preventDefault()
      const title = $('#name').value.trim(),
        p = $('#brief').value.trim()
      if (!title || !p) return
      saved.unshift({ title, prompt: p })
      persist()
      dialog.close()
      $('#query').value = ''
      list()
    }
  }
  list()
}
function historyView() {
  main.innerHTML = `<div class="page"><div class="row"><h1>History</h1><a class="primary" href="#forge">${icon('plus')} New run</a></div><p>Drafts and accepted versions in this browser.</p><button class="accent" id="move">${icon('download')} Move workspace</button>
  <div class="stack">${runs.map((r) => `<div class="row"><a class="entry" href="#run/${r.id}">${icon(r.parent ? 'git-branch' : r.mode === 'build' ? 'hammer' : 'scroll-text')}<span>${esc(r.title)}<small>${date(r.time)} · ${esc(r.engine)}${r.check ? ' · ' + esc(r.check.split(' · ')[0]) : ''}${r.parent ? ' · Fork' : ''}</small></span></a><small>${esc(r.state)}</small><button data-delete="${r.id}" aria-label="Delete run">${icon('trash-2')}</button></div>`).join('') || '<p>Start with an <a class="accent" href="#grimoire">example from the Grimoire</a>.</p>'}</div></div>`
  $('#move').onclick = workspaceTransfer
  $$('[data-delete]').forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.delete
        if (job?.id === id || runs.some((r) => r.parent === id) || parent?.id === id)
          return notify('Stop the run or remove its forks first.')
        if (confirm('Delete this local run?')) {
          runs = runs.filter((r) => r.id !== id)
          persist()
          historyView()
        }
      }),
  )
}

function download(content, filename, type = 'text/plain') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function workspaceTransfer() {
  modal(
    'Move workspace',
    `
    <p>Take your history, forks, checks and saved prompts to another browser or host. The archive contains readable source and prompts. Keep it private.</p>
    <button class="primary" id="export-all">Download archive</button>
    <h3>Import a copy</h3>
    <p>Your current work stays here. Imported checks start unchecked. Code only runs when you launch a preview or check.</p>
    <input type="file" accept=".json" aria-label="Choose archive" id="archive">
    <p id="summary" role="status"></p>
    <button class="primary" disabled id="restore">Add copies</button>`,
  )
  $('#export-all').onclick = () =>
    download(
      backup(runs, saved),
      'Athanor-' + new Date().toISOString().slice(0, 10) + '.json',
      'application/json',
    )
  const picker = $('#archive'),
    restore = $('#restore'),
    summary = $('#summary')
  picker.onchange = async () => {
    restore.disabled = true
    const file = picker.files[0]
    if (!file) return
    if (file.size > 20 * 1024 * 1024) {
      summary.textContent = 'Choose an archive up to 20 MB.'
      return
    }
    try {
      const snapshot = readBackup(await file.text(), uid)
      if (file !== picker.files[0]) return
      const count = snapshot.runs.length,
        prompts = snapshot.saved.length
      summary.textContent = count + ' runs and ' + prompts + ' saved prompts.'
      restore.disabled = !(count || prompts)
      restore.onclick = () => {
        if (job) {
          summary.textContent = 'Wait for the current generation to finish.'
          return
        }
        const mergedRuns = [...snapshot.runs, ...runs],
          mergedSaved = [...snapshot.saved, ...saved]
        if (!volatile) {
          try {
            storeImport(storage, mergedRuns, mergedSaved)
          } catch {
            summary.textContent = 'Insufficient browser storage. Import cancelled.'
            return
          }
        }
        runs = mergedRuns
        saved = mergedSaved
        dialog.close()
        historyView()
        notify(
          volatile ? 'Imported for this tab only. Storage is unavailable.' : 'Workspace copies added.',
        )
      }
    } catch {
      summary.textContent = 'Choose a valid Athanor archive.'
    }
  }
}

async function readStarter(id) {
  if (kit) return kit.examples[id]
  const res = await fetch('/spells/' + id + '.html').catch(() => null)
  if (res?.ok) return res.text()
  notify('Unable to load this spell.')
}
async function submit(quick = false) {
  const s = match(),
    manual = offline || engine === 'manual'
  if (!prompt.trim() && !manual) return $('#prompt').focus()
  if (!manual && !s && job) return notify('Another run is active. Open History to stop it.')
  const checks = specification ?? fixtures[s?.id] ?? parent?.checks ?? ''
  const context = [parent?.code, attachment?.text].filter(Boolean).join('\n')
  const r = {
    id: uid(),
    parent: parent?.id,
    baseline: parent?.code,
    journal: journal(),
    mode,
    time: Date.now(),
    prompt: prompt.trim(),
    title: s?.title || prompt.trim().slice(0, 64) || attachment?.name || 'Untitled',
    checks,
    code: '',
    state: 'Draft',
    engine: s ? 'Built-in' : manual ? 'Manual' : modelName,
  }
  if (s) {
    r.code = await readStarter(s.id)
    if (!r.code) return
    if (quick === true) playOnOpen = r.id
  } else if (manual)
    r.code = context || '<!doctype html>\n<title>New tool</title>\n<h1>Hello, world.</h1>\n'
  else {
    r.state = 'Running'
    job = { id: r.id, control: new AbortController() }
  }
  if (s || manual) record(r, 'draft')
  runs.unshift(r)
  persist()
  specification = undefined
  undoPrompt = null
  prompt = ''
  parent = null
  attachment = null
  engine = 'auto'
  mode = 'build'
  go('run/' + r.id)
  if (!s && !manual) {
    try {
      const res = await fetch('/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: r.prompt, context, mode: r.mode }),
        signal: job.control.signal,
      })
      if (!res.ok) throw Error('Generation request failed (' + res.status + ')')
      for await (const part of unpack(res.body)) {
        if (part.error) throw Error(part.error)
        if (part.text) {
          const first = !r.code
          record(r, 'token')
          if (first && viewing(r) && $('#journey')) updateBadge(r)
          r.code += part.text
          if (viewing(r) && $('#source')) {
            $('#source').value = r.code
            $('#source').scrollTop = $('#source').scrollHeight
          }
          if (r.code.length % 200 < 7) persist()
        }
        if (part.done) {
          record(r, 'draft')
          r.state = 'Draft'
          if (part.truncated) r.warning = 'Token limit reached. This draft may be incomplete.'
        }
      }
      if (r.state === 'Running') throw Error('Stream closed early.')
    } catch (err) {
      r.state = 'Interrupted'
      r.warning = job.control.signal.aborted ? 'Stopped. Partial output retained.' : err.message
    } finally {
      r.seconds = Math.round((Date.now() - r.time) / 1000)
      job = null
      if (r.mode === 'build') r.code = clean(r.code)
      persist()
      if (viewing(r)) review(r)
      else {
        notify(r.title + ' · ' + r.state)
        if ($('.stack') && location.hash === '#history') historyView()
        suggest()
      }
    }
  }
}
const viewing = (r) => location.hash === '#run/' + r.id
for (const r of runs)
  if (r.state === 'Running') {
    r.state = 'Interrupted'
    r.warning = 'Page closed during generation.'
  }
function logbook(r) {
  const d = r.journal
  if (!d) return ''
  const track = timeline(d)
    .map(([name, ms]) => `<li><b>${esc(duration(ms))}</b>${name}</li>`)
    .join('')
  return `<div class="journal"><h3>From brief to artifact</h3>
    <ol><li><b>0s</b>Submitted</li>${track}</ol>
    <div>${d.edits} edit sessions · ${d.previews} preview${d.previews === 1 ? '' : 's'} · ${d.suites} check run${d.suites === 1 ? '' : 's'} · ${d.failures} failed</div>
    <small>Elapsed time from submission, including pauses. Source edits within five seconds count together.</small></div>`
}
function forkVersion(r) {
  return {
    ...r,
    id: uid(),
    parent: r.id,
    baseline: r.code,
    journal: journal(),
    seconds: null,
    check: null,
    time: Date.now(),
    title: r.title.slice(0, 54) + ' · fork',
    state: 'Draft',
    engine: 'Manual',
  }
}
function openFork(copy) {
  record(copy, 'draft')
  runs.unshift(copy)
  persist()
  go('run/' + copy.id)
}

function review(r) {
  const active = r.state === 'Running',
    locked = r.state === 'Accepted',
    html = r.mode === 'build',
    base = byId(r.parent)
  main.innerHTML = `<div class="work">
    <div class="row worktitle"><a class="link" href="#history">${icon('arrow-left')} History</a>
    <span class="accent">${esc(r.state)} · ${esc(r.engine)}</span>
    ${
      active
        ? '<button class="primary" id="stop">Stop</button>'
        : `<div class="controls"><button id="download" aria-label="Download">${icon('download')}</button><button id="fork">${icon('git-branch')} Fork</button>
    ${locked ? '' : '<button class="primary" id="accept">Accept</button>'}</div>`
    }</div>
    <h2>${esc(r.title)}</h2>
    <details><summary>Run details${r.seconds ? ' · ' + r.seconds + 's' : ''}<span class="badge"></span></summary><p>${esc(r.prompt)} · ${date(r.time)}${r.imported ? ' · Imported copy' : ''}</p>
    ${base ? `<a class="accent" href="#run/${base.id}">Parent · ${esc(base.title)}</a>` : ''}
    <p>${active ? (remote ? 'Streaming from Workers AI.' : 'Streaming on CPU. This may take several minutes.') : locked ? 'This version is frozen. Fork to edit.' : 'Changes save to this browser. Accept to freeze this version.'}</p><div id="journey">${logbook(r)}</div></details>
    ${r.warning ? `<p class="warning">${esc(r.warning)}</p>` : ''}
    <div class="tabs"></div><div class="panel"></div></div>`
  updateBadge(r)
  if (active) $('#stop').onclick = () => job?.control.abort()
  else {
    $('#download').onclick = () => {
      const filename =
        (r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'athanor') + (html ? '.html' : '.md')
      download(r.code, filename)
    }
    $('#fork').onclick = () => {
      modal(
        'Fork this version',
        `<p>Create an independent copy${offline ? '' : ' or pass this version to the model with a new instruction'}.</p><div class="stack">
        <button id="copy" class="entry">${icon('copy')} Copy to editor</button>
        ${!offline && html && r.check?.startsWith('Failed ·') ? '<button id="repair" class="entry">Repair failed check with Qwen</button>' : ''}
        <button id="revise" class="entry">${icon('orbit')} ${html ? 'Refine with Qwen' : 'Build from this plan'}</button></div>`,
      )
      if (offline) $('#revise').remove()
      $('#copy').onclick = () => {
        openFork(forkVersion(r))
      }
      if (!offline) {
        const revise = (fix) => {
          specification = undefined
          undoPrompt = null
          parent = r
          attachment = null
          engine = 'model'
          mode = 'build'
          prompt = fix
            ? repairBrief(r.check, r.checks)
            : html
              ? ''
              : 'Build a working tool from this brief.'
          go('forge')
        }
        $('#revise').onclick = () => revise(false)
        if ($('#repair')) $('#repair').onclick = () => revise(true)
      }
    }
    if (!locked)
      $('#accept').onclick = () => {
        if (!r.code.trim()) return notify('Add content before accepting.')
        modal(
          'Accept this version?',
          `${html ? '<p>Browser checks · ' + esc(r.check || 'Not run') + '</p>' : ''}<p>Freeze the current source and checks in History. You can fork it later. This does not deploy or run anything.</p>
      <button class="primary" id="confirm">Accept version</button>`,
        )
        $('#confirm').onclick = () => {
          record(r, 'accept')
          r.state = 'Accepted'
          persist()
          dialog.close()
          review(r)
        }
      }
  }
  const tabs = [html ? 'Code' : 'Brief']
  if (!active) {
    if (html) tabs.push('Preview', 'Checks')
    if (base) tabs.push('Changes')
  }
  tabs.forEach((t) => {
    const btn = document.createElement('button')
    btn.textContent = t
    btn.onclick = () => {
      $$('.tabs button').forEach((b) => b.classList.toggle('active', b === btn))
      showTab(r, t, locked || active)
    }
    $('.tabs').append(btn)
  })
  if (playOnOpen === r.id) {
    playOnOpen = null
    $$('.tabs button')
      .find((b) => b.textContent === 'Preview')
      .click()
    $('#launch').click()
  } else $('.tabs button').click()
}
function updateBadge(r) {
  $('#journey').innerHTML = logbook(r)
  $('.badge').textContent = r.mode === 'build' ? ' · ' + (r.check?.split(' · ')[0] || 'Unchecked') : ''
}
function showTab(r, t, readonly) {
  tab = t
  const panel = $('.panel')
  panel.classList.remove('expanded', 'drawing')
  if (t === 'Changes') {
    const diff = Diff.diffLines(r.baseline ?? byId(r.parent).code, r.code, { timeout: 500 })
    panel.innerHTML = '<pre></pre>'
    panel.firstChild.innerHTML =
      diff
        ?.map((d) => `<span class="${d.added ? 'add' : d.removed ? 'del' : ''}">${esc(d.value)}</span>`)
        .join('') || 'No diff available.'
    return
  }
  if (t === 'Code' || t === 'Brief') {
    panel.innerHTML = `<textarea aria-label="${t}" id="source" spellcheck="false" ${readonly ? 'readonly' : ''} placeholder="Waiting for the first token…"></textarea>`
    $('#source').value = r.code
    $('#source').oninput = (e) => {
      record(r, 'edit')
      r.code = e.target.value
      r.check = null
      updateBadge(r)
      persist()
    }
    return
  }
  const testing = t === 'Checks'
  panel.innerHTML = `${
    testing
      ? `<p>One step per line. Use CSS selectors and literal text. A fresh preview runs each time.</p>
    <textarea id="steps" aria-label="Check steps" spellcheck="false" rows="5" ${readonly ? 'readonly' : ''} placeholder="input #name | Ada&#10;click button&#10;expect output | Ada"></textarea>`
      : ''
  }
    <div class="row"><span id="result" role="status">Review code first. Runs scripts in a sandboxed frame.</span>
    ${testing ? '' : '<button id="draw" class="accent" hidden>Draw motion</button><button id="grow" class="accent" hidden title="Grow a tree from this path">Grow</button><button id="when" class="accent" hidden>Set trigger</button><button id="keep" class="primary" hidden>Save &amp; play fork</button><button id="expand" class="accent" hidden>Expand</button>'}
    <button id="launch" class="primary">${icon('play')} ${testing ? 'Run checks' : 'Run preview'}</button></div><div id="stage"></div>`
  if (testing) {
    if (r.check) $('#result').textContent = 'Last run · ' + r.check
    $('#steps').value = r.checks
    $('#steps').oninput = (e) => {
      r.checks = e.target.value
      r.check = null
      updateBadge(r)
      $('#stage').replaceChildren()
      $('#result').textContent = 'Checks edited. Run again.'
      persist()
    }
  }
  $('#launch').onclick = () => {
    try {
      if (testing) {
        r.check = null
        updateBadge(r)
        persist()
      }
      const doc = frameSource(r.code, testing ? parseChecks(r.checks) : null)
      record(r, testing ? 'check' : 'preview')
      updateBadge(r)
      persist()
      const frame = document.createElement('iframe')
      frame.title = 'Draft preview'
      frame.sandbox = 'allow-scripts'
      frame.srcdoc = doc
      $('#stage').replaceChildren(frame)
      $('#result').textContent = testing ? 'Running checks…' : 'Running in a sandbox'
      if (!testing) {
        $('#launch').innerHTML = icon('play') + ' Restart preview'
        const expand = $('#expand')
        expand.hidden = false
        enableMotion(
          frame,
          (score) => {
            const copy = forkVersion(r)
            copy.code = withMotion(r.code, score)
            copy.title = r.title.slice(0, 50) + ' · motion'
            copy.engine = 'Hand-drawn'
            copy.prompt = score.trigger
              ? 'When I tap the trigger, travel along the path once and back.'
              : 'Move the selected element along my traced path and back.'
            playOnOpen = copy.id
            openFork(copy)
          },
          async (points) => {
            const seed = seedFrom(points)
            if (!seed) return notify('Draw a longer path to grow a tree.')
            const html = await readStarter('physis')
            if (!html || !frame.isConnected) return
            const copy = plant(r, seed, html)
            if (!copy) return notify('Could not grow this stroke.')
            playOnOpen = copy.id
            openFork(copy)
          },
        )
        panel.scrollIntoView({ block: 'nearest' })
        expand.onclick = () => {
          expand.textContent = panel.classList.toggle('expanded') ? 'Collapse' : 'Expand'
        }
      }
      if (testing)
        setTimeout(() => {
          if (frame.isConnected && $('#result').textContent === 'Running checks…') {
            r.check = 'Failed · No response from preview.'
            $('#result').textContent = r.check
            record(r, 'fail')
            updateBadge(r)
            persist()
          }
        }, 8000)
    } catch (e) {
      $('#result').textContent = e.message
    }
  }
}
window.addEventListener('message', (event) => {
  if ($('#stage iframe') && event.source === $('#stage iframe').contentWindow) {
    const error =
      typeof event.data?.fault === 'string' ? 'Script error · ' + event.data.fault.slice(0, 200) : ''
    if (closeEcho) return
    if (tab === 'Preview' && event.data?.echo && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      const state = lineage(event.data.echo)
      if (!r || !state) return
      // The frame can suggest a melody. Only an explicit tap in the host
      // studio can start a microphone or choose a file.
      const sessionClose = openEcho({
        song: state.song,
        onClose: () => {
          closeEcho = undefined
        },
        onPlant: async (song) => {
          const html = await readStarter('orpheus')
          if (!html || closeEcho !== sessionClose || byId(location.hash.split('/')[1]) !== r)
            throw Error()
          const child = forkVersion(r)
          child.title = 'Echo · A tree from a melody'
          child.prompt = 'Grow a tree from these 48 musical steps.'
          child.engine = 'Echo'
          child.checks = fixtures.orpheus
          child.code = groveCopy(html, { season: 1, song })
          if (!child.code) throw Error()
          playCopy(child)
        },
      })
      closeEcho = sessionClose
      return
    }
    if (tab === 'Preview' && event.data?.orpheus && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      const state = lineage(event.data.orpheus)
      if (!r || !state) return
      return keepGrove(r, state)
    }
    if (tab === 'Preview' && event.data?.nereid && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      const score = readScore(event.data.nereid)
      if (!r || !score) return
      return keepPond(r, score)
    }
    if (tab === 'Preview' && event.data?.amphion && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      const score = readScore(event.data.amphion)
      if (!r || !score) return
      return keepCity(r, score)
    }
    if (tab === 'Preview' && event.data?.physis && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      const seed = readSeed(event.data.physis)
      if (!r || !seed) return
      return keepTree(r, seed)
    }
    if (tab === 'Preview' && event.data?.vesper && !dialog.open) {
      const r = byId(location.hash.split('/')[1])
      if (!r) return
      const score = readScore(event.data.vesper)
      const code = scoredCopy(r.code, score)
      if (!code) return notify('Could not read this musical score.')
      const music = phrase(score)
      const duration = (music.chords.length / 3).toFixed(2)
      const detail = music.limited
        ? 'Excerpt'
        : music.loop === undefined
          ? 'One phrase'
          : music.loop === 0
            ? 'One loop'
            : 'Introduction and one loop'
      modal(
        'Keep this composition?',
        `<p>Save the current threads and timing in a new HTML fork. Your original stays in History. Playback starts muted.</p>
        <button id="save-score" class="primary">Save &amp; play fork</button>
        <button id="to-city" class="accent">Build city</button>
        <button class="accent" id="to-pond">Open in Nereid</button>
    <button class="accent" id="to-grove">Grow in Orpheus</button>
        <p>${detail} · ${duration} s · 90 BPM. MIDI saves the notes and timing for a music editor.</p>
        <button id="save-midi" class="accent">${icon('download')} Download MIDI</button>`,
      )
      $('#save-midi').onclick = () => download(midi(music), 'Vesper.mid', 'audio/midi')
      function saveScore() {
        const copy = forkVersion(r)
        copy.title =
          'Vesper · ' + new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
        copy.engine = 'Hand-drawn'
        copy.prompt = 'Play my score with ' + score.edges.length + ' threads.'
        copy.code = code
        return copy
      }
      $('#save-score').onclick = () => playCopy(saveScore())
      translateButton('#to-city', r, saveScore(), score, 'amphion')
      translateButton('#to-pond', r, saveScore(), score, 'nereid')
      translateButton('#to-grove', r, saveScore(), score, 'orpheus')
      return
    }
    if (tab === 'Preview' && error) {
      $('#result').textContent = error
      return
    }
    if (tab !== 'Checks' || $('#result').textContent !== 'Running checks…') return
    const r = byId(location.hash.split('/')[1])
    if (!r || (!error && typeof event.data?.check !== 'string')) return
    r.check = error ? 'Failed · ' + error : event.data.check.slice(0, 240)
    record(r, r.check.startsWith('Passed ·') ? 'pass' : 'fail')
    $('#result').textContent = r.check
    updateBadge(r)
    persist()
  }
})
render()

// The plant survives translation into a musical score as its own parent in History.
function plant(r, seed, source) {
  const code = seededCopy(source, seed)
  if (!code) return
  const copy = forkVersion(r)
  copy.code = code
  copy.checks = fixtures.physis
  copy.title = 'Physis · Generation ' + (seed.age + 1)
  copy.prompt = 'Continue growing the crown and roots from my original stroke.'
  copy.engine = 'Hand-drawn'
  return copy
}
function keepTree(r, seed) {
  const copy = plant(r, seed, r.code)
  if (!copy) return notify('Could not find the Physis seed in this draft.')
  const tree = grow(seed),
    song = bloomScore(tree)
  const name = 'Physis-' + (seed.age + 1)
  modal(
    'Keep generation ' + (seed.age + 1) + '?',
    `<p>Keep the stroke, the tree and its current balance of light and water in a new version.</p>
    <button class="primary" id="save-tree">Save &amp; play fork</button>
    <p>Carry the rhythm of the branches and roots into Vesper. Or hear it in the city of Amphion or the pond of Nereid. Both versions appear in History.</p>
    <button class="primary" id="to-vesper">Open in Vesper</button>
    <button class="accent" id="to-city">Build city</button>
    <button class="accent" id="to-pond">Open in Nereid</button>
    <button class="accent" id="to-grove">Grow in Orpheus</button>
    <p>Take the drawing or its music with you.</p>
    <button class="accent" id="save-print">${icon('download')} Print SVG</button>
    <button class="accent" id="save-midi">${icon('download')} MIDI</button>`,
  )
  $('#save-print').onclick = () => download(treePrint(tree), name + '.svg', 'image/svg+xml')
  $('#save-midi').onclick = () => download(midi(phrase(song)), name + '.mid', 'audio/midi')
  $('#save-tree').onclick = () => {
    playOnOpen = copy.id
    openFork(copy)
  }
  translateButton('#to-vesper', r, copy, song, 'vesper')
  translateButton('#to-city', r, copy, song, 'amphion')
  translateButton('#to-pond', r, copy, song, 'nereid')
  translateButton('#to-grove', r, copy, song, 'orpheus')
}
function playCopy(copy) {
  playOnOpen = copy.id
  openFork(copy)
}

// Cross from one instrument into a fresh trusted template with numeric data.
// Save the exact live state as the parent, even if the draft has older music.
function translateButton(selector, r, copy, song, target) {
  const open = $(selector)
  open.onclick = async () => {
    open.disabled = true
    const html = await readStarter(target)
    open.disabled = false
    if (!html || !open.isConnected || !dialog.open || byId(location.hash.split('/')[1]) !== r) return
    const [title, translate, prompt] = {
      orpheus: [
        'Orpheus',
        (html, score) => groveCopy(html, { season: 1, song: listenTo(score) }),
        'Grow a new tree with the first 48 steps of my song.',
      ],
      physis: ['Physis', seededCopy, 'Grow the stroke that my song drew.'],
      amphion: ['Amphion', cityCopy, 'Build an arcade for each thread in my score.'],
      nereid: ['Nereid', pondCopy, 'Write my music into the scales of eight koi.'],
      vesper: ['Vesper', scoredCopy, 'Play the notes and delays of my saved composition.'],
    }[target]
    const code = translate(html, song)
    if (!code) return notify('Could not read this composition.')
    record(copy, 'draft')
    runs.unshift(copy)
    const child = forkVersion(copy)
    child.title = (title + ' · ' + copy.title).slice(0, 80)
    child.prompt = prompt
    child.code = code
    child.checks = fixtures[target]
    child.engine = 'Hand-drawn'
    playCopy(child)
  }
}
function keepCity(r, score) {
  const code = cityCopy(r.code, score)
  if (!code) return notify('Could not find an Amphion score in this draft.')
  const copy = forkVersion(r)
  copy.code = code
  copy.title = 'Amphion · ' + score.edges.length + (score.edges.length === 1 ? ' bridge' : ' bridges')
  copy.engine = 'Hand-drawn'
  copy.prompt = 'Play my city from its starting bell.'
  modal(
    'Keep the city?',
    `<p>Save an editable copy or take its timing back to the flowers of Vesper.</p>
 <button class="primary" id="save-city">Save &amp; play fork</button>
 <button class="accent" id="to-vesper">Open in Vesper</button>
 <button class="accent" id="to-pond">Open in Nereid</button>
    <button class="accent" id="to-grove">Grow in Orpheus</button>
 <p>The colored rim of the rose stores the city. In Amphion, choose Rose → Read art to play it again.</p>
 <button class="accent" id="save-rose">${icon('download')} Rose SVG</button>
 <button class="accent" id="save-midi">${icon('download')} MIDI</button>
 <p>Run the program with Node 24 to print the same window.</p>
 <button class="accent" id="save-js">${icon('download')} Amphion.mjs</button>`,
  )
  $('#save-city').onclick = () => playCopy(copy)
  translateButton('#to-vesper', r, copy, score, 'vesper')
  translateButton('#to-pond', r, copy, score, 'nereid')
  translateButton('#to-grove', r, copy, score, 'orpheus')
  $('#save-rose').onclick = () => download(glassOf(score), 'Rose.svg', 'image/svg+xml')
  $('#save-midi').onclick = () => download(midi(phrase(score)), 'Amphion.mid', 'audio/midi')
  $('#save-js').onclick = () => download(cityProgram(score), 'Amphion.mjs', 'text/javascript')
}
function keepPond(r, score) {
  const code = pondCopy(r.code, score)
  if (!code) return notify('Could not find a pond in this draft.')
  const copy = forkVersion(r)
  copy.code = code
  copy.title = 'Nereid · ' + score.edges.length + (score.edges.length === 1 ? ' thread' : ' threads')
  copy.engine = 'Hand-drawn'
  copy.prompt = 'Play the song in the koi scales.'
  modal(
    'Keep this pond?',
    `<p>Save the live score in a new fork. Carry it into a city or a garden.</p>
    <button class="primary" id="save-pond">Save &amp; play fork</button>
    <button class="accent" id="to-city">Build city</button>
    <button class="accent" id="to-vesper">Open in Vesper</button>
    <button class="accent" id="to-grove">Grow in Orpheus</button>
    <p>Choose Read art in Nereid or Amphion to hear the picture again.</p>
    <button class="accent" id="save-print">${icon('download')} Tide print PNG</button>
    <button class="accent" id="save-midi">${icon('download')} MIDI</button>`,
  )
  $('#save-pond').onclick = () => playCopy(copy)
  translateButton('#to-grove', r, copy, score, 'orpheus')
  translateButton('#to-city', r, copy, score, 'amphion')
  translateButton('#to-vesper', r, copy, score, 'vesper')
  $('#save-print').onclick = () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1600
    imprint(canvas.getContext('2d'), score, canvas.width)
    canvas.toBlob((blob) => blob && download(blob, 'Nereid.png', 'image/png'))
  }
  $('#save-midi').onclick = () => download(midi(phrase(score)), 'Nereid.mid', 'audio/midi')
}
function keepGrove(r, state) {
  const code = groveCopy(r.code, state)
  if (!code) return notify('Could not find an Orpheus seed in this draft.')
  const copy = forkVersion(r)
  copy.code = code
  copy.title = 'Orpheus · Season ' + state.season
  copy.engine = 'Hand-drawn'
  copy.prompt = 'Grow the tree and let its next song take root.'
  const season = germinate(state.song),
    name = 'Orpheus-' + state.season
  modal(
    'Keep season ' + state.season + '?',
    `<p>Keep the current song or explore the tree it grew.</p>
    <button class="primary" id="save-orchard">Save &amp; play fork</button>
    <button class="accent" id="to-physis">Tree in Physis</button>
    <p>Carry its offspring into another instrument.</p>
    <button class="accent" id="to-pond">Open in Nereid</button>
    <button class="accent" id="to-city">Build city</button>
    <button class="accent" id="to-vesper">Open in Vesper</button>
    <p>This picture contains both generations. Orpheus reads the parent. Nereid and Amphion hear its child.</p>
    <button class="accent" id="save-print">${icon('download')} Tree ring PNG</button>
    <button class="accent" id="save-map">${icon('download')} Cycle map PNG</button>
    <button class="accent" id="save-midi">${icon('download')} This MIDI</button>
    <button class="accent" id="save-child">${icon('download')} Next MIDI</button>`,
  )
  $('#save-orchard').onclick = () => playCopy(copy)
  translateButton('#to-physis', r, copy, season.tree.seed, 'physis')
  translateButton('#to-pond', r, copy, season.fruit, 'nereid')
  translateButton('#to-city', r, copy, season.fruit, 'amphion')
  translateButton('#to-vesper', r, copy, season.fruit, 'vesper')
  $('#save-print').onclick = () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1600
    treeRing(canvas.getContext('2d'), season, canvas.width)
    canvas.toBlob((blob) => blob && download(blob, name + '.png', 'image/png'))
  }
  $('#save-midi').onclick = () => download(midi({ chords: state.song }), name + '.mid', 'audio/midi')
  const saveMap = $('#save-map')
  saveMap.onclick = async () => {
    saveMap.disabled = true
    const label = saveMap.innerHTML
    saveMap.textContent = 'Following the song…'
    const blob = await mapPng(state)
    if (!dialog.open || !saveMap.isConnected) return
    if (!blob) {
      saveMap.textContent = 'No return in 512 seasons'
      return
    }
    download(blob, name + '-cycle.png', 'image/png')
    saveMap.innerHTML = label
    saveMap.disabled = false
  }
  $('#save-child').onclick = () =>
    download(midi({ chords: listenTo(season.fruit) }), name + '-child.mid', 'audio/midi')
}
