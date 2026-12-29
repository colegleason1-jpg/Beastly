// Each entry bundles its own imports. No shared chunks or npm runtime.
import { build } from 'esbuild'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

export async function standalone(outdir) {
  const root = new URL('../web/engines/', import.meta.url)
  const { exports } = JSON.parse(await readFile(new URL('package.json', root)))
  const entries = Object.values(exports).map((file) => 'web/engines/' + file.slice(2))
  const { metafile } = await build({
    entryPoints: entries,
    platform: 'neutral',
    target: 'es2023',
    bundle: true,
    treeShaking: true,
    format: 'esm',
    metafile: true,
    outExtension: { '.js': '.mjs' },
    outdir,
  })
  for (const [file, info] of Object.entries(metafile.outputs)) {
    if (info.imports.length) throw Error(file + ' has external imports')
  }
  return Object.keys(metafile.outputs)
}

if (process.argv[1]?.endsWith('/engines.mjs')) {
  const dir = 'dist/engines'
  await mkdir(dir, { recursive: true })
  const files = await standalone(dir)
  await copyFile('web/engines/README.md', dir + '/README.md')
  await writeFile(
    dir + '/song-to-city.mjs',
    (await readFile('examples/song-to-city.mjs', 'utf8')).replace(
      '../web/engines/index.js',
      './index.mjs',
    ),
  )
  execFileSync(
    'npm',
    ['pack', './web/engines', '--pack-destination', dir, '--ignore-scripts', '--offline', '--silent'],
    { stdio: 'inherit' },
  )
  console.log(files.length + ' standalone modules in ' + dir)
}
