import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Night-blue tinted grays with a frosty ice-blue accent, the same blue as Snom's outline, lightened.
const { theme, problems } = makeColors({
  label: 'Snowy Snom',
  only: 'dark',
  roles: { accent: '#7fb4ee', danger: '#ff7b8a', success: '#7fd6b0', warning: '#ffcf70', pro: '#b79cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#080e1a',
        'surface-1': '#0d1626',
        'surface-2': '#131f35',
        'surface-3': '#131f35',
        'text-primary': '#eaf2ff',
        'text-secondary': '#c3d3ea',
        'text-muted': '#9bb0cc',
      },
    },
  },
})

// Both bubbles are dark and wintry: yours has a snow-white outline, the reply an ice-blue one.
const BUBBLE: ThemeMessageRule = {
  backgroundColor: '#060c18',
  color: 'text-primary',
  radius: 18,
  paddingX: 16,
  paddingY: 12,
  borderWidth: 2,
}
const MINE: ThemeMessageRule = { ...BUBBLE, borderColor: '#dcecff' }
const REPLY: ThemeMessageRule = { ...BUBBLE, borderColor: '#5a8fd0' }

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'snowy-forest', glass: { blur: 1, tint: '#050b17', opacity: 0.4 } },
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

    return <Svg source={SCENE} alt="A snowy pixel pine forest at night with falling snow, a moon and an aurora, and an 8-bit Snom that inches along like a caterpillar, munches snow, shivers and says: Snom!" isInteractive />
  })
}
