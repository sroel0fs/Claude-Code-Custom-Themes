import type { Register, ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Windows 98 / Office 97 palette: button-face gray, navy title bars, teal desktop, tooltip yellow.
const { theme, problems } = makeColors({
  label: 'Clippy 98',
  only: 'light',
  roles: { accent: '#000080', danger: '#b00000', success: '#006400', warning: '#7a5a00', pro: '#800080' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#c0c0c0',
        'surface-1': '#c0c0c0',
        'surface-2': '#e4e1da',
        'surface-3': '#e4e1da',
        'text-primary': '#000000',
        'text-secondary': '#2b2b2b',
        'text-muted': '#444444',
      },
    },
  },
})

// Clippy's speech balloon: tooltip yellow with a one-pixel black border.
const BALLOON = {
  viewBox: 16,
  slice: 4,
  paths: [
    { d: 'M0 0H16V16H0Z', color: '#000000' },
    { d: 'M1 1H15V15H1Z', color: '#ffffe1' },
  ],
}

// Your messages are little Windows 98 windows: raised frame, navy title bar, close button.
const WINDOW = {
  viewBox: 44,
  slice: 20,
  paths: [
    { d: 'M0 0H44V44H0Z', color: '#c0c0c0' },
    { d: 'M0 0H44V1H1V44H0Z', color: '#dfdfdf' },
    { d: 'M44 0V44H0V43H43V0Z', color: '#000000' },
    { d: 'M1 1H43V2H2V43H1Z', color: '#ffffff' },
    { d: 'M43 1V43H1V42H42V1Z', color: '#808080' },
    { d: 'M3 3H41V19H3Z', color: '#000080' },
    { d: 'M5 5H17V6H5Z', color: '#1084d0' },
    { d: 'M29 5H41V17H29Z', color: '#c0c0c0' },
    { d: 'M29 5H40V6H30V16H29Z', color: '#ffffff' },
    { d: 'M41 5V17H29V16H40V5Z', color: '#000000' },
    { d: 'M32 8H34L38 14H36ZM36 8H38L34 14H32Z', color: '#000000' },
  ],
}

const MINE: ThemeMessageRule = {
  backgroundColor: '#c0c0c0',
  color: '#000000',
  radius: 0,
  paddingX: 14,
  paddingTop: 30,
  paddingBottom: 12,
  shadow: { x: 3, y: 3, blur: 0, color: '#00000066' },
  fill: { vector: WINDOW },
}

const REPLY: ThemeMessageRule = {
  backgroundColor: '#ffffe1',
  color: '#000000',
  radius: 0,
  paddingX: 14,
  paddingY: 10,
  shadow: { x: 3, y: 3, blur: 0, color: '#00000066' },
  fill: { vector: BALLOON },
}

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'clippy-desktop', glass: false },
  overrideColorScheme: 'light',
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 22 },
    Heading: { fontFamily: ['sans'], fontWeight: 'bold', color: '#000080' },
    UserMessage: MINE,
    AssistantMessage: REPLY,
    ToolUse: { color: '#000000', fontFamily: ['mono'], backgroundColor: '#d4d0c8', paddingX: 8, radius: 0 },
  },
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

    return <Svg source={SCENE} alt="A teal Windows 98 desktop with tiny paperclips drifting down and Clippy bobbing on his notepad" isInteractive />
  })
}
