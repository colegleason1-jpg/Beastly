// Copperplate illustrations for the three executable examples.
const range = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const circle = (r) => `<circle r="${r}"/>`
const stars = range(
  48,
  (i) =>
    `<circle cx="${Math.sin(i * 7.7) * (32 + (i % 26))}" cy="${Math.cos(i * 7.7) * (38 + (i % 21))}" r="${i % 6 ? 0.4 : 1}" fill="currentColor"/>`,
)
const orbit = `<g transform="rotate(-27)">
 <clipPath id="disc">${circle(29)}</clipPath>${circle(29)}
 <g clip-path="url(#disc)">${range(48, (i) => `<ellipse cy="${i * 1.34 - 29}" rx="31" ry="7" opacity="${0.6 + 0.35 * Math.sin(i * 0.78)}"/>`)}</g>
 <path fill="#251f36" d="M-28 -5C-72 2 -63 17 0 17S72 2 28 -5L29 -1C42 2 39 8 0 8S-42 2 -29 -1Z"/>
 ${range(5, (i) => `<path d="M-28 -4Q-80 ${16 - i * 2} 0 ${16 - i * 2}T28 -4"/>`)}
 <ellipse rx="59" ry="40" stroke-dasharray="1 3"/><circle cx="39" cy="-29" r="5" fill="#382f4d"/>
 </g>`
const sun =
  circle(22) +
  circle(25) +
  range(
    40,
    (i) =>
      `<path transform="rotate(${i * 9})" d="${i % 2 ? 'M-2 -25 Q3 -30 0 -35Q-2 -39 1 -44Q-1 -40 2 -36Q5 -31 1 -25' : 'M-2 -25 0 -51 2 -25 M0 -43V-25'}"/>`,
  ) +
  range(
    21,
    (i) =>
      `<path d="M${-Math.sqrt(484 - (i - 10) ** 2 * 4)} ${i * 2 - 20}h${2 * Math.sqrt(484 - (i - 10) ** 2 * 4)}" opacity=".5"/>`,
  ) +
  circle(53)
function leaf(i) {
  const len = 29 - i * 0.95
  return [-1, 1]
    .map(
      (d) => `<g transform="translate(${i * 0.75},${35 - i * 4.25}) scale(${d},1) rotate(${10 - i * 2})">
  <path d="M0 0Q8 -13 ${len} -11Q${len * 0.48} 0 0 0Z"/>
  ${range(9, (j) => `<path d="M1 0Q${len * 0.35} ${-j * 0.9} ${len} -11" opacity=".56"/>`)}
  </g>`,
    )
    .join('')
}
const fern = `<g opacity=".7">${circle(42)}${circle(46)}<path d="M0 -55V55M-52 0H52" stroke-dasharray="2 3"/></g><g transform="rotate(20) translate(-8 0)">
<path d="M-4 54Q7 14 15 -48" stroke-width="1.4"/>${range(19, leaf)}</g>`
export function plate(i) {
  return `<svg aria-hidden="true" viewBox="-64 -64 128 128" stroke="currentColor" fill="none" stroke-width=".85">
 ${stars}${[orbit, sun, fern][i]}
 ${[
   [35, -35],
   [-37, 22],
   [-32, -40],
   [28, 42],
 ]
   .map(
     ([x, y]) =>
       `<path transform="translate(${x} ${y})" d="M0 -7Q0 0 5 0Q0 0 0 7Q0 0 -5 0Q0 0 0 -7" fill="currentColor"/>`,
   )
   .join('')}
 </svg>`
}
