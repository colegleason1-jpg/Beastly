import { brushO, diceO } from './orpheus-art.js'
import { size } from './aeon.js'
const tau = 2 * Math.PI,
  gold = '#ffcf80',
  cream = '#fff9d1'
export const places = Array.from({ length: size }, (_, i) => {
  const angle = (i * tau) / 24 - Math.PI / 2 + Math.floor(i / 24) * 0.126
  const r = 205 + Math.floor(i / 24) * 110
  return [500 + r * Math.cos(angle), 500 + r * Math.sin(angle)]
})
export function firmament(c) {
  const { dot, star, light, line, wash } = brushO(c),
    r = diceO(987)
  c.fillStyle = wash(0, 0, 900, 980, '#040e22', '#28164c', '#062637', '#031021')
  c.fillRect(0, 0, 1000, 1000)
  for (let n = 0; n < 4600; n++) {
    const a = r() * tau,
      d = 60 + r() * 610
    const x = 500 + d * Math.sin(a),
      y = 500 + d * Math.cos(a)
    if (n % 50 === 0) star(x, y, 4 + r() * 9)
    else dot(x, y, r() * 1.7, r() < 0.5 ? '#ffbc7eaa' : '#9ae4ffaa')
  }
  for (let i = 0; i < 900; i++) {
    const r0 = r() * 500,
      a = r0 * 0.01 + (Math.floor(r() * 3) * tau) / 3 + r() * 0.48
    light(
      500 + Math.cos(a) * r0,
      500 + Math.sin(a) * r0,
      20 + r() * 65,
      ['#33ceff0d', '#ea72df0f', '#ff81400f'][i % 3],
    )
  }
  for (const d of [127, 145, 152, 205, 259, 262, 315, 369, 372, 425, 473, 482, 494])
    dot(500, 500, d, null, '#f1be7577', 1.4)
  c.save()
  c.translate(500, 500)
  for (let i = 0; i < 144; i++) {
    c.rotate(tau / 144)
    line(
      [
        [0, 473],
        [0, i % 6 ? 480 : 494],
      ],
      null,
      gold,
      1.6,
    )
    if (!(i % 6)) {
      star(0, 483, 10)
      line(
        [
          [0, 145],
          [-55, 98, 0, 44],
          [55, 98, 0, 145],
        ],
        '#082c43',
        gold,
        1,
      )
    }
  }
  c.restore()
}
function jewel(c, a, r) {
  const { line, dot, star } = brushO(c)
  const n = a.voices.length
  for (let i = 0; i < n; i++) {
    const v = a.voices[i],
      h = (v.family * 137 + v.score.length * 11) % 360
    c.save()
    c.rotate((tau * i) / n)
    if (n > 1) c.translate(0, -r * 0.45)
    const s = r / (n === 1 ? 1 : 1.65)
    c.scale(s, s)
    const col = 'hsl(' + h + ' 87% 69%)'
    const petals = 4 + v.score.length + v.score[0]
    dot(0, 0, 0.96, '#08132e', gold, 0.05)
    for (let j = 0; j < petals; j++) {
      c.rotate(tau / petals)
      line(
        [
          [0, -0.14],
          [-0.44, -0.65, 0, -1.05],
          [0.44, -0.65, 0, -0.14],
        ],
        col,
        cream,
        0.024,
      )
    }
    dot(0, 0, 0.42, '#101038', gold, 0.06)
    star(0, 0, 0.37)
    c.restore()
  }
}
export function plate(c, w, selected, cache) {
  if (cache) c.drawImage(cache, 0, 0, 1000, 1000)
  else firmament(c)
  const { dot, line, light } = brushO(c)
  for (const [i, g] of w.gates.entries())
    if (g) {
      const [x, y] = places[g.to]
      line([places[i], [500, 500, x, y]], null, '#92ffe1b0', 1 + g.ttl / 20)
      dot(x, y, 32, null, '#afffd2', 2)
    }
  const sites = places.map(() => [])
  for (const a of w.life) sites[a.at].push(a)
  places.forEach(([x, y], i) => {
    light(x, y, 26 + 20 * w.food[i], '#fbc56973')
    dot(x, y, 4 + 4 * w.food[i], gold)
    const residents = sites[i]
    residents.forEach((a, j) => {
      const angle = (tau * j) / residents.length,
        offset = residents.length === 1 ? 0 : 16
      c.save()
      c.translate(x + offset * Math.sin(angle), y + offset * Math.cos(angle))
      if (a === selected) dot(0, 0, 30, null, cream, 3)
      jewel(c, a, residents.length === 1 ? 23 : 14)
      c.restore()
    })
  })
  dot(500, 500, 130, '#090e26', gold, 3)
  light(500, 500, 122, '#79379ac0')
  if (selected) {
    c.save()
    c.translate(500, 500)
    c.rotate(w.time * 0.018)
    jewel(c, selected, 100)
    c.restore()
  }
}
