// Matrix-style pixel rain in Claude orange with a flat Clawd on the ground line who plays frame-by-frame
// animations (stretch, laptop typing, snoozing) at 12 frames per second. The frames are baked into
// sprite.ts. Scene is 640 x 400 scene pixels.

import { SPRITE_CSS, SPRITE_PERIOD, SPRITE_SVG } from './sprite.js'

// ZOOM sets how fine everything is: a bigger canvas means smaller marks on screen (more detail at 4K).
const ZOOM = 1.5
const W = Math.round(640 * ZOOM)
const H = Math.round(400 * ZOOM)
const GROUND = Math.round(340 * ZOOM)
const BODY_X = Math.round(540 * ZOOM)
// Clawd's size on screen: a pixel of its sprite is SCALE canvas units.
const SCALE = 1.3

let seed = 53
const rand = (): number => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const pick = (n: number): number => 1 + Math.floor(rand() * n)

const streaks = (count: number): string => {
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * W) + 0.5
    const k = 0.4 + rand() * 0.6
    const md = Math.round(30 * k)
    const tl = Math.round(70 * k)
    const delay = (-rand() * 34).toFixed(1)
    const cls = `s sp${pick(5)} dp${pick(4)} w${rand() < 0.8 ? 1 : 2} ${rand() < 0.55 ? 'a' : 'b'}`
    out +=
      `<g class="${cls}" style="animation-delay:${delay}s">` +
      `<path class="hd" d="M${x} 0v-12"/>` +
      `<path class="md" d="M${x} -12v-${md}"/>` +
      `<path class="tl" d="M${x} -${12 + md}v-${tl}"/></g>`
  }
  return out
}

const CSS = `
.px{shape-rendering:crispEdges}
.s{animation-name:fall;animation-iteration-count:infinite;animation-timing-function:linear}
.s path{fill:none}
.sp1{animation-duration:18s}.sp2{animation-duration:22s}.sp3{animation-duration:26s}.sp4{animation-duration:30s}.sp5{animation-duration:34s}
.dp1{stroke-dasharray:2 1}.dp2{stroke-dasharray:2 1 1 2 2 2}.dp3{stroke-dasharray:1 2 2 1 1 3}.dp4{stroke-dasharray:1 1 2 2}
.w1{stroke-width:1}.w2{stroke-width:2}
.a{opacity:.55}.b{opacity:1}
.hd{stroke:#ffb08f;opacity:.95}.md{stroke:#e8845f;opacity:.7}.tl{stroke:#d97757;opacity:.4}.ul{stroke:#d97757;opacity:.18}
@keyframes fall{from{transform:translateY(-${Math.round(130 * ZOOM)}px)}to{transform:translateY(${H + 8}px)}}
.t{opacity:0;animation-duration:${SPRITE_PERIOD}s;animation-iteration-count:infinite;animation-timing-function:steps(1)}
${SPRITE_CSS}
.i{opacity:1}
`

// the sprite's feet sit at grid row 37 and its body centre at grid column 26.72
const tx = (BODY_X - 26.72 * SCALE).toFixed(2)
const ty = (GROUND - 37 * SCALE).toFixed(2)

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="px">
<style>${CSS}</style>
<rect width="${W}" height="${H}" fill="#0e0b0a"/>
<g>${streaks(450)}</g>
<g transform="translate(${tx} ${ty}) scale(${SCALE})">${SPRITE_SVG}</g>
<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#0e0b0a"/>
<rect y="${GROUND}" width="${W}" height="1" fill="#3a2c26"/>
</svg>`
