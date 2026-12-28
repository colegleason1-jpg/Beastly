import { generations, germinate } from './orpheus.js'
import { horizon, canopy, gardenPlan, treeRing } from './orpheus-art.js'

// One central, readable tree stores the complete orbit. The portraits are
// a clockwise index. Space out the examples if the orbit is very long.
export function cycleAtlas(c, size, route, first) {
  const { songs, entry, period } = route
  if (period == null) return
  const count = Math.min(32, period),
    r = Math.min(79, 1460 / count)
  const gold = '#ffca69',
    white = '#fff2c6',
    ink = '#061428'
  const turn = Math.PI * 2
  c.save()
  c.scale(size / 1200, size / 1200)
  c.translate(600, 600)
  const sky = c.createRadialGradient(0, 0, 120, 0, 0, 830)
  sky.addColorStop(0, '#563249')
  sky.addColorStop(0.4, '#143455')
  sky.addColorStop(0.83, '#071631')
  sky.addColorStop(1, '#031524')
  c.fillStyle = sky
  c.fillRect(-600, -600, 1200, 1200)
  function circle(x, y, R, f, s, w = 1) {
    c.beginPath()
    c.arc(x, y, R, 0, turn)
    if (f) {
      c.fillStyle = f
      c.fill()
    }
    if (s) {
      c.strokeStyle = s
      c.lineWidth = w
      c.stroke()
    }
  }
  function star(x, y, R) {
    c.fillStyle = white
    c.beginPath()
    c.moveTo(x - R * 0.8, y)
    c.quadraticCurveTo(x, y, x, y - R)
    c.quadraticCurveTo(x, y, x + R * 0.8, y)
    c.quadraticCurveTo(x, y, x, y + R)
    c.quadraticCurveTo(x, y, x - R * 0.8, y)
    c.fill()
  }
  function label(s, x, y, font, hue = white) {
    c.fillStyle = hue
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(s, x, y)
  }
  for (let j = 0; j < 1450; j++) {
    const x = 589 * Math.sin(13.62 * j),
      y = 589 * Math.cos(831.8 * j)
    circle(x, y, 1 + 0.66 * Math.sin(j), j % 4 ? '#75bad07d' : '#fdd98896')
    if (j % 19 === 0) star(x, y, 4)
  }
  c.strokeStyle = '#f8bd6999'
  c.lineWidth = 1.4
  for (const v of [9, 16]) c.strokeRect(v - 600, v - 600, 1200 - 2 * v, 1200 - 2 * v)
  for (const a of [302, 308, 318, 385, 393, 488, 490, 580])
    circle(0, 0, a, null, a === 302 ? white : gold, a === 302 ? 2 : 0.85)
  for (let j = 0; j < 144; j++) {
    c.rotate(turn / 144)
    c.beginPath()
    c.moveTo(0, -318)
    c.quadraticCurveTo(67, -367, 0, -385)
    c.quadraticCurveTo(-33, -342, 0, -318)
    c.lineWidth = 0.84
    c.strokeStyle = j % 3 ? '#ffd6799c' : '#f9b25c'
    c.stroke()
    if (j % 3 === 0) star(0, -312, 6)
    if (j % 6 === 0) star(0, -389, 8)
  }
  // Keep an ink gap on both sides of the gold contour for registration.
  circle(0, 0, 300, ink)
  c.save()
  c.beginPath()
  c.arc(0, 0, 298, 0, turn)
  c.clip()
  c.translate(-300, -300)
  treeRing(c, germinate(songs[entry]), 600)
  c.restore()
  const portraits = []
  for (let j = 0; j < count; j++) {
    const a = (turn * j) / count,
      offset = Math.floor((period * j) / count)
    const x = 490 * Math.sin(a),
      y = -490 * Math.cos(a)
    portraits.push({ x, y, r, offset })
    c.save()
    c.translate(x, y)
    circle(0, 0, r + 5, '#171830', j ? gold : white, j ? 1.3 : 3)
    circle(0, 0, r, null, white, 2.7)
    c.clip()
    c.scale(r / 545, r / 545)
    horizon(c, 1120, 1120)
    canopy(c, gardenPlan(germinate(songs[entry + offset]).tree))
    c.restore()
    const u = 405 * Math.sin(a),
      v = -405 * Math.cos(a)
    circle(u, v, 15, ink, gold, 1)
    label(String(first + entry + offset), u, v, '15px Georgia,serif')
  }
  label('Orpheus', 129 - 600, -530, 'italic 48px Georgia,serif')
  label('S A T U R N ’ S   R E T U R N', 129 - 600, -485, '12px system-ui', gold)
  label(String(period), 487, 493, 'italic 55px Georgia,serif', gold)
  label(period === 1 ? 'S E A S O N' : 'S E A S O N S', 487, 545, '14px system-ui')
  for (const s of [-1, 1]) {
    c.save()
    c.translate(514 * s, -514 * s)
    c.rotate(-0.31)
    for (let j = 0; j < 4; j++) circle(0, 0, 43 + j * 4, null, gold, 0.8)
    circle(0, 0, 34, '#faad4e', white, 2)
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      c.ellipse(0, 0, 65 + j * 4, 9 + j, 0, 0, turn)
      c.strokeStyle = white
      c.lineWidth = 1.4
      c.stroke()
    }
    c.restore()
  }
  c.restore()
  return portraits
}

export async function mapPng(state) {
  const route = generations(state.song)
  let step
  do {
    const end = performance.now() + 12
    do {
      step = route.next()
    } while (!step.done && performance.now() < end)
    if (!step.done) await new Promise((resolve) => setTimeout(resolve, 0))
  } while (!step.done)
  if (!step.value.period) return
  const cv = document.createElement('canvas')
  cv.width = cv.height = 2400
  cycleAtlas(cv.getContext('2d'), cv.width, step.value, state.season)
  return new Promise((resolve) => cv.toBlob(resolve))
}
