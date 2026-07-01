# Changelog

All notable changes to CharSwitch Pro.

## [2.2.0] — 2026-07-01

### Added
- **Chat quick-switch (`#` mode).** Type `#` in the command palette to list the current character's past chats and jump straight into one. The active chat is marked "current", and text after `#` filters by chat name or last message.
- **Layout & density.** Choose **List** or **Grid** and **Comfortable** or **Compact** for both the quick menu and the palette's character/group sections. Grid auto-fits columns to the available width; compact fits more on screen.
- **Recently switched.** The quick menu and palette surface your last 5 switched characters/groups at the top of the idle view, so repeat-switching is a single move. Persisted across reloads.
- **Clear recents.** A small × on the "Recently switched" header (quick menu and palette) clears the recent list.
- **Clear (×) in search.** Both search fields show a clear button when they contain text; clearing keeps focus and the menu open.
- **Settings descriptions.** Each setting now has a short description and the panel opens with a brief intro.

### Changed
- The command palette honors **Sort favorites first**, floating favorites to the top of the Characters and Groups sections to match the quick menu.

### Performance
- **Lazy avatar loading.** Avatars load as their row or tile scrolls into view (shared `IntersectionObserver` with a small lookahead and `Image.decode()` before paint), so opening a large list is fast and light.
- **Event-driven layout detection.** Theme/layout detection reacts to changes via `MutationObserver` plus a short startup check, instead of continuous polling.

### Fixed
- Palette character avatars now render reliably (they load onto the rendered element).
- Quick menu and palette result lists scroll correctly when content exceeds the available height, including grid layout with many characters.
- The hover preview hides when the menu closes and is guarded against stale async results, so it never shows the wrong snippet.
- The preview snippet cache reuses results instead of re-fetching on every hover.
- Touch long-press preview honors the `longPressMs` setting.

## [2.1.0] — 2026-04-27

Full mobile / touch device support.

### Added
- **Long-press** on the drawer icon opens the quick menu on touch devices.
- **Floating action button** for mobile — draggable, repositionable, auto-shown on touch devices. Modes: `auto` / `always` / `never`, with position saved across reloads.
- Palette opens **full-screen** on narrow viewports and touch devices.
- **Long-press to preview** a character's last message.
- iOS-safe inputs (`font-size: 16px`) and **safe-area insets** for notched / gesture-bar devices.
- Haptic feedback on long-press where available.
- Finger-friendly 44–48px touch targets across chips, list items, settings rows, and inputs.

### Changed
- Hotkey recorder and keyboard hints hidden on touch / no-hover devices.
- Orientation change and resize refresh the floating button (debounced).

### Settings
- `showMobileFab` — `auto` / `always` / `never` (default `auto`).
- `mobilePreviewTap` — toggle long-press-to-preview.
- `longPressMs` — long-press duration, 200–2000ms (default 450).

## [2.0.0] — 2026-04-27

Fork of SillyTavern-CharSwitch v1.0.1 by LenAnderson. Maintained by aceenvw.

### Added
- **Settings UI** in the Extensions drawer.
- **Fuzzy search** at the top of the quick menu.
- **Tag filter chips** using SillyTavern's native `tag_map`.
- **Keyboard navigation** (↑ ↓ Enter Esc) in the quick menu and palette.
- **Chat preview tooltip** on hover, with on-demand caching.
- **Command palette** — global hotkey (default `Ctrl+Shift+K`) opening a unified search overlay, with modes for characters/groups/chats/actions, `/` commands, `>` actions, and `@` tags.
- **Chat content search** across past chats.
- **Quick actions** — new chat, close sidebar, toggle persona, regenerate, continue, open settings.
- **Slash command** — `/charswitch [query]` and the `/cswp` alias.
- **Hotkey recorder** in settings.
- **i18n** — English (primary) and Russian.
- `auto_update: true` in the manifest.

### Changed
- Uses `getThumbnailUrl('avatar', file, true)` for thumbnails.
- Uses the modern `SlashCommandParser.addCommandObject(SlashCommand.fromProps({...}))` pattern.
- CSS rewritten with a `cswp--` prefix and SmartTheme variables, respecting light/dark/custom themes.
- Composite group avatars cached by member list.

## [1.0.1] — 2024-09 · original by LenAnderson

- Right-click drawer context menu with recent characters/groups.
- Live-rendered composite group avatars.
- Optional favorite-first sorting.
- Avatar overlay on the drawer icon.
