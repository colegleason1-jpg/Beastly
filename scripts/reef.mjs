import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { source, compare, variants, removePane } from '../web/engines/reef.js'
import { unpack } from '../web/engines/galaxy.js'
const g = unpack(gunzipSync(readFileSync('dist/First-Galaxy.json.gz')))
const table = [
  'seed,law,final_bodies,final_open,final_folded,final_lost,folds,losses,reopenings,returns_after_3_or_more,extra_births_from_ancestral_panes,mean_share_turnover,mean_local_rivals_per_builder,first_witness_generation,source_family,final_generation_with_pane,final_generation_without_pane',
]
for (const { sky } of g.worlds) {
  const s = source(sky)
  const trials = compare(s)
  for (const [i, t] of trials.entries()) {
    const f = t.frames.at(-1),
      r = t.report,
      fork = removePane(s, t)
    table.push(
      [
        sky.seed,
        variants[i].key,
        f.group.length,
        ...f.n,
        r.folded,
        r.lost,
        r.reopened,
        r.deep,
        r.assisted,
        r.comparisons ? r.turnover / r.comparisons : '',
        r.builders ? r.rivals / r.builders : '',
        t.witness?.returned ?? '',
        fork?.family,
        fork?.lastWith,
        fork?.lastWithout,
      ].join(','),
    )
  }
  const t = trials[0],
    w = t.witness
  console.log(s.seed, t.frames.at(-1).n, t.report.assisted, t.report.deep, w?.returned)
}
writeFileSync('dist/Glass-Reef.csv', table.join('\n') + '\n')
