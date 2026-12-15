// A humid forest at dusk: layered pixel trees, swaying vines and ferns, drifting mist, rising vapor,
// falling drops and fireflies, with an 8-bit Bulbasaur on the ground who now and then hops and says
// "Lets get this place HUMID!" while the fog rolls in. Scene is 960 x 600 scene pixels.

import { BLINK_SVG, BODY_SVG, BULB_SVG, SPRITE_H, SPRITE_W } from './sprite.js'

const W = 960
const H = 600
const GROUND = 520
const U = 4
// Bulbasaur: a sprite cell is SCALE scene pixels, feet a little below the ground line
const SCALE = 3.4
const SPRITE_X = 800
const SPRITE_Y = GROUND + 8 - SPRITE_H * SCALE
// length of the speech loop in seconds
const LOOP = 40

let seed = 11
const rand = (): number => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const ri = (a: number, b: number): number => Math.floor(a + rand() * (b - a + 1))
const snap = (v: number): number => Math.round(v / U) * U
const f1 = (v: number): string => v.toFixed(1)

const rect = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h-${w}z`

// a pixel disc made of stacked rows
const blob = (cx: number, cy: number, r: number): string => {
  let d = ''

  for (let dy = -r; dy < r; dy += U) {
    const hw = Math.round(Math.sqrt(r * r - (dy + U / 2) ** 2) / U) * U

    if (hw > 0) {
      d += rect(cx - hw, cy + dy, hw * 2, U)
    }
  }

  return d
}

const trees = (count: number, widthMin: number, widthMax: number, radMin: number, radMax: number, trunk: string, leaf: string, light: string): string => {
  let t = ''
  let l = ''
  let hl = ''

  for (let i = 0; i < count; i++) {
    const w = ri(widthMin, widthMax) * U
    const x = snap(((i + rand() * 0.8) / count) * W)
    t += rect(x, 0, w, GROUND)
    hl += rect(x, 0, U, GROUND)

    for (let k = 0; k < 2; k++) {
      l += blob(snap(x + w / 2 + (k === 0 ? -1 : 1) * ri(10, 40)), snap(ri(0, 130)), snap(ri(radMin, radMax)))
    }
  }

  return `<path fill="${trunk}" d="${t}"/><path fill="${light}" d="${hl}"/><path fill="${leaf}" d="${l}"/>`
}

const vine = (x: number, len: number, dark: string, bright: string): string => {
  let stem = ''
  let leaves = ''
  let side = 1

  for (let y = 0; y < len; y += U) {
    const ox = Math.round(Math.sin(y / 34 + x) * 2) * U
    stem += rect(x + ox, y, U, U)

    if (y % 32 === 16) {
      leaves += side > 0 ? rect(x + ox + U, y, 8, U) + rect(x + ox + 12, y + U, U, U) : rect(x + ox - 8, y, 8, U) + rect(x + ox - 12, y + U, U, U)
      side = -side
    }
  }

  const dur = f1(5 + rand() * 5)
  const delay = f1(-rand() * 9)

  return `<g class="vn" style="animation-duration:${dur}s;animation-delay:${delay}s;transform-origin:${x}px 0px"><path fill="${dark}" d="${stem}"/><path fill="${bright}" d="${leaves}"/></g>`
}

const fern = (x: number, y: number, dir: number, n: number, up: string, down: string, stem: string): string => {
  let s = ''
  let a = ''
  let b = ''

  for (let i = 0; i < n; i++) {
    const px = snap(x + dir * i * 8)
    const py = snap(y - i * 7 + i * i * 0.4)
    const len = Math.max(1, Math.round(Math.sin((Math.PI * (i + 1)) / (n + 1)) * 5))
    s += rect(px, py, U, U)

    for (let j = 1; j <= len; j++) {
      a += rect(px + dir * j * U, py - j * U, U, U)
      b += rect(px + dir * j * U, py + j * U, U, U)
    }
  }

  const dur = f1(4 + rand() * 4)
  const delay = f1(-rand() * 6)

  return `<g class="fn" style="animation-duration:${dur}s;animation-delay:${delay}s;transform-origin:${x}px ${y}px"><path fill="${stem}" d="${s}"/><path fill="${up}" d="${a}"/><path fill="${down}" d="${b}"/></g>`
}

// a 5 x 7 pixel font for the words the Bulbasaur says
const FONT: Record<string, string[]> = {
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'],
  t: ['.#...', '.#...', '####.', '.#...', '.#...', '.#...', '..##.'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'],
  g: ['.....', '.###.', '#...#', '#...#', '.####', '....#', '.###.'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  h: ['#....', '#....', '#.##.', '##..#', '#...#', '#...#', '#...#'],
  i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  p: ['.....', '.....', '####.', '#...#', '#...#', '####.', '#....'],
  c: ['.....', '.....', '.###.', '#...#', '#....', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
}

const textPath = (text: string, x: number, y: number, s: number): string => {
  let d = ''

  for (let c = 0; c < text.length; c++) {
    const glyph = FONT[text.charAt(c)] ?? FONT[' ']!

    glyph.forEach((row, gy) => {
      let gx = 0

      while (gx < 5) {
        if (row.charAt(gx) !== '#') {
          gx++
          continue
        }

        let end = gx

        while (end < 5 && row.charAt(end) === '#') {
          end++
        }

        d += rect(x + (c * 6 + gx) * s, y + gy * s, (end - gx) * s, s)
        gx = end
      }
    })
  }

  return d
}

const BUBBLE_SCALE = 0.85
// screen position of the bubble's local origin: a narrow bubble hard against the right edge, tail just above the head
const BUBBLE_X = 945 - 646 * BUBBLE_SCALE
const BUBBLE_Y = 428 - 394 * BUBBLE_SCALE

const bubble = (): string => {
  const x = 470
  const y = 270
  const w = 176
  const h = 104
  const notch = (px: number, py: number, pw: number, ph: number): string => rect(px + 4, py, pw - 8, ph) + rect(px, py + 4, pw, ph - 8)
  // the tail points down at the Bulbasaur's head
  const tail = (inset: number): string =>
    rect(x + 90 + inset, y + h - 4 - (inset ? 4 : 0), 28 - inset * 2, 8) +
    rect(x + 94 + inset, y + h + 4, 20 - inset * 2, 8) +
    rect(x + 98 + inset, y + h + 12, 12 - inset * 2, 8)
  const line1 = textPath('Lets get', x + 29, y + 12, 2.5) + textPath('this place', x + 14, y + 34, 2.5)
  const humid = textPath('HUMID!', x + 18, y + 60, 4)

  // The bubble is drawn at full size and shrunk into the top right, next to the Bulbasaur, clear of the
  // chat. It is dark with a green rim and only fades, so it never flashes a big light patch.
  return (
    `<g transform="translate(${BUBBLE_X} ${BUBBLE_Y}) scale(${BUBBLE_SCALE})"><g class="say">` +
    `<path fill="#6fbf5a" d="${notch(x, y, w, h)}${tail(0)}"/>` +
    `<path fill="#0e2418" d="${notch(x + 4, y + 4, w - 8, h - 8)}${tail(4)}"/>` +
    `<path fill="#e4f5d6" d="${line1}"/>` +
    `<path fill="#06140c" transform="translate(2 2)" d="${humid}"/><path fill="#6ec6cb" d="${humid}"/>` +
    `</g></g>`
  )
}

const BULB_ORIGIN = '9px 17px'

const sprite = (): string => {
  const tx = SPRITE_X
  const ty = SPRITE_Y.toFixed(1)

  return (
    `<path fill="#05120b" opacity=".45" d="${rect(tx + 10, GROUND + 4, SPRITE_W * 3, 6)}${rect(tx + 24, GROUND + 10, SPRITE_W * 2, 4)}"/>` +
    `<g transform="translate(${tx} ${ty}) scale(${SCALE})"><g class="hop"><g class="bob">` +
    `<g class="bulb" style="transform-origin:${BULB_ORIGIN}">${BULB_SVG}</g>${BODY_SVG}` +
    `<g class="blink">${BLINK_SVG}</g>` +
    `</g></g></g>`
  )
}

const grass = (): string => {
  let dark = ''
  let mid = ''
  let tip = ''

  for (let x = 0; x < W; x += U) {
    if (rand() < 0.55) {
      const h = snap(ri(4, 16))
      const d = rect(x, GROUND - h, U, h + U)

      if (rand() < 0.5) {
        dark += d
      } else {
        mid += d
      }

      if (h >= 12) {
        tip += rect(x, GROUND - h, U, U)
      }
    }
  }

  return `<path fill="#1b5a30" d="${dark}"/><path fill="#2c7a3e" d="${mid}"/><path fill="#7fcf6a" d="${tip}"/>`
}

const particles = (): string => {
  let out = ''

  // vapor drifting up
  for (let i = 0; i < 44; i++) {
    const x = ri(0, W)
    const y = GROUND - ri(0, 300)
    const size = rand() < 0.3 ? 4 : 3
    out += `<rect class="ra ${rand() < 0.5 ? 'ra1' : 'ra2'}" x="${x}" y="${y}" width="${size}" height="${size}" style="animation-duration:${f1(9 + rand() * 9)}s;animation-delay:${f1(-rand() * 18)}s"/>`
  }

  // drops falling from the leaves
  for (let i = 0; i < 20; i++) {
    out += `<rect class="dr" x="${ri(0, W)}" y="${ri(20, 260)}" width="2" height="5" style="animation-duration:${f1(5 + rand() * 4)}s;animation-delay:${f1(-rand() * 9)}s"/>`
  }

  // fireflies
  for (let i = 0; i < 24; i++) {
    out += `<rect class="ff" x="${ri(20, W - 20)}" y="${ri(120, GROUND - 40)}" width="3" height="3" style="animation-duration:${f1(3 + rand() * 4)}s,${f1(8 + rand() * 8)}s;animation-delay:${f1(-rand() * 6)}s,${f1(-rand() * 12)}s"/>`
  }

  return out
}

const mist = (): string => {
  let out = ''

  for (let i = 0; i < 6; i++) {
    const rx = ri(260, 420)
    out += `<ellipse class="ms" cx="${ri(0, W)}" cy="${ri(360, GROUND - 10)}" rx="${rx}" ry="${ri(34, 64)}" fill="url(#mist)" style="animation-duration:${f1(22 + rand() * 16)}s;animation-delay:${f1(-rand() * 30)}s"/>`
  }

  return out
}

const rays = (): string => {
  let out = ''

  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 190 + ri(-30, 30)
    const w = ri(40, 90)
    const skew = ri(80, 160)
    out += `<polygon class="ry" points="${x},0 ${x + w},0 ${x + w + skew},${GROUND} ${x + skew},${GROUND}" fill="url(#ray)" style="animation-duration:${f1(10 + rand() * 8)}s;animation-delay:${f1(-rand() * 10)}s"/>`
  }

  return out
}

const percent = (s: number): string => `${((s / LOOP) * 100).toFixed(2)}%`

// the loop: Bulbasaur speaks at SAY_A and SAY_B seconds, for SHOW seconds each
const SAY_A = 8
const SAY_B = 28
const SHOW = 4.8

const speechKeys = (): string => {
  let say = ''
  let hop = ''
  let fog = ''

  for (const t of [SAY_A, SAY_B]) {
    say += `${percent(t)}{opacity:0}${percent(t + 1)}{opacity:1}${percent(t + SHOW - 1)}{opacity:1}${percent(t + SHOW)}{opacity:0}`
    hop += `${percent(t - 0.2)}{transform:translateY(0)}${percent(t + 0.5)}{transform:translateY(-3px)}${percent(t + 1.2)}{transform:translateY(0)}`
    fog += `${percent(t - 2)}{opacity:0}${percent(t + 1.5)}{opacity:1}${percent(t + SHOW + 1)}{opacity:1}${percent(t + SHOW + 5)}{opacity:0}`
  }

  return (
    `@keyframes say{0%{opacity:0}${say}100%{opacity:0}}` +
    `@keyframes hop{0%{transform:translateY(0)}${hop}100%{transform:translateY(0)}}` +
    `@keyframes fog{0%{opacity:0}${fog}100%{opacity:0}}`
  )
}

const CSS = `
.px{shape-rendering:crispEdges}
.vn,.fn,.bulb,.ms,.ry{animation-iteration-count:infinite;animation-timing-function:ease-in-out;animation-direction:alternate}
.vn{animation-name:sway}
.fn{animation-name:sway2}
.bulb{animation-name:bulb;animation-duration:3.2s}
.ms{animation-name:drift}
.ry{animation-name:ray}
@keyframes sway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
@keyframes sway2{from{transform:rotate(-1.4deg)}to{transform:rotate(1.4deg)}}
@keyframes bulb{from{transform:rotate(-1.5deg) scale(1)}to{transform:rotate(1.5deg) scale(1.04)}}
@keyframes drift{from{transform:translateX(-80px)}to{transform:translateX(80px)}}
@keyframes ray{from{opacity:.25}to{opacity:.85}}
.ms{opacity:.8}
.ry{opacity:.5}
.bob{animation:bob 2.4s steps(1) infinite}
@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}
.hop{animation:hop ${LOOP}s linear infinite}
.blink{opacity:0;animation:blink 4.8s steps(1) infinite}
@keyframes blink{0%,93%{opacity:0}94%,97%{opacity:1}98%,100%{opacity:0}}
.say{opacity:0;animation:say ${LOOP}s linear infinite}
.fog{opacity:0;animation:fog ${LOOP}s linear infinite}
.ra{fill:#c9eee6;opacity:0;animation-iteration-count:infinite;animation-timing-function:linear}
.ra1{animation-name:rise1}
.ra2{animation-name:rise2}
@keyframes rise1{0%{opacity:0;transform:translate(0,0)}15%{opacity:.55}100%{opacity:0;transform:translate(24px,-160px)}}
@keyframes rise2{0%{opacity:0;transform:translate(0,0)}15%{opacity:.55}100%{opacity:0;transform:translate(-24px,-160px)}}
.dr{fill:#a6e3de;opacity:0;animation-name:fall;animation-iteration-count:infinite;animation-timing-function:linear}
@keyframes fall{0%{opacity:0;transform:translateY(0)}10%{opacity:.7}85%{opacity:.7}100%{opacity:0;transform:translateY(240px)}}
.ff{fill:#e8ff8a;opacity:0;animation-name:glow,wander;animation-iteration-count:infinite;animation-timing-function:ease-in-out;animation-direction:normal,alternate}
@keyframes glow{0%,100%{opacity:0}50%{opacity:1}}
@keyframes wander{from{transform:translate(-14px,6px)}to{transform:translate(14px,-8px)}}
${speechKeys()}
`

// far hazy trees, nearer darker ones, then framing trunks and a leafy canopy
const FAR = trees(13, 3, 5, 44, 80, '#1b4a3b', '#1f5640', '#235a47')
const MID = trees(8, 5, 7, 56, 100, '#123c29', '#154a30', '#1a5236')
let nearTrunks = rect(-8, 0, 48, GROUND) + rect(W - 44, 0, 52, GROUND)
let canopy = ''

for (let x = 0; x < W + 80; x += 76) {
  canopy += blob(snap(x + ri(-16, 16)), snap(ri(-16, 20)), snap(ri(48, 72)))
}

nearTrunks += blob(24, 30, 76) + blob(W - 24, 30, 76)

const VINES = [60, 150, 250, 340, 470, 560, 660, 760, 880].map(x => vine(snap(x + ri(-24, 24)), snap(ri(110, 280)), '#1f6b38', '#4fae52')).join('')

const FERNS_BACK = fern(300, GROUND + 4, 1, 10, '#2f8a47', '#236f3a', '#1b5a30') + fern(640, GROUND + 4, -1, 9, '#2f8a47', '#236f3a', '#1b5a30')
const FERNS_FRONT = fern(20, GROUND + 14, 1, 17, '#3f9d4f', '#2b7c3f', '#1b5a30') + fern(130, GROUND + 14, 1, 11, '#4fae52', '#2f8a47', '#1b5a30') + fern(500, GROUND + 14, 1, 12, '#3f9d4f', '#2b7c3f', '#1b5a30')

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="px">
<style>${CSS}</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2419"/><stop offset="0.6" stop-color="#14402d"/><stop offset="1" stop-color="#1b5a3d"/></linearGradient>
<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f2a8" stop-opacity=".22"/><stop offset="1" stop-color="#f4f2a8" stop-opacity="0"/></linearGradient>
<radialGradient id="mist"><stop offset="0" stop-color="#d6f5e6" stop-opacity=".26"/><stop offset="1" stop-color="#d6f5e6" stop-opacity="0"/></radialGradient>
<linearGradient id="fogg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdeedd" stop-opacity="0"/><stop offset="1" stop-color="#cdeedd" stop-opacity=".4"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${rays()}
${FAR}
${MID}
<path fill="#07180f" d="${nearTrunks}"/>
<path fill="#0b2a1a" d="${canopy}"/>
${VINES}
${mist()}
<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#0d2a19"/>
<rect y="${GROUND}" width="${W}" height="${U}" fill="#2c7a3e"/>
<rect y="${GROUND + U}" width="${W}" height="${U}" fill="#1b5a30"/>
${FERNS_BACK}
${sprite()}
${grass()}
${FERNS_FRONT}
${bubble()}
${particles()}
<rect class="fog" y="${GROUND - 260}" width="${W}" height="${H - GROUND + 260}" fill="url(#fogg)"/>
</svg>`
