# Hearthlight in School Games Hub

Hearthlight is by the Hearthlight authors (github.com/Hearthlight/hearthlight.github.io), MIT licence (LICENSE, kept as it is).
School Games Hub runs it inside Class Live (docs/HEARTH-PLAN.md) and as a single-player game on the pupils' home page (docs/HEARTHLIGHT-PLAN.md, hub mode `solo`). Changes from the original:

- Left out: server/, tools, tests, the de/es/fr/it translations (English only), og/twitter/canonical tags and the project links.
- `config.js`: reads the Cloudflare room address and pad id from the page's hash; no counters, online relay, online saves or links.
- `src/hub/hub.js` (new): the lobby card, boons from Class Live (`applyBoon`), and the game's state for the big screen.
- `src/party/net.js`: the relay address may already have a `?`.
- `src/party/party.js`, `host.js`: no QR code, invite, language, chat or saves options in hub mode.
- `src/pad/pad.js`: the hub gives the pad its id and party code; joins straight away under the crew's name; no chat or host menu buttons; a crewmate taking over mid-game goes straight to the controls; on a sideways pad the lobby line sits under the Talents and Gear buttons.
- `src/game.js`, `src/main.js`: straight into Party mode, and the hub link.
- `src/i18n.js`: English only.

Single-player (hub mode `solo`, `{ solo: true }` in the hash):
- `src/hub/hub.js`: `HUB` means Class Live only; `HUB_SOLO`, `hubAsk(kind)` (asks the page round the frame for a maths question, the game paused) and `hubMorning` (3 questions after waking).
- `src/game.js`: straight into the solo story (Continue, or a new hero); English, quick chat only; Play opens only Continue / New Game.
- `src/ui/menu.js`: no Play with your phone, Chat, Big screen, Language or Saves & backups rows.
- `src/ui/creator.js`: on an upright screen the top card starts under the page's Hub, help and lantern buttons.
- `src/ui/shop.js`: a buy is paid with a right answer. `src/solo/wild.js`: a chest opened with a right answer gives half as much again. `src/story/story.js`: the treasure chest (900¢ when right) and town projects (funded on a right answer). `src/scenes/world.js`: morning maths after waking.
