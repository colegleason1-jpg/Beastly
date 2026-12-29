import { cluster, tickPlanet, pack, unpack } from '../web/engines/galaxy.js'
import { writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
const g = cluster(1)
for (const p of g.worlds) {
  while (p.sky.time < 6000) tickPlanet(p)
  const w = p.sky
  console.log(
    w.seed,
    w.life.length,
    p.depth,
    p.gaps,
    w.first.across?.time,
    p.firstChoice,
    w.totals.births,
  )
}
const data = pack(g)
if (pack(unpack(data)) !== data) throw Error('Lossy survey')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/First-Galaxy.json.gz', gzipSync(data, { level: 9 }))
