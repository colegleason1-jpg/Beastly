// Keep the hand's pauses. Cap payload size independently of the pointer sample rate.
export function capturePath(raw) {
  const [x, y, t] = raw[0]
  const elapsed = Math.max(1, raw.at(-1)[2] - t)
  const count = Math.min(140, raw.length)
  const round = (n) => Math.round(n * 10000) / 10000
  const frames = Array.from({ length: count }, (_, i) => {
    const [a, b, time] = raw[Math.round((i * (raw.length - 1)) / (count - 1))]
    return [round(a - x), round(b - y), round((time - t) / elapsed)]
  })
  frames.at(-1)[2] = 1
  return { duration: Math.round(Math.max(850, Math.min(elapsed, 15000))), frames }
}

// This function is embedded verbatim in a standalone exported HTML fork.
function perform({ path, trigger, frames, duration }) {
  const find = (indices) => indices.reduce((node, index) => node?.children[index], document.body)
  const target = find(path)
  if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const keyframes = frames.map(([x, y, offset]) => ({
    translate: x * 100 + 'vw ' + y * 100 + 'vh',
    offset,
  }))
  let animation
  const run = () => {
    animation?.cancel()
    animation = target.animate(keyframes, {
      duration,
      iterations: trigger ? 2 : Infinity,
      direction: 'alternate',
      composite: 'add',
    })
  }
  if (!trigger) {
    run()
    return animation
  }
  const source = find(trigger)
  source?.addEventListener('click', run)
  return {
    cancel() {
      source?.removeEventListener('click', run)
      animation?.cancel()
    },
  }
}

export function withMotion(html, score) {
  const data = JSON.stringify(score).replaceAll('<', '\\u003c')
  const script =
    '\n<!-- Athanor · hand-drawn motion -->\n<script>addEventListener("load",()=>(' +
    perform +
    ')(' +
    data +
    '))</script>\n'
  const closing = /<\/body\s*>\s*(?:<\/html\s*>)?\s*$/i.exec(html)
  return closing ? html.slice(0, closing.index) + script + closing[0] : html + script
}

// Runs inside the preview, with no access to the workbench. Only numeric paths
// come back across the frame boundary. No selectors or code are interpolated.
function install(play) {
  let animation
  window.addEventListener('message', (e) => {
    if (e.source !== parent) return
    const { pick, score, cancel } = e.data || {}
    if (cancel) {
      animation?.cancel()
      return
    }
    if (score) {
      animation?.cancel()
      animation = play(score)
      return
    }
    if (!pick) return
    let node = document.elementFromPoint(innerWidth * pick.x, innerHeight * pick.y)
    if (pick.trigger) node = node?.closest('button,a,[role=button]') || node
    const path = []
    const canvas = node?.localName === 'canvas'
    while (node && node !== document.body && node.parentElement) {
      path.unshift(Array.prototype.indexOf.call(node.parentElement.children, node))
      node = node.parentElement
    }
    parent.postMessage({ picked: pick.id, path: node === document.body ? path : [], canvas }, '*')
  })
}
export function motionProbe() {
  return '<script>(' + install + ')(' + perform + ')</script>'
}

