# Humid Bulbasaur (bulbasaur-humid)

A Claude Code desktop theme: a humid pixel forest (layered trees, swaying vines and ferns, drifting mist,
rising vapor, falling drops, fireflies) with an 8-bit Bulbasaur whose bulb sways and who blinks. Every so
often (about every 20 seconds) it hops, says "Lets get this place HUMID!" and the fog rolls in.

## Install

```
/plugin marketplace add <path-to-this-folder>
/plugin install bulbasaur-humid@bulbasaur-local
```

## Tweak

- Colors, blur and bubbles: `hooks/register.tsx`
- Forest, particles, speech timing (`SAY_A`, `SAY_B`, `SHOW`, `LOOP`): `hooks/scene.ts`
- Bulbasaur's 35 x 32 pixel grid: `hooks/sprite.ts` (traced from a grid reference earlier; personal use,
  redraw before sharing)

Bulbasaur is (c) Nintendo / Game Freak / The Pokemon Company; this is an unofficial fan theme.
