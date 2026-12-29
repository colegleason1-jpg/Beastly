import { evaluate, unpackModel } from './hermes-core.js'
// Hermes. Every module scores its own relevance. Training and deployment use
// the same five measurements. No DOM, storage, network or script evaluation.
import { packed } from './hermes-weights.js'

// [engine, action label, distinctive terms, other evidence]. This vocabulary
// stays visible so consumers can tell which requests have a chance of working.
const vocabulary = [
  [
    'amphion',
    'Build a rose',
    'amphion glass stained cathedral rose window architecture executable javascript',
    'bridges arches bell towers code program city music',
  ],
  [
    'amphion-art',
    'Paint a city',
    'city skyline town towers arcade buildings metropolis cityscape village',
    'sky bridges arches paint architecture build landscape',
  ],
  [
    'anima',
    'Raise lantern moths',
    'anima moths moth brood hatch foraging larvae offspring evolving',
    'garden raise lantern fly gather nectar sleep seeds learn generation',
  ],
  [
    'anima-art',
    'Make a moth portrait',
    'portrait portraits mothprint medallion cameo',
    'moth moths lantern family album print image paint picture',
  ],
  [
    'atlas',
    'Map the seasons',
    'atlas cycles cycle seasons descendants genealogy family map generations',
    'period return orbit repeating history poster tree lineage',
  ],
  [
    'aurelia',
    'Pluck the ring',
    'aurelia springs membrane noise pink spectrum resonance pluck ripples',
    'white brown ring settle oscillation light vibrate',
  ],
  [
    'backup',
    'Make an archive',
    'backup archive workspace snapshot restore project',
    'save export copy offline preserve history json',
  ],
  [
    'noesis',
    'Guide the rainfall',
    'noesis agency causality causal bequest irrigation control rainfall rainmaker',
    'key water grove direct rain wind',
  ],
  [
    'noesis-art',
    'Paint the rain mirror',
    'mirror eye iris eyelid',
    'rain winged wing eyes golden print painting',
  ],
  [
    'binah',
    'Grow a learning forest',
    'binah forest compost wildfire ash rebirth understory woodland rainstorm',
    'grow trees living garden learning rain remember fire prediction roots',
  ],
  [
    'binah-art',
    'Weave a tapestry',
    'tapestry textile woven embroidery fabric stitch',
    'forest landscape picture weave loom weaving pattern print',
  ],
  [
    'checks',
    'Check the score',
    'checks verify test validate inspect audit integrity validation',
    'rules steps timings score graph errors',
  ],
  [
    'echo',
    'Make a songbird print',
    'echo postcard songbird',
    'card picture print voice bird melody sound art',
  ],
  [
    'echo-art',
    'Paint a hummingbird',
    'hummingbird sunbird feathers wings passionflower nectar',
    'bird flutter paint tropical flower art',
  ],
  [
    'echo-audio',
    'Import a recording',
    'recording recorded clip mp3 m4a upload import',
    'audio file load read transcribe humming voice',
  ],
  [
    'echo-studio',
    'Open the voice studio',
    'microphone studio sing practice karaoke record mic',
    'voice compare pitch call response back hum',
  ],
  [
    'echo-voice',
    'Synthesize a voice',
    'hum humming vocalise vocalize wav synthesize vowel',
    'voice audio file call sing melody sound',
  ],
  [
    'garden',
    'Draw a fractal',
    'fractal recursive recursion fern fractals fractalize',
    'garden geometry branching split angle depth tree',
  ],
  [
    'journal',
    'Read the log',
    'journal log timeline milestones duration history elapsed',
    'measure time runs steps report events',
  ],
  ['midi', 'Write MIDI', 'midi mid daw sequencerfile', 'notes file export save track song score music'],
  [
    'monsoon',
    'Gather fireflies',
    'monsoon rainforest rain storm fireflies firefly swarm synchrony synchronize sync',
    'night scatter insects light coupling forest rhythm',
  ],
  [
    'motion',
    'Capture a gesture',
    'motion capture gesture stroke trace scribble sketch hand',
    'path record drawing movement draw curve line',
  ],
  [
    'nereid',
    'Make a koi print',
    'nereid pond koi fish carp scales',
    'music water lilies art print picture pattern',
  ],
  [
    'nereid-art',
    'Paint the lilies',
    'lily lilies lotus waterlily waterlilies petals',
    'pond water koi paint scene flower picture',
  ],
  [
    'orbit',
    'Trace an orbit',
    'orbit planets planet satellite launch ellipse elliptical gravity kepler',
    'sun speed path trace trajectory astronomy solar',
  ],
  [
    'orpheus',
    'Grow the next song',
    'orpheus orchard inheritance evolve offspring child successor',
    'future season next grow song new generation melody tree',
  ],
  [
    'orpheus-art',
    'Print a tree ring',
    'woodcut rings mandala treeprint',
    'tree print garden picture circle ring memory art season',
  ],
  [
    'physis',
    'Grow a tree',
    'physis tree trees seed roots branches botanical sapling sprout trunk grow',
    'draw plant forest garden singing stroke blossom growth',
  ],
  [
    'plates',
    'Engrave a plate',
    'engraving engrave plate plates emblem icon copperplate',
    'small etching symbol print decorative',
  ],
  [
    'rank',
    'Find a match',
    'rank search relevance match suggest closest',
    'score similar recommend tools query',
  ],
  [
    'score',
    'Reverse the score',
    'reverse backwards retrograde invert flip',
    'graph score melody order music song',
  ],
  [
    'sky',
    'Chart the stars',
    'sky orrery stars star chart heavens constellations zodiac celestial',
    'saturn night planets map astronomy',
  ],
  [
    'solar',
    'Model a solar day',
    'solar battery power panels electricity energy watts sunlight demand charge',
    'sun day storage capacity daily model',
  ],
  [
    'stream',
    'Clean the brief',
    'stream clean fenced markdown fences strip trim',
    'text code prompt brief format',
  ],
  [
    'thread',
    'Fly a flock',
    'thread flock birds flight flying fly swallows valley',
    'wings path red mountain landscape follow',
  ],
  [
    'tide',
    'Cast a canon',
    'tide canon tides current weave',
    'fish notes loop delay melody circle pattern path',
  ],
  [
    'vesper',
    'Play the bells',
    'vesper bells chimes sequencer play listen music compose melody song',
    'hear sound notes tune flowers rhythm instrument',
  ],
]
const ignore = new Set(
  'a an and of at out the to please i want you could can would me for in make this that with my into through give show turn from as is it on using lets some by then'.split(
    ' ',
  ),
)
function terms(text) {
  const words =
    String(text)
      .toLowerCase()
      .slice(0, 512)
      .match(/[a-z0-9]+/g) || []
  return [...new Set(words.filter((w) => !ignore.has(w)))].slice(0, 40)
}
function stem(s) {
  return s.length > 4
    ? s
        .replace(/ies$/, 'y')
        .replace(/s$/, '')
        .replace(/ing$|ed$/, '')
        .replace(/(.)\1$/, '$1')
    : s
}
function pieces(s) {
  const a = ' ' + s + ' '
  return Array.from({ length: a.length - 2 }, (_, i) => a.slice(i, i + 3))
}
const catalog = vocabulary.map(([id, title, keys, related]) => {
  const words = terms(keys),
    extra = terms(related)
  return {
    id,
    title,
    keys: new Set(words),
    roots: new Set(words.map(stem)),
    extra: new Set(extra.map(stem)),
    grams: new Set(words.flatMap(pieces)),
  }
})
export const specialists = Object.freeze(catalog.map(({ id, title }) => Object.freeze({ id, title })))
export function signals(text) {
  const words = terms(text).map((w) => [w, stem(w), pieces(w)])
  const inputs = catalog.map((d) => {
    let exact = 0,
      root = 0,
      support = 0,
      close = 0
    for (const [word, s, grams] of words) {
      if (d.keys.has(word)) exact++
      if (d.roots.has(s)) root++
      if (d.extra.has(s)) support++
      if (grams.length >= 4)
        close = Math.max(close, grams.filter((g) => d.grams.has(g)).length / grams.length)
    }
    return [Math.min(1, exact / 2), Math.min(1, root / 2), Math.min(1, support / 2), close, 0]
  })
  for (const x of inputs) {
    for (const y of inputs) if (y !== x) x[4] = Math.max(x[4], 0.7 * y[1] + 0.3 * y[2])
  }
  return inputs
}

let networks
export function predict(text, models) {
  const x = signals(text)
  const weights = models ?? (networks ??= specialists.map((d) => unpackModel(packed[d.id])))
  return specialists
    .map(({ id, title }, i) => {
      const a = x[i]
      // Without evidence a high output bias must never activate a module.
      const score = a[0] || a[1] || a[2] || a[3] >= 0.6 ? evaluate(a, weights[i]) : 0
      return { id, title, score }
    })
    .sort((a, b) => b.score - a.score)
}
export function plan(brief) {
  const lines = String(brief)
    .trim()
    .split(/\s*(?:→|->|[;\n]|\b(?:and )?then\b)\s*/i)
    .filter(Boolean)
  if (lines.length > 8 || lines.some((line) => line.length > 512))
    throw RangeError('Use up to eight short steps.')
  return lines.map((text) => {
    const choices = predict(text)
    const [first, second] = choices
    const id = first.score >= 0.5 && first.score - second.score >= 0.08 ? first.id : null
    return { text, id, choices: choices.slice(0, 3) }
  })
}

export { steer, swarm, advance, observe } from './hermes-swarm.js'
