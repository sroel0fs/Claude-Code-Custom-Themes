// Renders the scene to preview.html (and checks the colors) so it can be looked at in a browser:
//   node tools/preview.mjs
// Node strips the TypeScript types itself; the sources import './x.js', so a copy with './x.ts' is made first.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const tmp = join(root, '.preview-build')
mkdirSync(tmp, { recursive: true })

for (const f of ['sprite', 'scene']) {
  const src = readFileSync(join(root, 'hooks', f + '.ts'), 'utf8').replaceAll(".js'", ".ts'")
  writeFileSync(join(tmp, f + '.ts'), src)
}

cpSync(join(root, 'hooks', 'make-colors.js'), join(tmp, 'make-colors.mjs'))
const { SCENE } = await import(pathToFileURL(join(tmp, 'scene.ts')).href)
writeFileSync(join(root, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>Snowy Snom preview</title><style>html,body{margin:0;height:100%;background:#050a14}svg{width:100vw;height:100vh;display:block}</style>${SCENE}`)
console.log('scene bytes:', SCENE.length)

// the same colors register.tsx asks for: any contrast problems are printed
const { makeColors } = await import(pathToFileURL(join(tmp, 'make-colors.mjs')).href)
const { problems } = makeColors({
  label: 'Snowy Snom',
  only: 'dark',
  roles: { accent: '#7fb4ee', danger: '#ff7b8a', success: '#7fd6b0', warning: '#ffcf70', pro: '#b79cff' },
  dark: { gray: { anchors: { 'surface-0': '#080e1a', 'surface-1': '#0d1626', 'surface-2': '#131f35', 'surface-3': '#131f35', 'text-primary': '#eaf2ff', 'text-secondary': '#c3d3ea', 'text-muted': '#9bb0cc' } } },
})
console.log('color problems:', problems.length ? problems : 'none')
