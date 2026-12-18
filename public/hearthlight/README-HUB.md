# Hearthlight in School Games Hub

Hearthlight is by the Hearthlight authors (github.com/Hearthlight/hearthlight.github.io), MIT licence (LICENSE, kept as it is).
School Games Hub runs it inside Class Live (docs/HEARTH-PLAN.md). Changes from the original:

- Left out: server/, tools, tests, the de/es/fr/it translations (English only), og/twitter/canonical tags and the project links.
- `config.js`: reads the Cloudflare room address and pad id from the page's hash; no counters, online relay, online saves or links.
- `src/hub/hub.js` (new): the lobby card, boons from Class Live (`applyBoon`), and the game's state for the big screen.
- `src/party/net.js`: the relay address may already have a `?`.
- `src/party/party.js`, `host.js`: no QR code, invite, language, chat or saves options in hub mode.
- `src/pad/pad.js`: the hub gives the pad its id and party code; joins straight away under the crew's name; no chat or host menu buttons; a crewmate taking over mid-game goes straight to the controls.
- `src/game.js`, `src/main.js`: straight into Party mode, and the hub link.
- `src/i18n.js`: English only.
