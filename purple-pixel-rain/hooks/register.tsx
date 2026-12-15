import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Dark violet-tinted grays, purple accent.
const { theme, problems } = makeColors({
  label: 'Pixel Rain',
  only: 'dark',
  roles: { accent: '#c4a5ff', danger: '#ff6b6b', success: '#6fd49a', warning: '#ffcc66', pro: '#f0a0ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#100d18',
        'surface-1': '#171222',
        'surface-2': '#1f192e',
        'surface-3': '#1f192e',
        'text-primary': '#f1ecfa',
        'text-secondary': '#cfc6e2',
        'text-muted': '#a89ec4',
      },
    },
  },
})

// Both bubbles are dark with the same shape: the person's has a white outline, the reply a purple one.
const BUBBLE: ThemeMessageRule = {
  backgroundColor: '#09070f',
  color: 'text-primary',
  radius: 18,
  paddingX: 16,
  paddingY: 12,
  borderWidth: 2,
}
const MINE: ThemeMessageRule = { ...BUBBLE, borderColor: '#ffffff' }
const REPLY: ThemeMessageRule = { ...BUBBLE, borderColor: '#8f63d6' }

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'pixel-rain', glass: { blur: 1, tint: '#0b0912', opacity: 0.45 } },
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

    return <Svg source={SCENE} alt="Slow dense Matrix-style purple pixel rain with a small Clawd that stretches, types on a laptop and snoozes" isInteractive />
  })
}
