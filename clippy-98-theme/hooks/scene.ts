import { EYES, SPRITE_H, SPRITE_SVG, SPRITE_W } from './sprite.js'

// Windows 98 desktop scene (960 x 600, bottom-aligned): a plain teal desktop with Clippy on his
// notepad and his speech balloon at the right. Clippy blinks and the balloon floats. Pure vector.

const FONT = 'Tahoma, Verdana, Arial, sans-serif'

const CSS = `
.bob{animation:bob 3.4s ease-in-out infinite}
.lids{opacity:0;animation:lids 4.5s steps(1) infinite}
@keyframes lids{0%,92%,100%{opacity:0}93%,97%{opacity:1}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.blink{transform-box:fill-box;transform-origin:center;animation:blink 5s steps(1) infinite}
@keyframes blink{0%,92%,100%{transform:scaleY(1)}94%,97%{transform:scaleY(.1)}}
.brow{transform-box:fill-box;transform-origin:center;animation:brow 9s ease-in-out infinite}
@keyframes brow{0%,60%,100%{transform:translateY(0)}66%,78%{transform:translateY(-4px) rotate(-5deg)}}
.px{shape-rendering:crispEdges}
text{font-family:${FONT}}
`

// Clippy: the reference picture, turned into vector pixels (see sprite.ts). He sways and bobs, and
// closed eyelids flash over his eyes now and then so he blinks.
const LIDS = EYES.map(
  e =>
    `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="#a3a3cc"/>` +
    `<path d="M${e.cx - e.rx + 1} ${e.cy + 1}Q${e.cx} ${e.cy + 4} ${e.cx + e.rx - 1} ${e.cy + 1}" fill="none" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/>`,
).join('')
const CLIPPY = `<g class="px">${SPRITE_SVG}</g><g class="lids">${LIDS}</g>`

// The famous speech balloon
const BALLOON = `
<g class="bob"><g transform="translate(430 40)">
<rect x="3" y="3" width="150" height="64" rx="4" fill="#000" opacity=".3"/>
<rect x="0.5" y="0.5" width="150" height="64" rx="4" fill="#ffffe1" stroke="#000" stroke-width="1"/>
<path d="M62 64L76 64L68 108Z" fill="#ffffe1"/><path d="M62 64L68 108L76 64" fill="none" stroke="#000" stroke-width="1"/>
<path d="M63 64H75" stroke="#ffffe1" stroke-width="1.8"/>
<text x="12" y="20" font-size="9" fill="#000">Would you like help?</text>
<g>
<rect x="24.5" y="30.5" width="44" height="22" rx="2" fill="#fffff4" stroke="#444" stroke-width="1"/>
<text x="46.5" y="45" font-size="9" text-anchor="middle" fill="#000">Yes</text>
<rect x="82.5" y="30.5" width="44" height="22" rx="2" fill="#fffff4" stroke="#444" stroke-width="1"/>
<text x="104.5" y="45" font-size="9" text-anchor="middle" fill="#000">No</text>
</g>
</g></g>`

// Layout that follows the window. The scene fills the window and is cropped to it, and the app's
// own sidebar (left) and footer bar (bottom) sit on top of it. So the pieces are shifted by size:
//   --lx  moves left-hand things (icons, Start) clear of the sidebar
//   --rx  pulls right-hand things (Clippy, clock) in from the cropped right edge
//   --fy  lifts the taskbar and Clippy above the footer bar
const SIDEBAR = 280
const FOOTER = 80
const RATIO = 1.6

// wide windows: the full width of the scene shows, 960 units across the window width
const WIDE_STEPS = [0, 950, 1200, 1500, 1900, 2400]
// narrow windows: the full height shows, so the sides are cropped by an amount that follows the shape
const TALL_STEPS = [0, 650, 850, 1100, 1500]
const SHAPES = [1.45, 1.25, 1.05, 0.85, 0.65, 0]

const round = (n: number): number => Math.round(n)

const layoutCss = (): string => {
  let css = 'svg{--lx:200px;--rx:0px;--fy:60px}'
  css += '.R{transform:translateX(var(--rx))}.F{transform:translateY(calc(-1 * var(--fy)))}'

  for (const w of WIDE_STEPS) {
    const rep = w === 0 ? 700 : w
    css += `@media (min-aspect-ratio:16/10) and (min-width:${w}px){svg{--lx:${round((SIDEBAR * 960) / rep)}px;--rx:0px;--fy:${round((FOOTER * 960) / rep)}px}}`
  }

  SHAPES.forEach((lo, i) => {
    const hi = i === 0 ? RATIO : SHAPES[i - 1]
    const dx = round(480 - 300 * Math.max(lo, 0.5))
    for (const h of TALL_STEPS) {
      const rep = h === 0 ? 500 : h
      const lx = dx + round((SIDEBAR * 600) / rep)
      const fy = round((FOOTER * 600) / rep)
      css += `@media (max-aspect-ratio:${hi}) and (min-aspect-ratio:${lo}) and (min-height:${h}px){svg{--lx:${lx}px;--rx:${-dx}px;--fy:${fy}px}}`
    }
  })
  return css
}

// 960 x 600 canvas, bottom-aligned: a plain teal desktop with Clippy and his balloon at the right
export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" preserveAspectRatio="xMidYMax slice">
<style>${CSS}${layoutCss()}</style>
<rect width="960" height="600" fill="#008080"/>
<g class="R"><g class="F"><g transform="translate(330 200)">
${BALLOON}
<svg x="390" y="96" width="224" height="272" viewBox="0 0 ${SPRITE_W} ${SPRITE_H}" preserveAspectRatio="xMidYMax meet">${CLIPPY}</svg>
</g></g></g>
</svg>`
