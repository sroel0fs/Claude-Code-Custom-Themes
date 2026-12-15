import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Dark warm brown, tinted grays, Claude orange for the accent.
const { theme, problems } = makeColors({
  label: 'Pixel Rain',
  only: 'dark',
  roles: { accent: '#ff9a76', danger: '#ff6b6b', success: '#6fd49a', warning: '#ffcc66', pro: '#b79cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#15110f',
        'surface-1': '#1c1613',
        'surface-2': '#241c18',
        'surface-3': '#241c18',
        'text-primary': '#f4ebe4',
        'text-secondary': '#d3c4b8',
        'text-muted': '#ad9d90',
      },
    },
  },
})

// Both bubbles are dark with the same shape: the person's has a white outline, the reply an orange one.
const BUBBLE: ThemeMessageRule = {
  backgroundColor: '#0c0908',
  color: 'text-primary',
  radius: 18,
  paddingX: 16,
  paddingY: 12,
  borderWidth: 2,
}
const MINE: ThemeMessageRule = { ...BUBBLE, borderColor: '#ffffff' }
const REPLY: ThemeMessageRule = { ...BUBBLE, borderColor: '#d97757' }

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'pixel-rain', glass: { blur: 1, tint: '#0e0b0a', opacity: 0.45 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: { UserMessage: MINE, AssistantMessage: REPLY },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      // An older build may not take `style`: set the look again without it.
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Slow dense Matrix-style orange pixel rain with a small Clawd that stretches, types on a laptop and snoozes" isInteractive />
  })
}
