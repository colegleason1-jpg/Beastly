import { motionProbe } from './motion.js'
export const fixtures = {
  orpheus:
    'click #next\nexpect #era | SEASON\nclick #undo\nexpect #hint | Restored season\nclick #edit\nexpect #page | Steps\nclick #third\nclick #grow\nexpect #hint | Planted',
  nereid:
    'click #print\nequals #print | Swim\nexpect #hint | × 4\nclick #print\nexpect #hint | Draw through\nexpect #stats | 8 koi',
  amphion:
    'click #reset\nclick #rose\nexpect #rose-view title | Amphion\nclick #code\nexpect #program | export function play\nclick #map\nexpect #stats | BELLS',
  physis:
    'click #restore\nequals #generation | GENERATION 1\nclick #next\nequals #generation | GENERATION 2\nclick #undo\nequals #generation | GENERATION 1',
  vesper:
    'click #clear\nequals #count | 0 threads\nclick #undo\nclick #cut\nexpect #hint | cut it\nclick #reset\nexpect #hint | Draw between',
  thread:
    'equals #note | Touch the sun\nclick #sun\nexpect #note | Draw a flight path\nclick #reset\nequals #note | Touch the sun',
  aurelia:
    'expect #formula | Pink\nclick #disturb\nexpect #caption | 1 impulse\nclick #brown\nexpect #formula | Brown\nclick #white\nexpect #formula | White\nclick #reset\nexpect #caption | Drag',
  monsoon: 'equals #count | 3\nclick #rain\nequals #count | 4\nclick #reset\nequals #count | 3',
  orbit:
    'click #pause\nexpect #pause | Play\ninput input | 0.75\nexpect output | 0.75 × circular\nclick #reset\nexpect output | 1.00 × circular',
  solar:
    'input input | 0\nexpect output | 10.4 kWh unmet\ninput label:last-of-type input | 0\nexpect output | 0.0 kWh unmet · 4.0 kWh remaining',
  garden: 'input label:last-of-type input | 4\nexpect output | 15 branches',
}
export function parseChecks(source) {
  const steps = source
    .trim()
    .split('\n')
    .filter((l) => l.trim())
    .map((line) => {
      const parts = /^(click|input|expect|equals)\s+([^|]+?)(?:\s*\|\s*(.+))?$/.exec(line.trim())
      if (!parts || (parts[1] === 'click') !== (parts[3] === undefined))
        throw Error('Invalid check: ' + line)
      return parts.slice(1)
    })
  if (!steps.some((s) => s[0] === 'expect' || s[0] === 'equals'))
    throw Error('Add at least one expect or equals line.')
  return steps
}

// Serialized into a fresh, opaque-origin frame. Checks never run in the host DOM.
function probe(steps) {
  // Observe errors from the first script in the draft, before checking any selectors.
  const report = (message) => parent.postMessage({ fault: String(message).slice(0, 200) }, '*')
  window.addEventListener('error', (e) => report(e.message))
  window.addEventListener('unhandledrejection', (e) => report(e.reason))
  if (!steps) return
  window.addEventListener('load', async () => {
    let step
    try {
      for (step of steps) {
        const [action, selector, value] = step
        const el = document.querySelector(selector)
        if (!el) throw Error('No matching element')
        if (action === 'click') el.click()
        if (action === 'input') {
          el.value = value
          for (const type of ['input', 'change']) el.dispatchEvent(new Event(type, { bubbles: true }))
        }
        if (action === 'expect' || action === 'equals') {
          const actual = (el.innerText ?? el.textContent).trim()
          const ok = action === 'equals' ? actual === value : actual.includes(value)
          if (!ok) throw Error('Found “' + actual.slice(0, 60) + '”')
        }
        await new Promise((r) => setTimeout(r, 80))
      }
      parent.postMessage({ check: 'Passed · ' + steps.length + ' steps' }, '*')
    } catch (e) {
      parent.postMessage({ check: 'Failed · ' + step.join(' ') + ' · ' + e.message }, '*')
    }
  })
}
export function frameSource(html, steps) {
  const policy =
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'"
  const test =
    '<script>(' + probe + ')(' + JSON.stringify(steps ?? null).replaceAll('<', '\\u003c') + ')</script>'
  return (
    '<!doctype html><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '">' +
    test +
    (steps ? '' : motionProbe()) +
    html
  )
}

// Convert a failed contract to an editable brief. The original checks remain in the browser.
export function repairBrief(report, checks) {
  const lines = parseChecks(checks).map(([action, selector, value]) => {
    const el =
      selector.startsWith('#') && /^#[\w-]+$/.test(selector)
        ? 'the element with id ' + selector.slice(1)
        : 'the element matching ' + selector
    if (action === 'click') return 'Click ' + el + '.'
    if (action === 'input') return 'Set ' + el + ' to ' + JSON.stringify(value) + '.'
    return (
      'The text of ' +
      el +
      (action === 'equals' ? ' must equal ' : ' must include ') +
      JSON.stringify(value) +
      '.'
    )
  })
  return [
    'Repair the supplied HTML. Keep the design and working behavior. Return one complete working HTML document.',
    'Last browser result: ' + report,
    'The following must happen in order:',
    ...lines,
  ]
    .join('\n')
    .slice(0, 6000)
}