export function enableMotion(frame, save, growPath) {
  const get = (s) => document.querySelector(s)
  const button = get('#draw'),
    keep = get('#keep'),
    when = get('#when'),
    sprout = get('#grow'),
    result = get('#result')
  const stage = get('#stage'),
    launch = get('#launch'),
    expand = get('#expand')
  const send = (data) => frame.contentWindow?.postMessage(data, '*')
  let layer, score
  button.hidden = false
  keep.hidden = sprout.hidden = when.hidden = true
  function close() {
    layer?.remove()
    layer = null
    score = undefined
    when.onclick = null
    stage.closest('.panel').classList.remove('drawing')
    send({ cancel: true })
    keep.hidden = sprout.hidden = when.hidden = true
    launch.hidden = expand.hidden = false
    button.textContent = 'Draw motion'
    result.textContent = 'Running in a sandbox'
  }
  sprout.onclick = () => {
    if (score && layer && growPath)
      growPath(score.frames.map(([x, y]) => [x * layer.clientWidth, y * layer.clientHeight]))
  }
  keep.onclick = () => {
    if (score) save(score)
  }
  button.onclick = () => {
    if (layer) return close()
    stage.closest('.panel').classList.add('drawing')
    button.textContent = 'Cancel'
    expand.hidden = launch.hidden = true
    result.textContent = 'Drag from an element to draw its movement.'
    layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    layer.setAttribute('id', 'thread')
    layer.innerHTML =
      '<polyline fill="none" stroke="white" stroke-width="5"/><polyline fill="none" stroke="#e63927" stroke-width="2"/>'
    stage.append(layer)
    let raw = [],
      path,
      complete,
      pointer,
      id,
      canvas,
      selecting = false
    function replay() {
      if (!complete || !path) return
      if (!path.length) {
        result.textContent = 'Start on an element, away from the page background.'
        return
      }
      score = { path, ...capturePath(raw) }
      send({ score })
      keep.hidden = when.hidden = false
      sprout.hidden = !growPath
      when.textContent = 'Set trigger'
      result.textContent = canvas
        ? 'This moves the entire canvas.'
        : matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'Playback pauses while reduced motion is enabled.'
          : 'Looping · Set a trigger to play on tap.'
    }
    function point(e) {
      const r = layer.getBoundingClientRect()
      const x = (e.clientX - r.x) / r.width,
        y = (e.clientY - r.y) / r.height
      raw.push([x, y, e.timeStamp])
      for (const line of layer.children) {
        const pt = layer.createSVGPoint()
        pt.x = x * r.width
        pt.y = y * r.height
        line.points.appendItem(pt)
      }
    }
    function pick(x, y, trigger, done) {
      const turn = (id = Math.random())
      const listen = (event) => {
        if (event.source !== frame.contentWindow || turn !== id || event.data?.picked !== turn) return
        cleanup()
        if (!layer?.isConnected) return
        const p = event.data.path
        if (
          !Array.isArray(p) ||
          p.length > 80 ||
          !Array.from(p).every((i) => Number.isSafeInteger(i) && i >= 0)
        )
          return done([])
        done(p, event.data.canvas === true)
      }
      function cleanup() {
        clearTimeout(timeout)
        window.removeEventListener('message', listen)
      }
      window.addEventListener('message', listen)
      const timeout = setTimeout(() => {
        cleanup()
        if (turn === id && layer?.isConnected)
          result.textContent = 'Unable to select an element. Try again.'
      }, 2500)
      send({ pick: { id, x, y, trigger } })
    }
    when.onclick = () => {
      id = null
      if (selecting || score?.trigger) {
        selecting = false
        layer.style.pointerEvents = 'auto'
        layer.style.opacity = '1'
        replay()
        return
      }
      selecting = true
      send({ cancel: true })
      keep.hidden = sprout.hidden = true
      when.textContent = 'Loop instead'
      result.textContent = 'Tap the element that should start this motion.'
    }
    layer.onpointerdown = (e) => {
      if (pointer != null || !e.isPrimary || e.button !== 0) return
      if (selecting) {
        const r = layer.getBoundingClientRect()
        pick((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height, true, (trigger) => {
          if (!trigger.length) {
            result.textContent = 'Choose an element instead of the background.'
            return
          }
          selecting = false
          layer.style.pointerEvents = 'none'
          layer.style.opacity = '0'
          score = { ...score, trigger }
          send({ score })
          keep.hidden = false
          result.textContent = matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'Trigger ready · Reduced motion pauses playback.'
            : 'Tap it again to try the motion.'
        })
        return
      }
      pointer = e.pointerId
      layer.setPointerCapture(pointer)
      send({ cancel: true })
      keep.hidden = sprout.hidden = when.hidden = true
      complete = false
      path = score = undefined
      raw = []
      for (const line of layer.children) line.points.clear()
      point(e)
      result.textContent = 'Release to try this path.'
      pick(raw[0][0], raw[0][1], false, (p, isCanvas) => {
        path = p
        canvas = isCanvas
        replay()
      })
    }
    layer.onpointermove = (e) => {
      if (e.pointerId === pointer && raw.length < 4000) point(e)
    }
    layer.onpointerup = (e) => {
      if (e.pointerId !== pointer) return
      pointer = null
      point(e)
      const [x, y] = raw[0]
      if (!raw.some(([a, b]) => Math.hypot(a - x, b - y) > 0.015)) {
        result.textContent = 'Drag a little farther to draw a path.'
        return
      }
      complete = true
      replay()
    }
    layer.onpointercancel = () => {
      pointer = null
    }
  }
}
