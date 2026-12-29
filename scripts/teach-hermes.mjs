import { fit } from './fit-tiny.mjs'
import { writeFileSync } from 'node:fs'
import { signals, specialists } from '../web/engines/hermes.js'

// Each row supplies positive examples to one network and counterexamples
// to every other. Nothing is generated from the evaluation set.
const lessons = {
  amphion:
    'amphion|glass|rose|stained glass window|playable rose window|city code|architecture|turn my song into glass|executable city program|cathedral|javascript|arches of stained glass|rose made from a score',
  'amphion-art':
    'city|paint the city|city skyline|town|build a city|towers|a metropolis of bells|cityscape|build buildings|picture of a city|arcade|paint a village|a skyline of towers|city with bridges|city made of music',
  anima:
    'anima|moth|moths|a brood|hatch|moths learning|larvae|raise the brood|lantern moths|raise moths|hatch some moths|foraging|teach my moth|offspring|evolving moths|moths gathering nectar|brood 3',
  'anima-art':
    'portrait|a moth portrait|mothprint|family portrait|paint a portrait|a medallion|cameo|print a portrait|a portrait of moths|make portraits|moth medallion|lantern portrait|paint the family portrait|portraits|moth portraits',
  atlas:
    'atlas|map|season map|descendants|map the cycles|genealogy|show the repeating cycle|family tree|map the generations of a tree|map the orbit of my song|cycles|draw an atlas|lineage map|my seasons',
  aurelia:
    'aurelia|resonance|pink noise|white noise|springs|membrane|pluck|ring of springs|brown noise|pluck the ring|ripples|a noise spectrum|pink|pluck a spring',
  backup:
    'backup|archive|a snapshot|copy my workspace|save the project|backup my work|export archive|restore a project|workspace|project|export workspace history|preserve project',
  noesis:
    'noesis|route the rainfall|irrigate the grove|agency|rainfall|irrigation|teach the rainmaker|learn control|control the rain|a water bequest|direct rainfall|which key controls the rain|causal|causality|control a grove|bequest',
  'noesis-art':
    'rain mirror|eye|a winged eye|paint the rain mirror|mirror|draw an iris|a golden eye|mirror of rain|a mirror print|paint the eye|draw the winged eye|iris|eyelid|the eye of rain|a winged mirror|paint an eye',
  binah:
    'forest|binah|living forest|grow a forest|woodland|forest rebirth|rainstorm|house of binah|wildfire|forest from the ashes|growing forest|learn the rain in a forest|compost|trees of the forest|burn the forest|understory',
  'binah-art':
    'tapestry|woven garden|a tapestry of trees|weave my tapestry|weave a forest tapestry|stitch a forest|an embroidery|woven landscape|a tapestry|print a tapestry|stitch|textile|fabric|woven|make a textile',
  checks:
    'test|verify|check the score|validate|audit|test the song|integrity|inspect the graph|run checks|check timings|verify notes|validate score|validation|check',
  echo: 'echo|postcard|songbird|a songbird picture|save a songbird print|echo card|paint a songbird|songbird postcard|a print with a songbird|make a songbird|songbird wings|print the bird',
  'echo-art':
    'hummingbird|sunbird|nectar|wings|a bird with feathers|hummingbird in flight|a flying hummingbird|a passionflower|paint the hummingbird|wings and flowers|feathers|paint a sunbird',
  'echo-audio':
    'upload|recording|my mp3|import audio|read my recording|recorded voice|m4a|clip|a saved recording|import a clip|my audio file|upload my humming|import my voice|upload a wav',
  'echo-studio':
    'studio|microphone|sing|practice|open mic|record|karaoke|sing back|use the microphone|record a hum|practice a melody|voice studio|call and response|record my voice|open the studio',
  'echo-voice':
    'hum|humming|wav|vocalize|synthesize|hum my song|a humming voice|synthesize a wav|hum a melody|humming sound|vocalise|synthesize this tune|a hum|voice wav',
  garden:
    'fractal|fern|fractal tree|a recursive garden|fractal geometry|a branching fractal|draw a fern|fractalize|recursion|recursive tree|branching fractals|recursive',
  journal:
    'log|history|journal|timeline|milestones|elapsed time|show the history|duration|journal of steps|log my work|step timeline|run history|time log',
  midi: 'midi|mid|daw|export midi|save a midi file|midi music|write the track to midi|music for a daw|export midi score|midi notes|a midi song|midi track',
  monsoon:
    'monsoon|fireflies|firefly|storm|synchrony|swarm|rain|rainforest|synchronize the swarm|draw fireflies|sync the fireflies|rain on my forest|synchronize|stormy night',
  motion:
    'motion|gesture|stroke|one stroke|sketch|scribble|capture my gesture|trace movement|trace|a hand drawn curve|record a gesture|sketch a line|capture a path|capture',
  nereid:
    'nereid|koi|pond|fish|koi pond|carp|fish scales|print a koi|fish picture|print a pond|fish in water|scales|song in a fish|koi fish',
  'nereid-art':
    'lilies|lily|lotus|waterlilies|paint lilies|water lily|water lily pond|lotus flower|waterlily|petals|lotus pond|pond of water lilies|paint a lotus',
  orbit:
    'orbit|planet|satellite|launch|ellipse|planet orbit|a planet and its sun|elliptical path|trace a planet|gravity|orbit the sun|trace an orbit|kepler|launch a satellite',
  orpheus:
    'orpheus|orchard|inheritance|evolve|grow the next generation|grow an orchard|child|next song|next generation|evolve the song|successor|grow the next song|tree offspring|the orchard',
  'orpheus-art':
    'woodcut|tree ring|rings|tree print|tree picture|print the tree|mandala|print a ring|print my tree|a woodcut|rings of a tree|tree mandala|a tree ring picture',
  physis:
    'physis|tree|trees|grow a tree|roots|a new seed|plant a sapling|branches|grow|sprout|plant a seed|a singing tree|tree with roots|grow a tree from a stroke|a botanical tree|grow roots|tree of music',
  plates:
    'engraving|engrave|plate|plates|icon|emblem|copperplate|print a plate|engrave a fern|a sun icon|engrave a planet|engraved plate|engrave my tree',
  rank: 'rank|search|relevance|match|suggest|rank my tools|suggest an instrument|find a match|search for music|closest|closest match|rank the scores',
  score:
    'reverse|backwards|retrograde|reverse my song|invert|flip|reverse the score|invert music|a melody backwards|play backwards|retrograde score|flip the melody',
  sky: 'sky|orrery|stars|star chart|night sky|star|chart the heavens|zodiac|constellations|chart|celestial|map the stars|saturn sky|star map',
  solar:
    'solar|power|battery|solar battery|panels|electricity|energy|watts|sunlight|demand|charge|solar day|sunlight and storage|battery charge|daily power|model my solar panels',
  stream:
    'stream|clean|markdown|fenced|trim|strip|clean the text|remove fences|clean code|strip markdown|clean the prompt|trim my text|stream cleanup',
  thread:
    'thread|flock|birds|flying|flight|fly|swallows|red thread|flight path|a flock of birds|birds flying|fly the path|valley|birds in the sky',
  tide: 'tide|canon|tides|weave|music canon|weave a melody|canon of bells|a tidal canon|tide pattern|cast a canon|weave music|current',
  vesper:
    'vesper|bells|chimes|sequencer|play|listen|music|compose|melody|song|play a melody|hear the bells|compose music|play my score|play the bells|play my song|listen to music',
}
const unknowns =
  'a tomato|lunch plans|business calendar|supply chain|flying saucer|schedule dental work|shopping list|build a website|a remote API|rewrite prose|sorting numbers|how are you|something beautiful|fix a bug|a weather report|export a file|treehouse rental|history museum|loan payment|my camera|cat video|write poetry|choose a color|photosynthesis|silence|the apple store|a python game|something else|a chat bot|a cloud notebook|database migration|a chord|orb|output'
