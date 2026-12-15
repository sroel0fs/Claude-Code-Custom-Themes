// A snowy pine forest at night: layered pixel pines, a moon and a slow aurora, drifting mist, three
// depths of falling snow, a warm lantern, and an 8-bit Snom on the ground. Being a bug, Snom inches along
// a few cells at a time, flips around, munches snow, shivers and now and then says "Snom!". Scene is
// 960 x 600 scene pixels; a 36 second loop drives everything.

import { BODY_SVG, CREST_SVG, SPRITE_H } from './sprite.js'

const W = 960
const H = 600
const GROUND = 500
const U = 4
// a sprite cell is SCALE scene pixels; the feet sit a little below the ground line
const SCALE = 3.4
// left edge of Snom at the right-hand end of its walk
const SPRITE_X = 740
const SPRITE_Y = GROUND + 8 - SPRITE_H * SCALE
// how far it crawls (to the right and back), in whole sprite cells
const TRAVEL = 12
// length of the whole loop in seconds
const LOOP = 36

let seed = 7
const rand = (): number => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const ri = (a: number, b: number): number => Math.floor(a + rand() * (b - a + 1))
const snap = (v: number): number => Math.round(v / U) * U
const f1 = (v: number): string => v.toFixed(1)

const rect = (x: number, y: number, w: number, h: number): string => `M${x} ${y}h${w}v${h}h-${w}z`

// ---------------------------------------------------------------------------------------------
// trees and ground
// ---------------------------------------------------------------------------------------------

type R = [number, number, number, number]

// Rectangles that touch end to end (same left edge and width) are written as one taller rectangle, which
// keeps the scene small: stepped pine rows and snow columns collapse into a few long runs.
const stack = (rs: R[]): string => {
  const sorted = [...rs].sort((p, q) => p[0] - q[0] || p[2] - q[2] || p[1] - q[1])
  let d = ''
  let cur: R | undefined

  for (const r of sorted) {
    if (cur !== undefined && cur[0] === r[0] && cur[2] === r[2] && cur[1] + cur[3] >= r[1]) {
      cur[3] = Math.max(cur[3], r[1] + r[3] - cur[1])
      continue
    }

    if (cur !== undefined) {
      d += rect(...cur)
    }

    cur = [...r]
  }

  return cur === undefined ? d : d + rect(...cur)
}

type Pines = { body: R[]; lit: R[]; snow: R[]; trunk: R[] }
const newPines = (): Pines => ({ body: [], lit: [], snow: [], trunk: [] })

const paintPines = (p: Pines, body: string, lit: string, snow: string, trunk: string): string =>
  `<path fill="${trunk}" d="${stack(p.trunk)}"/><path fill="${body}" d="${stack(p.body)}"/><path fill="${lit}" d="${stack(p.lit)}"/><path fill="${snow}" d="${stack(p.snow)}"/>`

// A pixel pine: tiers of stepped triangles, each overlapping the one above. Snow sits on the top rows of
// every tier, the left edge catches the moon.
const pine = (out: Pines, cx: number, base: number, tiers: number, hs0: number, gain: number, detail = true): void => {
  const ROWS = 6
  const ADV = 4
  const top = base - 3 * U - (tiers * ADV + 2) * U

  for (let t = 0; t < tiers; t++) {
    const y0 = top + t * ADV * U

    for (let r = 0; r < ROWS; r++) {
      const hw = snap(hs0 * U + t * gain * U + r * U * 0.5)
      const y = y0 + r * U
      out.body.push([cx - hw, y, hw * 2, U])

      if (r >= 2) {
        out.lit.push([cx - hw, y, U, U])
      }

      if (r < 2) {
        out.snow.push([cx - hw, y, hw * 2, U])
      } else if (!detail) {
        continue
      } else if (r === ROWS - 1) {
        out.snow.push([cx - hw, y, U * 2, U], [cx + hw - U * 2, y, U * 2, U])
      } else if (r === 2) {
        out.snow.push([cx - hw + U, y, Math.max(U, hw), U])
      }
    }
  }

  out.trunk.push([cx - U, base - 3 * U, U * 2, 3 * U])
}

const forest = (detail: boolean, count: number, tiersMin: number, tiersMax: number, hs0: number, gain: number, baseMin: number, baseMax: number, body: string, lit: string, snow: string): string => {
  const p = newPines()

  for (let i = 0; i < count; i++) {
    const cx = snap(((i + 0.2 + rand() * 0.6) / count) * W)
    pine(p, cx, snap(ri(baseMin, baseMax)), ri(tiersMin, tiersMax), hs0, gain, detail)
  }

  return paintPines(p, body, lit, snow, '#070c14')
}

