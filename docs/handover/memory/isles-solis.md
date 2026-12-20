---
name: isles-solis
description: Sky Isles sky clock from Solis Isle (MIT), PR #1443 18 Dec 2026; other ideas declined
---
18 Dec 2026 NZ: James asked if Solis Isle (AaronSanthosh/solis-isle, MIT, #20 on "More reusable games" page) can improve Sky Isles. Card offered 4 ideas (airship orders, sky clock, kiwi pet, helpful neighbours). James: "Do 2 only" = Sky clock ONLY. Don't build the other three unless he asks.
- Sky clock: src/games/isles/skyClock.ts (skyTime(turnsLeft): used 0-1 morning, 2-3 noon, 4 golden, 5+ twilight), IslandPicture `sky` prop (own island only), CSS tint (stage ::before + .si-skylight masked to base art), .si-lamp lanterns, .si-firefly; chip top-centre. Looks only. Test lines inside Guide.test.tsx (no new test). Credit in src/games/isles/art/CREDITS.md. PR #1443.
