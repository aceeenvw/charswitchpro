<div align="center">

```
        ╔══════════════════════════════════════════════════════╗
        ║                                                      ║
        ║         ⊹  C H A R S W I T C H   P R O  ⊹            ║
        ║                                                      ║
        ║          A power-user switcher for SillyTavern        ║
        ║                                                      ║
        ╚══════════════════════════════════════════════════════╝
```

**Switch characters in a blink · Fuzzy search · Global command palette · Tag filtering**

[![Version](https://img.shields.io/badge/version-2.2.0-7aa?style=flat-square&labelColor=1a1a1a)](./CHANGELOG.md)
[![SillyTavern](https://img.shields.io/badge/SillyTavern-1.13%2B-c99?style=flat-square&labelColor=1a1a1a)](https://github.com/SillyTavern/SillyTavern)
[![Platform](https://img.shields.io/badge/platform-desktop%20%C2%B7%20mobile-b9b?style=flat-square&labelColor=1a1a1a)](#-mobile)
[![Author](https://img.shields.io/badge/author-aceenvw-9c9?style=flat-square&labelColor=1a1a1a)](https://github.com/aceeenvw)
[![Build](https://img.shields.io/badge/build-plain%20JS%20%C2%B7%20no%20bundler-bbb?style=flat-square&labelColor=1a1a1a)](#-tech-stack)
[![i18n](https://img.shields.io/badge/i18n-EN%20%C2%B7%20RU-aaf?style=flat-square&labelColor=1a1a1a)](./i18n)

[ Features ](#-features) · [ Install ](#-install) · [ Usage ](#-usage) · [ Settings ](#-settings) · [ Mobile ](#-mobile) · [ Changelog ](./CHANGELOG.md)

</div>

---

## ⟡ Overview

**CharSwitch Pro** turns character switching into a one-gesture move. Right-click the
character drawer for an instant quick menu, or summon a VSCode-style command palette
from anywhere with a hotkey. Search by name, filter by tag, jump between a character's
past chats, and run quick actions — all without leaving the keyboard.

It's a single drop-in module: no bundler, no build step, no external dependencies. It
reads your live SillyTavern data and follows your active theme automatically.

A modernized fork of [SillyTavern-CharSwitch](https://github.com/LenAnderson/SillyTavern-CharSwitch)
by **LenAnderson**, rebuilt with a command palette, fuzzy search, a settings UI,
full mobile support, and more.

---

## ◆ Features

<table>
<tr>
<td width="50%" valign="top">

### ◇ Quick Menu

Right-click (or long-press) the drawer icon.

- ✦ **Recently switched** — your last 5 jumps, pinned on top
- ✦ **Fuzzy search** — instant filter, one-tap clear
- ✦ **List or grid layout** — comfortable or compact density
- ✦ **Tag filter chips** — native SillyTavern tags
- ✦ **Keyboard nav** — `↑` `↓` `Enter` `Esc`
- ✦ **Chat preview** — peek a character's last message
- ✦ **Favorites first** — optional sort + gold highlight

</td>
<td width="50%" valign="top">

### ◈ Command Palette

Global hotkey: **`Ctrl+Shift+K`** (rebindable).

- ✦ **Unified search** across every content type
- ✦ **Recents + favorites** surfaced first
- ✦ **Mode prefixes** — `/ > @ #` for targeted search
- ✦ **Chat content search** — find past chats by what was said
- ✦ **Jump between a character's chats** with `#`
- ✦ **Quick actions** & **slash-command** runner

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ◇ Settings Panel

A real UI, not JSON editing.

- ✦ Toggles, dropdowns, numeric inputs
- ✦ Layout & density pickers
- ✦ **Hotkey recorder** — click & press any combo
- ✦ Clean sectioned layout with descriptions
- ✦ Applies instantly

</td>
<td width="50%" valign="top">

### ◈ Built Well

Lean, modern, theme-aware.

- ✦ Follows your SmartTheme colors
- ✦ **Lazy-loaded avatars** — fast opens, light on the GPU
- ✦ Event-driven, no idle polling
- ✦ Quiet, namespaced console output
- ✦ Legacy settings migrated automatically

</td>
</tr>
</table>

---

## ⟡ Palette Modes

The palette is context-aware. Type a prefix to focus your search:

<div align="center">

| Prefix | Mode | Example | Shows |
|:---:|---|---|---|
| _(none)_ | **Default** | `alice` | Characters · Groups · Chats · Actions |
| `/` | **Commands** | `/sendas` | Registered slash commands |
| `>` | **Actions** | `>regen` | Quick actions |
| `@` | **Tags** | `@nsfw` | Characters with a matching tag |
| `#` | **Chats** | `#` | The current character's past chats |

</div>

### Quick actions

```
  ◦  New chat with current character
  ◦  Close right sidebar
  ◦  Open persona selector
  ◦  Regenerate last message
  ◦  Continue last message
  ◦  Open CharSwitch Pro settings
```

---

## ◆ Install

### From the SillyTavern UI

1. Open **Extensions → Manage Extensions → Install from URL**
2. Paste:
   ```
   https://github.com/aceeenvw/charswitchpro.git
   ```
3. Reload SillyTavern.

### Manual clone

```bash
cd /path/to/SillyTavern/public/scripts/extensions/third-party
git clone https://github.com/aceeenvw/charswitchpro.git
```

### Symlink (for development)

```bash
ln -s /path/to/your/local/charswitch-fork \
      /path/to/SillyTavern/public/scripts/extensions/third-party/charswitchpro
```

The folder name is flexible — the extension resolves its own install path at runtime,
so any name works. After install, reload SillyTavern; it appears as
**⊹ CHARSWITCH PRO ⊹** in the Extensions drawer.

---

## ◆ Usage

### Quick menu

```
  Right-click the right drawer icon
  └─ Recently switched shown up top
     ├─ Type to filter (fuzzy) · × to clear
     ├─ Click a tag chip to narrow
     ├─ Hover a character for a chat preview
     └─ ↑↓ navigate · Enter select · Esc close
```

### Command palette

```
  Press Ctrl+Shift+K (anywhere)
  └─ Type to search characters, groups, chats, actions
     ├─ /  →  slash commands
     ├─ >  →  quick actions
     ├─ @  →  filter by tag
     └─ #  →  current character's past chats
```

### Slash command

```
  /charswitch                 open the palette
  /charswitch alice           open the palette, pre-filtered
  /cswp                       short alias
```

---

## ⟡ Settings

Open **Extensions → ⊹ CHARSWITCH PRO ⊹**.

<table>
<thead>
<tr><th align="left">Section</th><th align="left">Setting</th><th align="center">Default</th></tr>
</thead>
<tbody>
<tr><td><b>Quick Menu</b></td><td>Show current character avatar on drawer icon</td><td align="center"><code>on</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Sort favorites first</td><td align="center"><code>off</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Show only favorites</td><td align="center"><code>off</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Highlight favorites</td><td align="center"><code>on</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Characters shown in menu</td><td align="center"><code>12</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Layout</td><td align="center"><code>List</code></td></tr>
<tr><td><b>Quick Menu</b></td><td>Density</td><td align="center"><code>Comfortable</code></td></tr>
<tr><td><b>Palette</b></td><td>Enable command palette (global hotkey)</td><td align="center"><code>on</code></td></tr>
<tr><td><b>Palette</b></td><td>Palette hotkey</td><td align="center"><code>Ctrl+Shift+K</code></td></tr>
<tr><td><b>Palette</b></td><td>Enable chat content search</td><td align="center"><code>on</code></td></tr>
<tr><td><b>Advanced</b></td><td>Show last message preview on hover</td><td align="center"><code>on</code></td></tr>
<tr><td><b>Advanced</b></td><td>Cache composite group avatars</td><td align="center"><code>on</code></td></tr>
</tbody>
</table>

### Rebinding the hotkey

1. Click the **Palette hotkey** field — it highlights and shows `...`
2. Press your combination (include at least one of `Ctrl` / `Shift` / `Alt` / `Cmd`)
3. Release — the binding saves immediately. Press `Esc` to cancel.

---

## ⟡ Mobile

CharSwitch Pro is fully usable on phones and tablets. It detects touch devices and
adapts its gestures and layout automatically.

<table>
<tr>
<th align="left">Interaction</th><th align="left">Desktop</th><th align="left">Mobile / Touch</th>
</tr>
<tr><td>Open quick menu</td><td>Right-click drawer icon</td><td><b>Long-press</b> drawer icon</td></tr>
<tr><td>Open command palette</td><td><code>Ctrl+Shift+K</code></td><td><b>Floating button</b> · or <code>/charswitch</code></td></tr>
<tr><td>Character preview</td><td>Hover</td><td><b>Long-press</b> a list item</td></tr>
<tr><td>Navigate results</td><td>Arrow keys</td><td>Tap</td></tr>
<tr><td>Close overlays</td><td><code>Esc</code></td><td>Tap outside / back gesture</td></tr>
</table>

- ✦ **Draggable floating button** — reposition anywhere; position is saved
- ✦ **Full-screen palette** on narrow viewports
- ✦ **Finger-friendly targets** and grid tiles
- ✦ **Haptic feedback** on long-press where supported
- ✦ **Safe-area aware** for notches and gesture bars

Mobile options live under **⊹ CHARSWITCH PRO ⊹ → Mobile / Touch**:

| Setting | Default | Options |
|---|---|---|
| Floating button | `Auto` | `Auto` (touch only) · `Always` · `Never` |
| Long-press for preview | `on` | toggle |
| Long-press duration | `450ms` | `200–2000ms` |

---

## ⟡ Tech Stack

<div align="center">

| Layer | Technology |
|---|---|
| Language | Vanilla JavaScript (ESM) |
| DOM | Native + jQuery (ships with SillyTavern) |
| Styling | Plain CSS, SmartTheme variables |
| i18n | JSON resource files — `en-us` · `ru-ru` |
| Build | None — drop-in install |
| Dependencies | Zero external |

</div>

Everything resolves to current SillyTavern core modules:

```js
script.js        → characters, events, selectCharacterById,
                   getThumbnailUrl, getPastCharacterChats, openCharacterChat
extensions.js    → extension_settings, getContext
group-chats.js   → groups, openGroupById, selected_group
tags.js          → tag_map, tags
slash-commands/  → SlashCommand, SlashCommandParser, ARGUMENT_TYPE
```

---

## ⟡ File Layout

```
<install-folder>/
├── manifest.json     Extension metadata · i18n registration
├── index.js          Main module (commented sections)
├── style.css         SmartTheme-aware styles
├── i18n/
│   ├── en-us.json    English (primary)
│   └── ru-ru.json    Russian
├── README.md         This file
└── CHANGELOG.md      Version history
```

---

## ◆ Credits

**[LenAnderson](https://github.com/LenAnderson)** — creator of the original
[SillyTavern-CharSwitch](https://github.com/LenAnderson/SillyTavern-CharSwitch).
The core idea, the composite group-avatar canvas, and Discord-layout detection
originate from their work.

**[SillyTavern](https://github.com/SillyTavern/SillyTavern) team & contributors** —
for the platform and the extension APIs this builds on.

**Inspiration** — VSCode & Raycast command palettes, and the floating-menu pattern
from the SillyTavern extension ecosystem.

Maintained by **aceenvw**.

---

<div align="center">

```
    ⊹                                                               ⊹
         Built with care for the SillyTavern community.
    ⊹                                                               ⊹
```

</div>