// a rolling line of drifts: runs of columns at the same height, with a lighter rim on top
const ridge = (y0: number, amp: number, period: number, phase: number, color: string, rim: string, bottom: number): string => {
  let d = ''
  let r = ''
  let runX = 0
  let runH = -1

  const flush = (x: number): void => {
    if (runH >= 0) {
      d += rect(runX, runH, x - runX, bottom - runH)
      r += rect(runX, runH, x - runX, U)
    }
  }

  for (let x = 0; x < W; x += U) {
    const h = snap(y0 + Math.sin(x / period + phase) * amp + Math.sin(x / (period * 0.37) + phase * 2) * amp * 0.3)

    if (h !== runH) {
      flush(x)
      runX = x
      runH = h
    }
  }

  flush(W)

  return `<path fill="${color}" d="${d}"/><path fill="${rim}" d="${r}"/>`
}

// a snow-capped bush or rock: a pixel dome, white on top, the moon on its left edge
const dome = (cx: number, base: number, w: number, h: number, body: string, snow: string): string => {
  const rows = Math.round(h / U)
  let b = ''
  let s = ''

  for (let i = 0; i < rows; i++) {
    const t = (i + 0.5) / rows
    const hw = Math.max(U, snap((w / 2) * Math.sqrt(1 - (1 - t) ** 2)))
    const y = base - h + i * U
    b += rect(cx - hw, y, hw * 2, U)

    if (i < 3) {
      s += rect(cx - hw, y, hw * 2, U)
    } else if (i === 3) {
      s += rect(cx - hw, y, U * 2, U) + rect(cx + hw - U * 3, y, U * 3, U)
    }
  }

  return `<path fill="${body}" d="${b}"/><path fill="${snow}" d="${s}"/>`
}

// short frosted blades poking out of the snow
const blades = (): string => {
  let dark = ''
  let tip = ''

  for (let x = 0; x < W; x += U) {
    if (rand() < 0.3) {
      const h = snap(ri(4, 12))
      dark += rect(x, GROUND - h, U, h + U)

      if (h >= 8) {
        tip += rect(x, GROUND - h, U, U)
      }
    }
  }

  return `<path fill="#4f78ad" d="${dark}"/><path fill="#d9ebff" d="${tip}"/>`
}

// ---------------------------------------------------------------------------------------------
// sky
// ---------------------------------------------------------------------------------------------

const stars = (): string => {
  let out = ''

  for (let i = 0; i < 45; i++) {
    const s = rand() < 0.2 ? 3 : 2
    out += `<rect class="st" x="${ri(0, W)}" y="${ri(6, 250)}" width="${s}" height="${s}" style="animation-duration:${f1(2 + rand() * 4)}s;animation-delay:${f1(-rand() * 6)}s"/>`
  }

  return out
}

const moon = (): string => {
  const cx = 200
  const cy = 112
  const r = 40
  let d = ''

  for (let dy = -r; dy < r; dy += U) {
    const hw = Math.round(Math.sqrt(r * r - (dy + U / 2) ** 2) / U) * U
    d += rect(cx - hw, cy + dy, hw * 2, U)
  }

  const craters = rect(cx - 16, cy - 20, 12, 8) + rect(cx + 8, cy - 4, 16, 12) + rect(cx - 20, cy + 10, 8, 8) + rect(cx + 4, cy + 20, 8, 4)

  return `<circle cx="${cx}" cy="${cy}" r="230" fill="url(#glow)"/><path fill="#e9f2ff" d="${d}"/><path fill="#c3d4ee" d="${craters}"/>`
}

const aurora = (): string => {
  let out = ''
  const bands = [
    { y: 92, c: 'url(#au1)', d: 26 },
    { y: 128, c: 'url(#au2)', d: 34 },
    { y: 70, c: 'url(#au2)', d: 41 },
  ]

  for (const b of bands) {
    out += `<ellipse class="au" cx="${ri(300, 640)}" cy="${b.y}" rx="${ri(300, 420)}" ry="${ri(22, 34)}" fill="${b.c}" style="animation-duration:${b.d}s;animation-delay:${f1(-rand() * 20)}s"/>`
  }

  return out
}

