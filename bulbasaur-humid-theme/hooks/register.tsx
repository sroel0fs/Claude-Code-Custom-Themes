import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Deep forest greens with tinted grays, Bulbasaur teal for the accent.
const { theme, problems } = makeColors({
  label: 'Humid Bulbasaur',
  only: 'dark',
  roles: { accent: '#6ec6cb', danger: '#ff7b6b', success: '#89bf58', warning: '#ffcc66', pro: '#b79cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c1611',
        'surface-1': '#111d16',
        'surface-2': '#17261d',
        'surface-3': '#17261d',
        'text-primary': '#eaf4e4',
        'text-secondary': '#c3d6bd',
        'text-muted': '#9db39a',
      },
    },
  },
})

// Both bubbles are dark and leafy: yours has a pale mint outline, the reply a bulb-green one.
const BUBBLE: ThemeMessageRule = {
  backgroundColor: '#08130d',
  color: 'text-primary',
  radius: 18,
  paddingX: 16,
  paddingY: 12,
  borderWidth: 2,
}
const MINE: ThemeMessageRule = { ...BUBBLE, borderColor: '#d9f2cf' }
const REPLY: ThemeMessageRule = { ...BUBBLE, borderColor: '#5fae4f' }

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'humid-forest', glass: { blur: 1, tint: '#07120c', opacity: 0.4 } },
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

    return <Svg source={SCENE} alt="A humid pixel forest with drifting mist and fireflies, and an 8-bit Bulbasaur who hops and says: Lets get this place HUMID!" isInteractive />
  })
}
