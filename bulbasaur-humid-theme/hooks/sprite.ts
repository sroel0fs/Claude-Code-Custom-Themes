// An 8-bit Bulbasaur on a 35 x 32 grid, facing right. Traced earlier from a grid reference for the
// humid-bulbasaur iCUE widget (personal use; redraw before sharing). '.' is empty.
// The bulb (K, C, c) is its own layer so it can sway; the eyes get a blink overlay.

const ROWS = [
  '.....KKCKK.........................',
  '....KcKKKCKKKKKKKK.................',
  '....KcKCKCCCCCCCCCKK...............',
  '....KKcCCKKCCCCCCCCCK..............',
  '....KKcCCCCKKKddCCCCCK........dd...',
  '...KcKCCCCCCCdllddLLLLLLLLL.ddllL..',
  '..KccKCCCCCCCdlllldllllllllLLlllL..',
  '..KcKcCCCCCCCdllllllllLLlllllldlL..',
  '.KccKcCCCCCCdLllllllllLLLllllllLL..',
  '.KcKccCCCCCCdLlllllllllLLLLlllllL..',
  'KccKcccCCCCCdLllllLLllllLLLlllllL..',
  'KccKccccCCCdLLllldggLllllllllllllL.',
  'KccKccccccddLLLldgrRRLllLLlllllLRl.',
  'KcccKcccccddLLLLdWWRRLllLLLllllLRl.',
  'KcccKccccdLdLLLLgrRRrRLllLLlllLrRLL',
  '.KcccKccdLLLLLLLgWTTWRLlllllllLWRlL',
  '.KccccddLLLLLLLLLgTTRRLlllllllLRRlL',
  '..KccdLLLLLLLLLLLLllllllllllllllldd',
  '...KdLLLLLLLdLLLLLLllllllLllLllLLLd',
  '...dLLLLLLLLdLLLLLLLLlllllllllLLLd.',
  '..dLLLLLLLLLLdLLLLLRRRRRRRRRRLLLd..',
  '..dLLLLLLLLLLLddLLLLLTTTTRRLLLdd...',
  '.dLLLLLLLLLLLLLLdddLLLLLLLLLdd.....',
  '.dLLLLLLLdLLdLLLLLLdddddddddLL.....',
  '.dLLLLLLLLddLLllLLLLLLLLLLlllL.....',
  '.dLLLLLLLLddLllLLLLLLLdLLllLL......',
  '.rdLLLLLLLddLlLLLLLdddLLLllLL......',
  '..dLLLLLLd.dLlLLLlL..dLLllllL......',
  '...dWdrdrd..dlllllL..dLLlLWL.......',
  '....aaaaa...dLLlLld...dLdWdWd......',
  '.............ardrdWd...aaaaa.......',
  '..............aaaaa................',
]

const PALETTE: Record<string, string> = {
  K: '#20713a',
  C: '#89bf58',
  c: '#5f9c3a',
  d: '#204a5e',
  L: '#1e7d91',
  l: '#6ec6cb',
  g: '#6c6c6c',
  R: '#8e2824',
  r: '#ededee',
  W: '#ffffff',
  T: '#e6312c',
  a: '#1d1d1d',
}

export const SPRITE_W = 35
export const SPRITE_H = 32

const paths = (keep: (ch: string, x: number, y: number) => boolean, recolor?: string): string => {
  const byColor = new Map<string, string>()

  ROWS.forEach((row, y) => {
    let x = 0

    while (x < row.length) {
      const ch = row.charAt(x)
      let end = x + 1

      while (end < row.length && row.charAt(end) === ch) {
        end++
      }

      // a run is split at cells the filter rejects, so test each cell of it
      for (let i = x; i < end; i++) {
        if (ch !== '.' && keep(ch, i, y)) {
          const color = recolor ?? PALETTE[ch] ?? '#ff00ff'
          byColor.set(color, (byColor.get(color) ?? '') + `M${i} ${y}h1v1h-1z`)
        }
      }

      x = end
    }
  })

  return [...byColor.entries()].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
}

const isBulb = (ch: string): boolean => 'KCc'.includes(ch)
const isEye = (ch: string, _x: number, y: number): boolean => y >= 11 && y <= 16 && 'grRWTr'.includes(ch)

export const BULB_SVG = paths(ch => isBulb(ch))
export const BODY_SVG = paths(ch => !isBulb(ch))
export const BLINK_SVG = paths(isEye, '#1e7d91')