const beams = (): string => {
  let out = ''

  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 90 + ri(-20, 20)
    const w = ri(26, 54)
    const skew = ri(120, 220)
    out += `<polygon class="bm" points="${x},0 ${x + w},0 ${x + w + skew},${GROUND} ${x + skew},${GROUND}" fill="url(#beam)" style="animation-duration:${f1(11 + rand() * 9)}s;animation-delay:${f1(-rand() * 10)}s"/>`
  }

  return out
}

const mist = (): string => {
  let out = ''

  for (let i = 0; i < 6; i++) {
    out += `<ellipse class="ms" cx="${ri(0, W)}" cy="${ri(400, GROUND - 6)}" rx="${ri(260, 420)}" ry="${ri(28, 56)}" fill="url(#mist)" style="animation-duration:${f1(24 + rand() * 18)}s;animation-delay:${f1(-rand() * 30)}s"/>`
  }

  return out
}

// ---------------------------------------------------------------------------------------------
// the lantern: a warm spot in all that blue
// ---------------------------------------------------------------------------------------------

const lantern = (x: number): string => {
  const y = GROUND - 84
  const post = rect(x - 2, y + 20, 4, 84) + rect(x - 8, y + 96, 16, 8)
  const cap = rect(x - 10, y - 4, 20, 4) + rect(x - 6, y - 8, 12, 4)

  return (
    `<ellipse class="lg" cx="${x}" cy="${y + 10}" rx="110" ry="90" fill="url(#lamp)"/>` +
    `<ellipse cx="${x}" cy="${GROUND + 16}" rx="120" ry="14" fill="url(#pool)"/>` +
    `<path fill="#0c1018" d="${post}${cap}${rect(x - 10, y + 16, 20, 4)}"/>` +
    `<path fill="#ffb347" d="${rect(x - 6, y, 12, 16)}"/><path fill="#ffe6a8" class="fl" d="${rect(x - 2, y + 2, 4, 10)}"/>`
  )
}

// ---------------------------------------------------------------------------------------------
// falling snow
// ---------------------------------------------------------------------------------------------

const flakes = (): string => {
  let out = ''

  // far: small and slow
  for (let i = 0; i < 30; i++) {
    out += `<rect class="sf ${rand() < 0.5 ? 'sa' : 'sb'}" x="${ri(0, W)}" y="-8" width="2" height="2" fill-opacity=".5" style="animation-duration:${f1(15 + rand() * 9)}s;animation-delay:${f1(-rand() * 24)}s"/>`
  }

  // middle
  for (let i = 0; i < 20; i++) {
    out += `<rect class="sf ${rand() < 0.5 ? 'sa' : 'sb'}" x="${ri(0, W)}" y="-8" width="3" height="3" fill-opacity=".75" style="animation-duration:${f1(9 + rand() * 6)}s;animation-delay:${f1(-rand() * 15)}s"/>`
  }

  // near: little crosses that flutter as they fall
  for (let i = 0; i < 10; i++) {
    out +=
      `<g class="sf ${rand() < 0.5 ? 'sa' : 'sb'}" fill-opacity=".95" style="animation-duration:${f1(6 + rand() * 4)}s;animation-delay:${f1(-rand() * 10)}s">` +
      `<g class="sw" style="animation-duration:${f1(2 + rand() * 2)}s"><path transform="translate(${ri(0, W)} -8)" fill="#fff" d="M2 0h2v2h-2zM0 2h6v2h-6zM2 4h2v2h-2z"/></g></g>`
  }

  return out
}

const sparkles = (): string => {
  let out = ''

  for (let i = 0; i < 20; i++) {
    out += `<rect class="sp" x="${ri(0, W)}" y="${ri(GROUND + 8, H - 8)}" width="2" height="2" style="animation-duration:${f1(2 + rand() * 4)}s;animation-delay:${f1(-rand() * 6)}s"/>`
  }

  return out
}

// ---------------------------------------------------------------------------------------------
// Snom and what it says
// ---------------------------------------------------------------------------------------------

