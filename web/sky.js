// An engraved orrery, drawn from a fixed seed so a session always reopens under the same sky.
export function orrery() {
  let seed = 874
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const point = (r, a) => [r * Math.cos(a), r * Math.sin(a)].map((n) => n.toFixed(1)).join(' ')
  const star = (x, y, r) =>
    `<path transform="translate(${x},${y}) scale(${r})" fill="#ffe3ac" stroke="none" d="M0 -1Q.06 -.08 .68 0Q.07 .08 0 1Q-.07 .08 -.68 0Q-.07 -.08 0 -1"/>`
  let rays = '',
    ticks = '',
    dust = '',
    heaven = ''
  for (let i = 0; i < 720; i++) {
    const a = (i * Math.PI) / 360
    const d = i % 30 === 0 ? 99 : i % 5 === 0 ? 90 : rand() * 18 + 71
    rays += `M${point(56 + rand() * 3, a)} L${point(d, a)} `
    if (i % 3 === 0)
      ticks += `M${point(109, a)} L${point(i % 30 === 0 ? 99 : i % 15 === 0 ? 103 : 107, a)} `
  }
  for (let i = 0; i < 630; i++) {
    const a = rand() * Math.PI * 2,
      r = 59 + rand() ** 3 * 255
    const [x, y] = point(r, a).split(' ')
    dust += `<circle cx="${x}" cy="${y}" r="${0.25 + rand() * 0.72}" opacity="${rand()}" />`
  }
  for (const side of [1, -1]) {
    heaven += `<g transform="scale(${side} 1)">
    <path opacity=".6" d="M0 0H320M0 -93 Q135 -93 197 0T520 76 M0 93Q135 93 197 0T520 -76" stroke-width=".6"/>
    <circle cx="197" r="13" stroke-width=".7"/><circle cx="197" r="5" fill="#e8b579"/>
    <circle cx="150" r="2" fill="#f4ce91"/>
    <path d="M128 -6l4 6-4 6-4-6z M254 0l10-4 10 4-10 4z" stroke-width=".9"/>
    <path d="M320 0h152" stroke-dasharray="1 6"/>
    ${star(320, 0, 10)}${star(121, -69, 7)}${star(221, 57, 5)}${star(433, -55, 9)}${star(67, 93, 5)}
    </g>`
  }
  for (let i = 0; i < 45; i++)
    heaven += star((rand() - 0.5) * 1240, (rand() - 0.5) * 242, rand() * 5 + 1.4)
  return `<svg class="sky" viewBox="-640 -144 1280 288" fill="none" stroke="#f7c986" aria-hidden="true">
  <defs>
   <radialGradient id="aura"><stop offset="28%" stop-color="#ffc66f"/><stop offset="36%" stop-color="#f39034" stop-opacity=".54"/><stop offset="58%" stop-color="#db6627" stop-opacity=".15"/><stop offset="100%" stop-color="#ec7017" stop-opacity="0"/></radialGradient>
   <radialGradient id="umbra" cx=".38" cy=".4" r=".65"><stop stop-color="#100f19"/><stop offset=".8" stop-color="#171320"/><stop offset=".95" stop-color="#362129"/><stop offset="1" stop-color="#ad552a"/></radialGradient>
   <filter id="burn"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <circle r="143" stroke="none" fill="url(#aura)"/>
  ${heaven}
  <g stroke-width=".8">
  <ellipse rx="294" ry="50" transform="rotate(-14)" opacity=".65"/>
  <ellipse rx="294" ry="50" transform="rotate(14)" opacity=".65"/>
  <circle r="112"/><circle r="98" opacity=".8"/><circle r="94" stroke-dasharray="1 5"/>
  <path d="${ticks}" opacity=".85"/>
  <path d="M0 -135V135 M-7 -111 0 -124 7 -111 0 -98Z M-7 111 0 124 7 111 0 98Z"/>
  <g fill="#edbe82"><circle r="3.5" cy="-111"/><circle r="3.5" cy="111"/><circle cx="-112" r="2.5"/><circle cx="112" r="2.5"/></g>
  </g>
  <path d="${rays}" stroke-width=".65" opacity=".85"/>
  <g fill="#fff2ba" stroke="none">${dust}</g>
  <circle r="56" stroke="#ffb441" stroke-width="9" filter="url(#burn)"/>
  <circle r="56" fill="#ffecad" stroke="#fff6d1" stroke-width="2"/>
  <circle cx="-1" cy="-1.2" r="55.8" fill="url(#umbra)" stroke-width=".9"/>
  <path d="M-54 16A56 56 0 0 0 46 32" stroke="#fff9d5" stroke-width="3" filter="url(#burn)"/>
  ${star(41, 39, 15)}${star(-45, -34, 8)}
  </svg>`
}
