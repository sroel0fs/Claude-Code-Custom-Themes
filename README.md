<div align="center">

<img src="assets/logo.png" alt="Logo" width="90">

# Claude Code Themes

**Custom themes that make the Claude Code desktop app feel like yours.**
Drop-in `.plugin` files. No build step. No config.

![Themes](https://img.shields.io/badge/themes-5-8A2BE2?style=for-the-badge)
![Format](https://img.shields.io/badge/format-.plugin-0A84FF?style=for-the-badge)
![Made for](https://img.shields.io/badge/made%20for-Claude%20Code-D97757?style=for-the-badge)
![Fan made](https://img.shields.io/badge/unofficial-fan%20made-2EA44F?style=for-the-badge)

</div>

---

## ✨ The collection

| Theme | Vibe | Mode | Version | Download |
| :-- | :-- | :--: | :--: | :-- |
| 📎 [**Clippy 98**](clippy-98-theme) | Windows 98 / Office 97 nostalgia: teal desktop, drifting paperclips, an animated Clippy | ☀️ Light | `0.1.0` | [`clippy-98-theme.plugin`](clippy-98-theme/clippy-98-theme.plugin) |
| 🟠 [**Pixel Rain**](pixel-rain-theme) | Slow Matrix-style orange pixel rain with Clawd stretching, typing and snoozing | 🌙 Dark | `0.2.0` | [`pixel-rain-theme.plugin`](pixel-rain-theme/pixel-rain-theme.plugin) |
| 🟣 [**Purple Pixel Rain**](purple-pixel-rain) | The same rain and Clawd, in violet | 🌙 Dark | `0.1.0` | [`purple-pixel-rain.plugin`](purple-pixel-rain/purple-pixel-rain.plugin) |
| ❄️ [**Snowy Snom**](snom-snowy-theme) | Moonlit snowy pine forest, aurora and an 8-bit Snom that inches along and says "Snom!" | 🌙 Dark | `0.1.3` | [`snom-snowy-theme.plugin`](snom-snowy-theme/snom-snowy-theme.plugin) |
| 🌿 [**Humid Bulbasaur**](bulbasaur-humid-theme) | Humid pixel forest, fireflies and fog, with a Bulbasaur that shouts "Lets get this place HUMID!" | 🌙 Dark | `0.1.0` | [`bulbasaur-humid-theme.plugin`](bulbasaur-humid-theme/bulbasaur-humid-theme.plugin) |

> Every theme lives in its own folder with its source, its own README and a ready-to-share `.plugin`.

---

## 🎞️ Highlights

- 🟠🟣 **Pixel Rain / Purple Pixel Rain**: 450 columns of slow rain on a canvas tuned for 4K, plus Clawd playing the desktop app's own stretch, laptop and snooze animations. Dark bubbles with a white outline for you and a colored outline for replies.
- ❄️ **Snowy Snom**: layered pixel pines, aurora, moon beams, three depths of falling snow and a warm lantern. Snom moves like a bug on a 36 second loop: it inches along, flips at each end, munches snow, shivers and speaks.
- 🌿 **Humid Bulbasaur**: layered trees, swaying vines and ferns, mist, fireflies and falling drops. About every 20 seconds Bulbasaur hops, speaks, and the fog rolls in.
- 📎 **Clippy 98**: details below.

---

## 📎 Clippy 98

A love letter to the classic desktop.

- 🖥️ **Teal desktop backdrop**, the unmistakable Windows 98 look
- 📎 **Slow drifting paperclips** floating across the scene
- 🧑‍💼 **Animated Clippy** on his notepad: he bobs, blinks and raises an eyebrow
- 🪟 **Your messages are tiny Windows 98 windows**: raised 3D frame, navy title bar, close button
- 💬 **Replies are tooltip-yellow balloons** with a crisp one-pixel border
- 🎨 **Authentic palette**: `#C0C0C0` button face · `#000080` navy · `#008080` teal · `#FFFFE1` tooltip
- 🧩 **100% vector**: sharp at any size, no image assets

<div align="center">

| `#C0C0C0` | `#000080` | `#008080` | `#FFFFE1` |
| :-: | :-: | :-: | :-: |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-C0C0C0?style=flat-square) | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-000080?style=flat-square) | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-008080?style=flat-square) | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-FFFFE1?style=flat-square) |
| Button face | Navy | Teal | Tooltip |

</div>

---

## 🚀 Install

1. Download the `.plugin` file of the theme you want from its folder (or from the table above).
2. Add it to the Claude desktop app through its plugin installer.
3. Start a new session. The theme applies on `session.start`.

## 🛠️ Customize

Each theme is plain TypeScript, so tweaking it is quick:

| What | Where |
| :-- | :-- |
| Colors, message bubbles, fonts | `hooks/register.tsx` |
| Backdrop, animations, characters | `hooks/scene.ts` |
| Sprite art | `hooks/sprite.ts` |

## 📦 Repository layout

```
claude-code-themes/
├── assets/                      # README logo (purple, readable on light and dark)
├── build-plugins.ps1            # builds a .plugin for every theme folder
├── README.md
├── bulbasaur-humid-theme/
├── clippy-98-theme/
├── pixel-rain-theme/
├── purple-pixel-rain/
└── snom-snowy-theme/
    ├── .claude-plugin/          # plugin.json (+ marketplace.json)
    ├── hooks/                   # register.tsx · scene.ts · sprite.ts · make-colors.js
    ├── README.md
    └── snom-snowy-theme.plugin  # the file you distribute (every theme has one)
```

### Adding a new theme

1. Create a new folder next to the others with a `.claude-plugin/plugin.json` and a `hooks/` directory.
2. Run the packager:

```powershell
.\build-plugins.ps1
```

Every theme folder gets a fresh `<theme>.plugin` inside it.

---

## ⚖️ Notes

These are unofficial fan themes made for personal use. Clippy is a Microsoft character; Snom and Bulbasaur are © Nintendo / Game Freak / The Pokémon Company; Clawd is Anthropic's. The sprites were traced or redrawn from references, so redraw the characters before distributing publicly.

<div align="center">

<sub>Made with 💜 for Claude Code</sub>

</div>