// a 5 x 7 pixel font for what Snom says
const FONT: Record<string, string[]> = {
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  n: ['.....', '.....', '#.##.', '##..#', '#...#', '#...#', '#...#'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#...#', '#...#'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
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

// a dark bubble with an icy rim; it only fades, so it never flashes a light patch over the chat
const bubble = (cx: number, cls: string, text: string): string => {
  const w = 152
  const h = 60
  const x = cx - w / 2
  const y = SPRITE_Y - 20 - 20 - h
  const notch = (px: number, py: number, pw: number, ph: number): string => rect(px + 4, py, pw - 8, ph) + rect(px, py + 4, pw, ph - 8)
  const tail = (inset: number): string =>
    rect(cx - 14 + inset, y + h - 4 - (inset ? 4 : 0), 28 - inset * 2, 8) +
    rect(cx - 10 + inset, y + h + 4, 20 - inset * 2, 8) +
    rect(cx - 6 + inset, y + h + 12, 12 - inset * 2, 8)
  const tw = (text.length * 6 - 1) * 4
  const t = textPath(text, cx - tw / 2, y + 16, 4)

  return (
    `<g class="${cls}">` +
    `<path fill="#7fb4ee" d="${notch(x, y, w, h)}${tail(0)}"/>` +
    `<path fill="#0b1426" d="${notch(x + 4, y + 4, w - 8, h - 8)}${tail(4)}"/>` +
    `<path fill="#030810" transform="translate(2 2)" d="${t}"/><path fill="#e3f0ff" d="${t}"/>` +
    `</g>`
  )
}

// a little glint of light on the ice, just off the tip of a spine
const glint = (x: number, y: number, dur: number, delay: number): string =>
  `<path class="gl" transform="translate(${x} ${y})" fill="#fff" style="animation-duration:${dur}s;animation-delay:${delay}s" d="M1 0h1v1h-1zM0 1h3v1h-3zM1 2h1v1h-1z"/>`

// Everything on Snom moves in whole sprite cells and in held frames (no rotation, no fractional scale),
// so the pixels are never resampled and never shimmer. Snom faces right: "forward" is +x in its own cells.
const sprite = (): string =>
  `<g transform="translate(${SPRITE_X} ${SPRITE_Y.toFixed(1)}) scale(${SCALE})">` +
  `<g class="walk">` +
  `<path fill="#010409" opacity=".55" d="M3 32h34v1h-34zM6 33h28v1h-28z"/>` +
  `<g class="flip" style="transform-origin:20px 32px"><g class="shiver"><g class="chomp"><g class="breathe">` +
  `<g class="lag"><g class="sway">${CREST_SVG}${glint(19, -4, 3.7, -1)}${glint(9, -1, 4.9, -3)}${glint(29, 1, 5.3, -2)}</g></g>` +
  `${BODY_SVG}` +
  `</g></g></g></g></g></g>`

// ---------------------------------------------------------------------------------------------
// the timeline, in seconds
// ---------------------------------------------------------------------------------------------

const pct = (s: number): string => `${((s / LOOP) * 100).toFixed(2)}%`
const keys = (name: string, rest: string, pts: Array<[number, string]>): string =>
  `@keyframes ${name}{0%{${rest}}${pts.map(([t, v]) => `${pct(t)}{${v}}`).join('')}100%{${rest}}}`

const CRAWL_A = [1, 7] // forward (right), one inch per second
const MUNCH = 8
const SAY_A = 12
const TURN_A = 16 // an instant flip: it now faces left
const CRAWL_B = [17, 23] // forward again, which is back to where it started
const SHIVER = [24, 27.5]
const SAY_B = 28
const SHOW = 3.4
const TURN_B = 33
const INCHES = 6
const STEP = TRAVEL / INCHES

// All of these are held frames (steps), each a whole number of cells.
const walkKeys = (): string => {
  const pts: Array<[number, string]> = []
  const at = (t: number, x: number): void => {
    pts.push([t, `transform:translate(${x}px,0)`])
  }

  // the body hops forward a step part way through each inch
  const crawl = (t0: number, t1: number, from: number, dir: number): void => {
    const cycle = (t1 - t0) / INCHES

    for (let i = 0; i < INCHES; i++) {
      at(t0 + i * cycle + 0.5 * cycle, from + dir * (i + 1) * STEP)
    }
  }

  crawl(CRAWL_A[0]!, CRAWL_A[1]!, 0, 1)
  crawl(CRAWL_B[0]!, CRAWL_B[1]!, TRAVEL, -1)

  return keys('walk', 'transform:translate(0,0)', pts)
}

// the flip is instant, and the whole sprite mirrors
const flipKeys = (): string =>
  keys('flip', 'transform:scaleX(1)', [
    [TURN_A, 'transform:scaleX(-1)'],
    [TURN_B, 'transform:scaleX(1)'],
  ])

// the spines trail the body by a cell as it steps, then catch up: that is the caterpillar inch
const lagKeys = (): string => {
  const pts: Array<[number, string]> = []

  for (const [t0, t1] of [CRAWL_A, CRAWL_B]) {
    const cycle = (t1! - t0!) / INCHES

    for (let i = 0; i < INCHES; i++) {
      const a = t0! + i * cycle
      pts.push([a + 0.5 * cycle, 'transform:translateX(-1px)'], [a + 0.85 * cycle, 'transform:translateX(0)'])
    }
  }

  return keys('lag', 'transform:translateX(0)', pts)
}

// the body lifts a cell for each inch, dips as it munches snow, and hops each time it speaks
const chompKeys = (): string => {
  const pts: Array<[number, string]> = []

  for (const [t0, t1] of [CRAWL_A, CRAWL_B]) {
    const cycle = (t1! - t0!) / INCHES

    for (let i = 0; i < INCHES; i++) {
      const a = t0! + i * cycle
      pts.push([a + 0.3 * cycle, 'transform:translateY(-1px)'], [a + 0.75 * cycle, 'transform:translateY(0)'])
    }
  }

  for (let i = 0; i < 4; i++) {
    const a = MUNCH + i * 0.9
    pts.push([a, 'transform:translateY(1px)'], [a + 0.4, 'transform:translateY(0)'])
  }

  for (const t of [SAY_A, SAY_B]) {
    pts.push([t, 'transform:translateY(-3px)'], [t + 0.5, 'transform:translateY(0)'])
  }

  pts.sort((a, b) => a[0] - b[0])

  return keys('chomp', 'transform:translateY(0)', pts)
}

const shiverKeys = (): string => {
  const pts: Array<[number, string]> = []
  let k = 0

  for (let t = SHIVER[0]!; t < SHIVER[1]!; t += 0.07) {
    pts.push([t, `transform:translateX(${k++ % 2 === 0 ? 1 : 0}px)`])
  }

  pts.push([SHIVER[1]!, 'transform:translateX(0)'])

  return keys('shiver', 'transform:translateX(0)', pts)
}

const sayKeys = (name: string, t: number): string =>
  keys(name, 'opacity:0', [
    [t, 'opacity:0'],
    [t + 0.5, 'opacity:1'],
    [t + SHOW - 0.5, 'opacity:1'],
    [t + SHOW, 'opacity:0'],
  ])

const CSS = `
.px{shape-rendering:crispEdges}
.st{fill:#dcebff;opacity:.25;animation:twinkle 4s ease-in-out infinite alternate}
@keyframes twinkle{from{opacity:.15}to{opacity:1}}
.au{opacity:.12;animation:aurora 30s ease-in-out infinite alternate}
@keyframes aurora{from{transform:translateX(-70px);opacity:.07}to{transform:translateX(70px);opacity:.2}}
.bm{opacity:.4;animation:beam 12s ease-in-out infinite alternate}
@keyframes beam{from{opacity:.15}to{opacity:.6}}
.ms{opacity:.75;animation:drift 30s ease-in-out infinite alternate}
@keyframes drift{from{transform:translateX(-80px)}to{transform:translateX(80px)}}
.sf{fill:#e8f2ff;opacity:0;animation-iteration-count:infinite;animation-timing-function:linear}
.sa{animation-name:fallA}
.sb{animation-name:fallB}
@keyframes fallA{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}92%{opacity:1}100%{opacity:0;transform:translate(46px,640px)}}
@keyframes fallB{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}92%{opacity:1}100%{opacity:0;transform:translate(-46px,640px)}}
.sw{animation:flutter 3s ease-in-out infinite alternate}
@keyframes flutter{from{transform:translateX(-8px)}to{transform:translateX(8px)}}
.sp{fill:#e6f3ff;opacity:0;animation:glitter 3s steps(1) infinite}
@keyframes glitter{0%,70%{opacity:0}75%,85%{opacity:1}90%,100%{opacity:0}}
.lg{animation:lamp 3.4s ease-in-out infinite alternate}
@keyframes lamp{from{opacity:.75}to{opacity:1}}
.fl{animation:lamp 1.7s steps(1) infinite alternate}
.walk{animation:walk ${LOOP}s steps(1) infinite}
.flip{animation:flip ${LOOP}s steps(1) infinite}
.shiver{animation:shiver ${LOOP}s steps(1) infinite}
.chomp{animation:chomp ${LOOP}s steps(1) infinite}
.lag{animation:lag ${LOOP}s steps(1) infinite}
.breathe{animation:breathe 3.2s steps(1) infinite}
@keyframes breathe{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}
.sway{animation:sway 4.2s steps(1) infinite}
@keyframes sway{0%{transform:translateX(0)}35%{transform:translateX(1px)}70%{transform:translateX(0)}}
.gl{opacity:0;animation:glint 4s steps(1) infinite}
@keyframes glint{0%,60%{opacity:0}65%,72%{opacity:1}78%,100%{opacity:0}}
.sayA,.sayB{opacity:0}
.sayA{animation:sayA ${LOOP}s linear infinite}
.sayB{animation:sayB ${LOOP}s linear infinite}
${walkKeys()}
${flipKeys()}
${lagKeys()}
${chompKeys()}
${shiverKeys()}
${sayKeys('sayA', SAY_A)}
${sayKeys('sayB', SAY_B)}
`

// far hazy pines, nearer darker ones, then two big framing pines and the snow they stand in
const FAR = forest(false, 13, 9, 12, 1, 0.6, 436, 452, '#0d1b2e', '#17314d', '#34557c')
const MID = forest(false, 7, 10, 12, 2, 0.75, 478, 486, '#081522', '#10283f', '#4f729c')
const NEAR = ((): string => {
  const p = newPines()
  pine(p, 34, 512, 15, 5, 1.7)
  pine(p, W - 8, 512, 13, 4, 1.4)

  return paintPines(p, '#050d18', '#0d2438', '#9bbce0', '#050a10')
})()

const BUSHES_BACK = dome(250, GROUND + 2, 76, 28, '#16253c', '#9fc0e6') + dome(560, GROUND + 2, 56, 20, '#16253c', '#9fc0e6') + dome(690, GROUND + 2, 44, 16, '#16253c', '#9fc0e6')
const BUSHES_FRONT = dome(86, GROUND + 70, 150, 44, '#1b2d48', '#cfe3fa') + dome(520, GROUND + 92, 190, 40, '#1b2d48', '#cfe3fa') + dome(930, GROUND + 80, 120, 32, '#1b2d48', '#cfe3fa')

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="px">
<style>${CSS}</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a18"/><stop offset="0.55" stop-color="#0d1c38"/><stop offset="1" stop-color="#244270"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#9cc4ff" stop-opacity=".38"/><stop offset="1" stop-color="#9cc4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8ff" stop-opacity=".2"/><stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/></linearGradient>
<radialGradient id="mist"><stop offset="0" stop-color="#cfe2ff" stop-opacity=".22"/><stop offset="1" stop-color="#cfe2ff" stop-opacity="0"/></radialGradient>
<linearGradient id="au1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3ee0b0" stop-opacity="0"/><stop offset="0.5" stop-color="#3ee0b0"/><stop offset="1" stop-color="#5a8cff" stop-opacity="0"/></linearGradient>
<linearGradient id="au2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6cff" stop-opacity="0"/><stop offset="0.5" stop-color="#7a8cff"/><stop offset="1" stop-color="#3ee0b0" stop-opacity="0"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#244270" stop-opacity="0"/><stop offset="1" stop-color="#2f5588" stop-opacity=".55"/></linearGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffb347" stop-opacity=".42"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="pool"><stop offset="0" stop-color="#ffb347" stop-opacity=".3"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="#02060f" stop-opacity="0"/><stop offset="1" stop-color="#02060f" stop-opacity=".62"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${stars()}
${aurora()}
${moon()}
${beams()}
${FAR}
<rect y="300" width="${W}" height="${GROUND - 300}" fill="url(#haze)"/>
${ridge(452, 8, 90, 1, '#13233b', '#2d4d78', GROUND)}
${MID}
${mist()}
${ridge(484, 6, 70, 3, '#192b47', '#4a6f9f', GROUND)}
${NEAR}
<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#203658"/>
<rect y="${GROUND}" width="${W}" height="${U}" fill="#a9c8ec"/>
<rect y="${GROUND + U}" width="${W}" height="${U}" fill="#6a93c6"/>
<rect y="${GROUND + U * 2}" width="${W}" height="${U}" fill="#2f4d7a"/>
${sparkles()}
${lantern(372)}
${BUSHES_BACK}
${blades()}
${sprite()}
${BUSHES_FRONT}
${bubble(SPRITE_X + (20 + TRAVEL) * SCALE, 'sayA', 'Snom!')}
${bubble(SPRITE_X + 20 * SCALE, 'sayB', 'Snom?')}
${flakes()}
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`