export function train() {
  let seed = 92839
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const samples = []
  for (const { id, title } of [...specialists, { id: null, title: 'nothing' }]) {
    for (const phrase of [...(id ? lessons[id] : unknowns).split('|'), title]) {
      samples.push({ id, x: signals(phrase) })
      if (id) samples.push({ id, x: signals('please ' + phrase + ' in the beautiful glowing world') })
    }
  }
  const packed = {}
  const raw = []
  for (const [i, { id }] of specialists.entries()) {
    const pos = samples.filter((s) => s.id === id)
    const neg = samples.filter((s) => s.id !== id)
    const hard = neg.filter((s) => s.x[i][1] || s.x[i][2])
    const { w, encoded } = fit(random, 16000, (random, it) => {
      const positive = it % 3 === 0
      const list = positive ? pos : it % 3 === 1 && hard.length ? hard : neg
      const x = list[Math.floor(random() * list.length)].x[i]
      return [x, Number(positive)]
    })
    packed[id] = encoded
    raw.push(w)
  }
  return { packed, raw, rows: samples.length }
}
if (import.meta.main) {
  const { packed, rows } = train()
  console.log(rows + ' input phrases, ' + Object.keys(packed).length + ' specialists')
  writeFileSync(
    'web/engines/hermes-weights.js',
    '// Generated by npm run teach. Each row stores 85 signed bytes and a float32 scale.\nexport const packed = ' +
      JSON.stringify(packed, null, 2) +
      '\n',
  )
}
