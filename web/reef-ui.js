import { source, grow, variants, duration, removePane, shapes } from './engines/reef.js'
import { renderReef, seascape, dyes } from './engines/reef-art.js'

const layout = `<style>
:host{display:block;--g:#ffd18a;--ink:#060b17;--a:#8be7da;--soft:#b3c5d6;--line:#d1e9ff2c;color:var(--cream,#fff3dc);font:15px/1.5 system-ui,sans-serif}
*{box-sizing:border-box} [hidden]{display:none!important}
section{max-width:1520px;margin:auto;width:93%}
button,select{color:inherit;border:1px solid var(--line);background:#111c2d;border-radius:7px;padding:10px 14px;font:500 14px/1.4 system-ui;min-height:41px;cursor:pointer}
button:hover,select:hover,button:focus-visible{color:var(--g);border-color:var(--g)}
button:disabled{opacity:.5;cursor:default}
header,.row,.tools,footer,.legend,.trace{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
header,.row,.legend,footer{justify-content:space-between}
header{padding:19px 0;border-bottom:1px solid var(--line)}
#exit{border:none;padding-left:0;background:transparent;color:var(--soft)}
h1,h2,h3{font:normal 42px/1.08 Georgia,serif;letter-spacing:-.04em;margin:0}
h2{font-size:clamp(31px,2.8vw,45px);margin:11px 0 17px}
h3{font-size:27px;margin-top:19px}
p{color:var(--soft);margin:8px 0 16px}
small{display:block;text-transform:uppercase;letter-spacing:.14em;font-size:11px;line-height:1.5;color:var(--g)}
#fork{color:#171515;background:var(--g);border:none;width:100%;font-size:15px}
#fork:hover{background:#ffe4b7}
#fork[aria-pressed=true]{background:var(--a)}
#lens{color:var(--a)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(344px,31%);gap:clamp(22px,3.2vw,54px);align-items:center;margin:24px 0}
.ocean{position:relative}
canvas{width:100%;height:auto;display:block;border-radius:14px;border:1px solid var(--line)}
#sector{position:absolute;left:16px;top:14px;color:var(--soft);font-size:11px;letter-spacing:.13em;text-transform:uppercase}
#stamp{position:absolute;bottom:12px;left:16px;letter-spacing:.11em;text-transform:uppercase;color:var(--cream);font-size:11px;text-shadow:1px 2px 4px #051019;background:#0910229c;padding:3px 6px;border-radius:5px}
.legend{font-size:13px;color:var(--soft);padding:15px 0 8px}
.legend i{display:inline-block;background:var(--color);width:9px;height:9px;border-radius:50%;margin-right:6px}
.legend b{color:var(--cream);margin-right:4px;font-size:16px;font-weight:500;font-variant-numeric:tabular-nums}
.interact{padding:12px 0 0}
#clock{font-variant-numeric:tabular-nums;color:var(--cream);letter-spacing:.06em}
#play{color:var(--a);min-width:74px}
.track{position:relative;margin:6px 0}
svg{display:block;width:100%;height:55px}
input{position:absolute;inset:0;width:100%;height:100%;opacity:.01;margin:0;cursor:ew-resize}
.track:focus-within{outline:1px solid var(--g)}
#needle{position:absolute;top:0;bottom:0;width:2px;background:var(--cream);box-shadow:0 0 6px #fff9;pointer-events:none}
#needle:after{content:'';position:absolute;width:10px;height:10px;background:var(--cream);border-radius:50%;left:-4px;top:-2px}
#forkstats{border-top:1px solid var(--line);padding-top:17px;margin-top:20px}
.life{color:var(--soft);font-size:13px;margin:14px 0}
.life b{color:var(--cream);font-weight:500;font-variant-numeric:tabular-nums}
.life .strip{height:6px;width:100%;border-radius:4px;background:#182437;margin-top:6px}
.strip div{border-radius:4px;height:100%}
#caption{font-size:13px}
.trace{gap:5px;margin:13px 0;flex-wrap:wrap}
.trace button{width:35px;padding:0;font-size:13px;min-height:35px;border-radius:50%;color:var(--a);background:#0c2631;border:1px solid #69dec866}
.trace button.sail{color:var(--g);border-color:#e3b776a6;background:#37261a}
.trace button[aria-pressed=true]{box-shadow:0 0 0 2px var(--cream)}
.trace button.absent{text-decoration:line-through;opacity:.48}
#method,footer,#hint{font-size:13px;color:var(--soft)}
footer{border-top:1px solid var(--line);padding:17px 0 25px;align-items:baseline}
#about{background:none;border:0;color:var(--g);padding-left:0}
dialog{background:#0a1625;border:1px solid var(--line);border-radius:14px;padding:20px;width:min(660px,94vw);max-height:90dvh;overflow:auto;color:inherit}
dialog::backdrop{background:#030713db;backdrop-filter:blur(8px)}
dialog p{font-size:14px}
table{width:100%;font-size:13px;text-align:right;font-variant-numeric:tabular-nums;border-collapse:collapse}
th,td{padding:9px 3px;border-bottom:1px solid var(--line)}
th{font-weight:500;color:var(--g)}
th:first-child,td:first-child{text-align:left}
#mode{color:var(--g)}
@media(max-width:960px){.grid{grid-template-columns:1fr;gap:20px}section{max-width:760px}.tools{gap:6px}.legend{padding-bottom:0}header{gap:12px}h1{font-size:36px}.grid{margin:18px 0}.trace button{width:40px;min-height:40px}aside{border-top:1px solid var(--line);padding-top:19px}}
@media(max-width:560px){section{width:92%}header{padding:12px 0;gap:6px}h1{font-size:29px}header .tools{width:100%}header select{flex:1;min-width:0}button,select{font-size:12px;padding:8px;min-height:38px}.legend{gap:5px;font-size:11px;padding-top:8px}.legend b{font-size:13px;margin-right:2px}.legend i{width:7px;height:7px;margin-right:3px}#sector{left:9px;top:9px;font-size:9px}#stamp{bottom:5px;left:6px;font-size:9px}svg{height:38px}#play{min-width:54px}#clock{font-size:10px}.interact{padding-top:5px}#caption{margin-bottom:8px}dialog{padding:12px}th,td{font-size:11px}.grid{gap:12px;margin:12px 0}aside{padding-top:12px}#hint{font-size:11px}.trace{gap:5px;flex-wrap:wrap}.trace button{width:34px;min-height:34px}footer{padding-top:6px}}
</style>
<section>
<header><button id="exit">← Galaxy</button><h1>The Glass Reef</h1><div class="tools"><select id="which" aria-label="Source planet"></select><select id="mode" aria-label="Laws of the reef"></select><button id="lens">Compare</button></div></header>
<div class="grid">
<div><div class="ocean"><canvas width="1440" height="864" aria-label="A luminous reef. Each shard is one surviving pane. Gold sails collect direct light. Smaller forms live on scattered light."></canvas><span id="sector"></span><span id="stamp"></span></div>
<div class="legend"><span><i style="--color:#ffd18a"></i><b id="open"></b>Open</span><span><i style="--color:#78efdb"></i><b id="folded"></b>Folded</span><span><i style="--color:#c5afff"></i><b id="lost"></b>Lost sail</span><span><b id="glass"></b>Panes</span></div>
<div class="interact"><div class="track"><svg id="chart" viewBox="0 0 720 55" preserveAspectRatio="none" role="img" aria-label="Share of each form across generations"></svg><div id="needle"></div><input type="range" id="when" min="0" max="120" aria-label="Generation"></div>
<div class="row"><div class="tools"><button id="play">Play</button><button id="prev" aria-label="Previous generation">←</button><button id="next" aria-label="Next generation">→</button></div><small id="clock"></small></div></div>
</div>
<aside><small id="tag"></small><h2 id="headline"></h2><p id="story"></p>
<div id="case"><small id="lineTitle"></small><div class="trace" id="line"></div><p id="caption"></p>
<button id="fork" aria-pressed="false">Remove one pane</button>
<div id="forkstats"><small>Last generation seen in this family</small><div id="spans"></div><div id="hint"></div></div>
</div>
<div id="other" hidden></div>
</aside></div>
<footer><button id="about">How the reef works</button><span id="method"></span></footer>
<dialog id="dialog"><div class="row"><small id="info"></small><button id="dismiss">Close</button></div>
<h3>Who can live in the light?</h3>
<p>Every living body on the source planet starts a new family with an open sail. Each inherits a position and a tint derived from the original body’s location and planning weight. These are separate trials. They leave your galaxy intact.</p>
<div id="table"></div>
<p>Counts are living bodies at generation 120. A return is a birth with an open sail after three or more consecutive folded generations in its direct ancestry. Returns are counted over the whole run.</p>
<p id="rivals"></p>
<p><b>Open sails</b> split the direct light at their site and leave panes of glass for seven generations. The glass redirects light into a shared pool. <b>Folded</b> bodies live on this scattered light and keep the sail pattern. <b>Lost sail</b> bodies cost a little less and can never reopen.</p>
<p>Changes happen at birth. An open sail may fold. A folded one may reopen or lose its pattern. A poor harvest changes how many children a body can have. It never triggers a particular change.</p>
<p><b>No glass</b> removes all panes. <b>No reopening</b> prevents a folded sail from opening. <b>Always open</b> forbids folding. All runs share the same waves of light and use the same draws for matching branches.</p>
<p>The circle follows one direct line. Its two bars include the entire founding family, even distant siblings. The replay removes only the highlighted ancestor’s pane before a particular harvest. All competitors can react to the change. A family still present at generation 120 may live longer.</p>
</dialog>
</section>`

