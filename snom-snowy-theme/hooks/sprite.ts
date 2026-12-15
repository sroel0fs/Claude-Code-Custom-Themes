// An 8-bit Snom on a 40 x 32 grid, traced cell for cell from the reference sprite you supplied
// (personal use; redraw before sharing). '.' is empty.
//   W white   l pale ice   B ice-blue outline   k black (eyes and the underside)
// The sprite is split into layers so each part can move on its own:
//   CREST  rows 0-8 : the icy spines on its back, which sway and glint
//   BODY   the rest : eyes included, which never move

const ROWS = [
  '....................BBB.................',
  '...................BlllB................',
  '.............BBB..BllWllB...............',
  '............BlllBBllWWWllB..............',
  '...........BllWWlBlWWlWWllB.............',
  '...........BlWWWBllWllWWWlB.............',
  '..........BlWlllBlWllllWWllB............',
  '..........BlWllllllllllWWWlB............',
  '.........BllllllllllllllWWllB...........',
  '......BBBBBBBllllllllllllllllBBBBBBB....',
  '..BBBBlllllllBlllllWWBBBBBBBBlllllllB...',
  '.BlllBlWWWWWlllllWWBBWWWWWWWWBBllWWllB..',
  'BllWWBlWlWWllllWWWBWWWWWWWWWWWWBllWWlB..',
  'BlWWWBlWlllllWWWWBWWWWWWWWWWWWWWBlWllB..',
  'BllWlBllWlllWWWWBWWWWWWWWWWWWWWWWBWlB...',
  '.BlWllBllllWWWWBWWWWWWWWWWWWWWWWWWBlB...',
  'BBllWlBlllWWWWWBWWWWWWWWWWWWWWWWWWWBB...',
  'BlBllWBllWWWWWBWWWWWWWWWWWWWWWWWWWWWk...',
  'BlWBlllBlWWWWWBWWWWWWWWWWWWWWWWWWWWWk...',
  '.BlWBlllWWWWWWBWWWWWWWWWWWWWWWWWWWWWWB..',
  '..BlBlllWWWWWBWWWWWWWWWWWWWWWWWWWWWWWk..',
  '...BlllWWWWWWBWWWWWWWWWWWWWWWWWWWWWWWk..',
  '..BllllWWWWWWBWWWWWWWWWWWWWWWWWWWWWWWk..',
  '.BllWllBWWWWWBWWWWWWWWWWWWWWWWWWWWWWWk..',
  '.BlWWlBWlWlWWBWWWWWWWWWWWWWWWkWWWWWWWWB.',
  'BllWlBllWlWlWBWWWWWWWWWWWWWWWWkWWWWWWWWk',
  'BlWlBllWlWlWlBlWkkWWWWWWWWWWWWWBWWWWWWWk',
  'BllWBlllWlWlWlBlkkkWWWWWWWWWWWWkWWWWWWWk',
  '.BlllBlllWlWlWBWBkkWlWWWWWWWWWWklWWWWWk.',
  '..BBBBBlllWBWBWBWlWlWlWlWlWlWWklWlWlWk..',
  '.......BBBBBBBBkBWlWlWlWlWlWkkBWlWlWk...',
  '................kkkkkkkkkkkkkkkkkkkk....',
]

const PALETTE: Record<string, string> = {
  W: '#ffffff',
  l: '#c6dff7',
  B: '#5079bc',
  k: '#000000',
}

export const SPRITE_W = 40
export const SPRITE_H = 32

type Keep = (ch: string, x: number, y: number) => boolean

const paths = (keep: Keep, recolor?: string): string => {
  const byColor = new Map<string, string>()

  ROWS.forEach((row, y) => {
    let x = 0

    while (x < row.length) {
      const ch = row.charAt(x)

      if (ch === '.' || !keep(ch, x, y)) {
        x++
        continue
      }

      // a run of the same color, kept cell by cell, is one rectangle
      let end = x + 1

      while (end < row.length && row.charAt(end) === ch && keep(ch, end, y)) {
        end++
      }

      const color = recolor ?? PALETTE[ch] ?? '#ff00ff'
      byColor.set(color, (byColor.get(color) ?? '') + `M${x} ${y}h${end - x}v1h-${end - x}z`)
      x = end
    }
  })

  return [...byColor.entries()].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('')
}

// the spines on top of its back
const isCrest: Keep = (_ch, _x, y) => y <= 8
export const CREST_SVG = paths(isCrest)
export const BODY_SVG = paths((ch, x, y) => !isCrest(ch, x, y))
