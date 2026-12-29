import { performance } from 'node:perf_hooks'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { specialists, predict, plan } from '../web/engines/hermes.js'
import { swarm, steer, advance } from '../web/engines/hermes-swarm.js'
import { meanField } from '../web/engines/monsoon.js'
import { packed } from '../web/engines/hermes-weights.js'
import { steering } from '../web/engines/hermes-steering.js'
import { train } from './teach-hermes.mjs'

// Authored separately from training. This is a small vocabulary regression suite,
// not an estimate of performance on unconstrained human requests.
const examples = {
  amphion: 'make stained glass for my melody|build the rose window',
  'amphion-art': 'raise a city from these notes|paint a skyline of golden towers',
  anima: 'let my lantern moths learn|hatch a new brood',
  'anima-art': 'a family medallion|paint a portrait of my moths',
  atlas: 'chart the seasons of the orchard|find the repeating cycles',
  aurelia: 'show a membrane under pink noise|pluck a vibrating spring',
  backup: 'keep a backup of this session|archive my creation',
  noesis: 'learn to control the water|a lesson in irrigation',
  'noesis-art': 'paint an enormous winged eye|draw the mirror of rain',
  binah: 'let my forest come to life|grow a woodland from ash',
  'binah-art': 'make this garden a tapestry|a woven picture',
  checks: 'check these notes for errors|please verify the score',
  echo: 'give me the songbird print|put my tune in a postcard',
  'echo-art': 'draw a golden hummingbird|paint a sunbird with blue wings',
  'echo-audio': 'load an mp3 recording|import a recording from my phone',
  'echo-studio': 'open my microphone|let me practice singing back',
  'echo-voice': 'hum these notes for me|save a synthesized wav',
  garden: 'show a branching fern|a recursive fractal garden',
  journal: 'show the run timeline|what is in my history',
  midi: 'download my melody as a midi file|write notes for the daw',
  monsoon: 'gather fireflies at 70%|synchronize the swarm at 40%',
  motion: 'remember my hand gesture|capture the curve',
  nereid: 'put it in the scales of koi|give me a pond with fish',
  'nereid-art': 'draw water lilies|paint me a pink lotus',
  orbit: 'launch a planet into orbit|model a satellite',
  orpheus: 'grow an orchard from music|let the tree evolve',
  'orpheus-art': 'draw a tree ring|woodcut of the garden',
  physis: 'plant a singing tree|grow a trunk with roots',
  plates: 'make a copperplate emblem|small decorative icon',
  rank: 'suggest the closest instrument|search in the tools',
  score: 'play the song backwards|reverse these notes',
  sky: 'show an orrery of stars|night sky with constellations',
  solar: 'how much sunlight can a battery store|simulate a solar panel',
  stream: 'strip code fences|clean this markdown',
  thread: 'fly birds through the valley|a flying flock of swallows',
  tide: 'weave a new canon|let the tide rise',
  vesper: 'listen to my song|play some bells',
}
const out = [
  'help with my taxes',
  'design an office',
  'change the font',
  'make a sandwich',
  'weather forecast',
  'cook dinner',
  'remember this',
  'teach me calculus',
  'write a novel',
  'send a letter',
  'translate Spanish',
  'build a game',
  'hello',
  'play chess',
  'lunch menu',
  'annual budget',
]
export function benchmark() {
  const queries = Object.entries(examples).flatMap(([id, v]) => v.split('|').map((s) => [s, id]))
  const { raw, rows } = train()
  let right = 0,
    abstained = 0,
    flips = 0
  const misses = []
  for (const [q, expected] of queries) {
    const [p] = plan(q)
    if (p.id === expected) right++
    else {
      if (!p.id) abstained++
      misses.push([q, p.id])
    }
    if (p.choices[0].id !== predict(q, raw)[0].id) flips++
  }
  const rejected = out.filter((q) => !plan(q)[0].id).length
  const totals = [0, 0, 0]
  let trials = 0
  for (const goal of [0.15, 0.3, 0.45, 0.6, 0.75, 0.9]) {
    for (let k = 0; k < 50; k++) {
      for (let mode = 0; mode < 3; mode++) {
        const f = swarm(9001 + k, 64)
        let measured = meanField(f).synchrony
        for (let t = 0; t < 24; t++) {
          const coupling = [
            1.12,
            Math.min(6, Math.max(-4, 1.12 + 6 * (goal - measured))),
            mode === 2 ? steer(f, goal) : 0,
          ][mode]
          measured = advance(f, coupling)
        }
        totals[mode] += Math.abs(measured - goal)
      }
      trials++
    }
  }
  const times = []
  for (let j = 0; j < 1200; j++) {
    const start = performance.now()
    plan(queries[j % queries.length][0])
    if (j >= 200) times.push((performance.now() - start) * 1000)
  }
  times.sort((a, b) => a - b)
  const bytes = Object.values(packed)
    .concat(steering)
    .reduce((n, s) => n + atob(s).length, 0)
  const file = readFileSync(process.argv[2] || 'dist/Hermes.html')
  return {
    rows,
    networks: specialists.length + 1,
    bytes,
    right,
    abstained,
    queries: queries.length,
    misses,
    rejected,
    unsupported: out.length,
    flips,
    trials,
    meanAbsoluteError: totals.map((t) => +(t / trials).toFixed(5)),
    routingMicroseconds: { median: Math.round(times[500]), p95: Math.round(times[950]) },
    html: file.length,
    gzip: gzipSync(file).length,
  }
}
if (import.meta.main) console.log(benchmark())
