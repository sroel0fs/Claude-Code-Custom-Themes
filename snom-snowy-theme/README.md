# Snowy Snom (snom-snowy)

A dark Claude Code desktop theme: a moonlit snowy pine forest (layered pixel pines, an aurora, moon beams,
drifting mist, three depths of falling snow, glittering drifts and a warm lantern) with an 8-bit Snom
traced from your reference sprite.

Snom is a bug, so it moves like one. On a 36 second loop it:

- **inches along** a few cells, head first: the body steps forward and its spines trail a cell behind, then catch up
- **flips** instantly at each end to face the other way
- **munches snow** with little head bobs, then hops and says "Snom!"
- **shivers** in the cold, then hops and asks "Snom?"
- all the while its icy spines sway and glint, and it breathes (its eyes stay put)

Dark mode only: night-blue tinted grays, a frosty ice-blue accent, and snow-white / ice-blue outlined chat bubbles.

## Install

```
/plugin marketplace add <path-to-this-folder>
/plugin install snom-snowy@snom-local
```

## Tweak

- Colors, blur and bubbles: `hooks/register.tsx`
- Forest, snow, timeline (`CRAWL_A`, `CRAWL_B`, `MUNCH`, `SAY_A`, `SAY_B`, `SHIVER`, `LOOP`, `TRAVEL`, `INCHES`): `hooks/scene.ts` (all motion is whole-cell and frame-stepped, so the pixel art never shimmers)
- Snom's 40 x 32 pixel grid and its layers (spines and body): `hooks/sprite.ts`

## Preview without installing

```
node tools/preview.mjs
```

writes `preview.html` (open it in a browser) and prints any contrast problems in the colors. Two UI pairs on the
darkest popover surface miss the design system's targets by 0.02:1; the stock theme is already under target
on both.

Snom is (c) Nintendo / Game Freak / The Pokemon Company; this is an unofficial fan theme. The sprite grid was
traced from a reference image for personal use; redraw it before sharing.