const showNumber = (n) => n.toLocaleString('en-US')
export function mountReef(host, galaxy, index, exit) {
  const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' })
  shadow.innerHTML = layout
  const $ = (id) => shadow.getElementById(id)
  const put = (id, s) => ($(id).textContent = s)
  const canvas = shadow.querySelector('canvas'),
    c = canvas.getContext('2d')
  const background = document.createElement('canvas')
  background.width = canvas.width
  background.height = canvas.height
  let model,
    run,
    trial,
    paired,
    frame = 0,
    erased = false,
    timer,
    buttons = []
  $('when').max = duration
  for (const [i] of galaxy.worlds.entries())
    $('which').add(new Option('Planet ' + String(i + 1).padStart(2, '0'), i))
  $('which').selectedIndex = index
  for (const v of variants) $('mode').add(new Option(v.name, v.key))
  function stop() {
    clearInterval(timer)
    timer = null
    put('play', 'Play')
  }
  function start() {
    if (timer) {
      stop()
      return
    }
    if (frame === duration) draw(0)
    put('play', 'Pause')
    timer = setInterval(() => {
      if (document.hidden) return
      draw(frame + 1)
      if (frame === duration) stop()
    }, 440)
  }
  function chart() {
    const paths = dyes.map((d, i) =>
      run.frames
        .map((f) => {
          const sum = f.n.slice(0, i + 1).reduce((a, b) => a + b, 0)
          return (
            (720 * f.g) / duration + ',' + (55 - (54 * sum) / Math.max(1, f.group.length)).toFixed(2)
          )
        })
        .join(' '),
    )
    $('chart').innerHTML = paths
      .map((p, i) => '<polygon points="0,55 ' + p + ' 720,55" fill="' + dyes[i] + '" opacity=".95"/>')
      .reverse()
      .join('')
  }
  function draw(gen) {
    frame = Math.max(0, Math.min(duration, gen))
    const f = run.frames[frame]
    $('when').value = frame
    $('needle').style.left = (100 * frame) / duration + '%'
    put('clock', 'Generation ' + frame + ' / ' + duration)
    ;['open', 'folded', 'lost'].forEach((id, i) => put(id, f.n[i]))
    put('glass', f.panes)
    const w = trial.witness
    const current = paired?.path.find((a) => a.gen === frame)
    const missing = erased && frame > w.gen
    const hit = missing ? null : current
    for (const [button, a] of buttons) {
      button.setAttribute('aria-pressed', String(a.gen === frame))
      button.classList.toggle('absent', erased && a.gen > w.gen)
    }
    const family = paired?.family
    const n = family === undefined ? 0 : f.group.filter((id) => run.people[id].family === family).length
    put(
      'stamp',
      !f.group.length
        ? 'Silent reef'
        : family === undefined
          ? 'All families'
          : n + ' living in family ' + family,
    )
    put(
      'sector',
      'Sky ' +
        model.seed +
        '  /  ' +
        (erased && frame >= w.gen ? 'Pane removed' : $('mode').selectedOptions[0].text),
    )
    $('prev').disabled = frame === 0
    $('next').disabled = frame === duration
    renderReef(c, run, frame, { background, focus: hit?.id, maker: w?.maker })
  }
  function jump(n) {
    stop()
    draw(n)
  }
  function describe() {
    const w = trial.witness
    $('case').hidden = !paired
    $('other').hidden = !!paired
    if (!paired) {
      const r = run.report
      put('tag', 'Alternate history')
      put(
        'headline',
        !model.founders.length
          ? 'No founding bodies'
          : {
              clear: 'Light passes through',
              sealed: 'A fold that cannot reopen',
              fixed: 'Every sail stays open',
            }[run.mode] || 'No crossing observed',
      )
      put(
        'story',
        !model.founders.length
          ? 'This planet had no living bodies when the reef was opened. Choose an inhabited planet or return to the galaxy and advance its clock.'
          : 'Over ' +
              duration +
              ' generations, ' +
              showNumber(r.folded) +
              ' births folded an open sail. ' +
              showNumber(r.reopened) +
              ' reopened one and ' +
              showNumber(r.lost) +
              ' lost the pattern permanently.',
      )
      put(
        'other',
        !model.founders.length
          ? ''
          : 'The last generation has ' +
              run.frames.at(-1).group.length +
              ' living bodies. Choose Compare to see all four histories.',
      )
      return
    }
    const first = paired.path[0],
      folds = paired.path.length - 2
    put('tag', 'Family ' + paired.family + '   /   Site ' + (w.at + 1))
    put('headline', erased ? 'One branch disappears' : 'A sail returns after ' + folds + ' generations')
    put(
      'story',
      erased
        ? 'We removed the ancestor’s pane just before the harvest in generation ' +
            w.gen +
            '. The folded body’s brood fell from ' +
            w.withPane +
            ' to ' +
            w.withoutPane +
            '. The branch that would have reopened the sail never formed.'
        : 'A pane left by an ancestor scattered light. One folded descendant’s brood grew from ' +
            w.withoutPane +
            ' to ' +
            w.withPane +
            '. The extra branch opened a sail again in generation ' +
            w.returned +
            '.',
    )
    put('lineTitle', 'Direct line   /   Select a generation')
    buttons = []
    $('line').replaceChildren()
    for (const a of paired.path) {
      const b = document.createElement('button')
      b.textContent = a.gen
      b.setAttribute('aria-label', 'Generation ' + a.gen + ' · ' + shapes[a.form])
      if (a.form === 0) b.className = 'sail'
      b.onclick = () => jump(a.gen)
      $('line').append(b)
      buttons.push([b, a])
    }
    put(
      'caption',
      erased
        ? 'Crossed numbers show the missing branch. Other branches of this family can still live.'
        : 'Gold marks an open sail. Mint marks a folded one. The body in generation ' +
            w.gen +
            ' used glass made in generation ' +
            first.gen +
            '.',
    )
    put('fork', erased ? 'Restore the pane' : 'Remove one pane')
    $('fork').setAttribute('aria-pressed', String(erased))
    $('spans').replaceChildren()
    for (const [title, n, hue] of [
      ['With pane', paired.lastWith, dyes[0]],
      ['Without pane', paired.lastWithout, dyes[1]],
    ]) {
      const row = document.createElement('div')
      row.className = 'life'
      row.innerHTML =
        '<div class="row"><span>' +
        title +
        '</span><b>' +
        n +
        (n === duration ? '+' : '') +
        '</b></div><div class="strip"><div style="width:' +
        (100 * n) / duration +
        '%;background:' +
        hue +
        '"></div></div>'
      $('spans').append(row)
    }
    put('hint', 'All branches count here. The observation ends at generation ' + duration + '.')
  }
  function load() {
    stop()
    model = source(galaxy.worlds[$('which').selectedIndex].sky)
    seascape(background.getContext('2d'), model.seed)
    erased = false
    trial = run = grow(model, $('mode').value)
    paired = removePane(model, trial)
    put(
      'method',
      'Independent trial from tick ' +
        showNumber(model.tick) +
        '  ·  ' +
        model.founders.length +
        ' founding bodies',
    )
    describe()
    chart()
    draw(trial.witness?.returned ?? duration)
  }
  function explain() {
    stop()
    put('info', 'Sky ' + model.seed + '   /   Matched trials')
    const table = document.createElement('table')
    const add = (items, tag = 'td') => {
      const row = table.insertRow()
      for (const item of items) {
        const cell = document.createElement(tag)
        cell.textContent = item
        row.append(cell)
      }
    }
    add(['Law', 'Open', 'Folded', 'Lost', 'Returns'], 'th')
    const rivals = []
    for (const v of variants) {
      const t = v.key === trial.mode ? trial : grow(model, v.key)
      add([v.name, ...t.frames.at(-1).n, t.report.deep])
      if (t.report.builders) rivals.push((t.report.rivals / t.report.builders).toFixed(2))
    }
    put(
      'rivals',
      rivals.length
        ? 'Across all harvests, each open sail shared its direct light with an average of ' +
            rivals[0] +
            ' other open sails in the living reef and ' +
            rivals[1] +
            ' without glass. The smaller forms share a separate pool.'
        : '',
    )
    $('table').replaceChildren(table)
    $('dialog').showModal()
    $('dialog').scrollTop = 0
  }
  $('fork').onclick = () => {
    stop()
    erased = !erased
    run = erased ? paired.alternate : trial
    describe()
    chart()
    draw(Math.max(frame, trial.witness.returned))
  }
  $('which').onchange = $('mode').onchange = load
  $('when').oninput = () => jump(+$('when').value)
  $('play').onclick = start
  $('prev').onclick = () => jump(frame - 1)
  $('next').onclick = () => jump(frame + 1)
  $('lens').onclick = $('about').onclick = explain
  $('dismiss').onclick = () => $('dialog').close()
  $('exit').onclick = () => exit($('which').selectedIndex)
  load()
  return () => {
    stop()
    shadow.replaceChildren()
  }
}
