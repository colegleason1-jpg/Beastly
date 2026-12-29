import { brushO } from './orpheus-art.js'
import { lily, flower, water } from './nereid-art.js'
import { lantern } from './anima-art.js'
export const colors = ['#ff9fa5', '#8ef5da', '#ffcc70', '#c6a1ff']
const gold = '#ffe7ae'
export const pools = Array.from({ length: 12 }, (_, i) => [
  500 + 350 * Math.sin((i * Math.PI) / 6),
  500 - 350 * Math.cos((i * Math.PI) / 6),
])
export function ground(c) {
  water(c, 1000, 1000)
  const { dot, star } = brushO(c)
  for (const r of [207, 216, 345, 470, 480, 491]) dot(500, 500, r, null, '#ffcf8a99', 1.8)
  for (let i = 0; i < 96; i++) {
    const a = (i * Math.PI) / 48
    star(500 + 480 * Math.cos(a), 500 + 480 * Math.sin(a), i % 4 ? 3 : 11, gold)
  }
  for (const [i, [x, y]] of pools.entries()) lily(c, x, y, 95, (i * Math.PI) / 6)
}
function creature(c, k, t) {
  const { dot, line, light } = brushO(c)
  if (k === 0) return flower(c, 0, 0, 83, 1)
  if (k === 1) return lantern(c, 139, t)
  if (k === 2) {
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++)
        line(
          [
            [0, 0],
            [d * 48, i * 32 - 64],
            [d * 80, i * 49 - 76],
          ],
          null,
          gold,
          5,
        )
    dot(0, 13, 31, '#361f4d', gold, 4)
    dot(0, -26, 19, '#9d454d', gold, 3)
    for (const d of [-1, 1]) dot(6 * d, -31, 4, gold)
    line(
      [
        [0, -8],
        [14, 14],
        [0, 34],
        [-14, 14],
        [0, -8],
      ],
      '#ff9654',
    )
  } else {
    light(0, 0, 112, '#d688ff88')
    line(
      [
        [-15, 66],
        [8, 18, -9, -15],
        [10, -15],
        [3, 25, 20, 66],
      ],
      gold,
    )
    line(
      [
        [-76, 0],
        [-45, -100, 45, -100, 76, 0],
        [0, 28, -76, 0],
      ],
      '#9860be',
      gold,
      3,
    )
    for (let i = -3; i <= 3; i++) dot(17 * i, -52 + i * i * 4, 6, gold)
  }
}
export function paintWild(c, w, focus, cache) {
  if (cache) c.drawImage(cache, 0, 0, 1000, 1000)
  else ground(c)
  const { dot, light } = brushO(c)
  const stamp = (x, y, k, s) => {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    creature(c, k, w.time / 8)
    c.restore()
  }
  for (const [i, [x, y]] of pools.entries()) {
    const local = w.life.filter((a) => a.home === i)
    light(x, y, 111, '#aefdd14d')
    dot(x, y, 92, null, i === focus ? gold : '#e4ae6980', i === focus ? 6 : 1)
    for (let j = 0; j < local.length; j++) {
      const a = (j * Math.PI * 2) / local.length
      dot(x + 80 * Math.cos(a), y + 80 * Math.sin(a), 8, colors[local[j].kind], '#061927')
    }
    for (let k = 0; k < 4; k++)
      if (local.some((a) => a.kind === k))
        stamp(x + ((k % 2) * 2 - 1) * 30, y + (k < 2 ? -26 : 26), k, 0.34)
  }
  dot(500, 500, 204, '#081c31', gold, 3)
  light(500, 500, 195, '#245e77')
  const local = w.life.filter((a) => a.home === focus)
  const hero = local.sort((a, b) => b.capacity - a.capacity || b.depth - a.depth)[0]
  if (hero) stamp(500, 495, hero.kind, 1.3)
  c.fillStyle = gold
  c.textAlign = 'center'
  c.font = '34px Georgia,serif'
  c.fillText('Pool ' + (focus + 1), 500, 372)
  c.font = '26px Georgia,serif'
  c.fillText(hero ? 'Family ' + hero.family + ' · Gen ' + hero.depth : 'Quiet water', 500, 649)
}
