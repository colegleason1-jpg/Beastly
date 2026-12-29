// Run with Node 22+ in an empty output directory. No host, DOM or network.
import { writeFile } from 'node:fs/promises'
import { echoVoice as voice, orpheus, physis, amphion, midi } from '../web/engines/index.js'

const samples = voice.vocalise(voice.exampleSong(), voice.echoRate, -5)
const { song } = voice.transcribe(voice.humFrames(samples))
const { tree, fruit } = orpheus.germinate(song)
const outputs = {
  'calling.wav': voice.voiceWave(song),
  'tree.svg': physis.plate(tree),
  'answer.mid': midi.midi(midi.phrase(fruit)),
  'rose.svg': amphion.glassOf(fruit),
  'city.mjs': amphion.cityProgram(fruit),
}
for (const [name, data] of Object.entries(outputs)) {
  await writeFile(name, data, { flag: 'wx' })
  console.log(name)
}
