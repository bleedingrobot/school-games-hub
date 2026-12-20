---
name: tinytown
description: Tiny Town (id tinytown), town builder from Little City (MIT) with maths brick carts: build, PRs, what's left
---

James, 17 Dec 2026 NZ: game from github.com/yaoderek/littlecity.io (MIT, Derek Yao). Picked name **Tiny Town** on a card.
- Little City copied into vendor/littlecity (LICENSE + README of hub changes: no analytics, shared AudioContext, no share/tip links, no auto-grown towns, no nuke, edit guard). Credit on How to play.
- Maths: every building piece = 1 brick (trees/land free, erase refunds), start 40; Get bricks = cart of 5 questions, 5 bricks/right +5 perfect; 8 carts/day (James 18 Dec, PR #1418; was 6), points from first 5. Server decodes saved town and counts bricks.
- Helper: Pip the pūkeko (Bella clips, made locally in the cloud container with Kokoro: ~/kokoro works there).
- Migration 20261218042235_tinytown.sql (renumbered twice as other games merged first); quests tinytown-daily (1 cart, 5 of 7 days) / tinytown-total (8 carts); trophy tinytown-trophy at 500 pieces; 8 achievements.
- LIVE 17 Dec 2026 NZ: PR #1370 (build + all paintings, Test and publish green). Switch-on PR #1384 (TINYTOWN_ON + What's new). Paintings via RC on JamesGaming (James's gaming PC) (local ComfyUI 127.0.0.1:8188; Tailscale address refused); Pip repainted once (first try was a bluebird).
- 5 MAPS LIVE 18 Dec 2026 NZ (PR #1397, James asked): shared/tinytown/maps.ts; Home Island, Rolling Hills (hills), River Valley (valley), Island Chain (islands), Big Mountain (mountain); next opens at 30/50/80/120 pieces on the one before; bricks shared across maps; maps 2-5 in tinytown_towns (migration 20261218095216); achievements Explorer/Voyager/Five Towns, Five Towns Trophy. Five Towns Trophy repainted as a cup with a bowl of sea and islands (PR #1403). Lesson: saying "not a globe / not planet Earth" in a prompt PAINTS Earth; leave those words out entirely.
- Start over (James 18 Dec, PR #1419): Maps sheet, current map, type yes; fresh island same kind, bricks back, maps/awards kept (client-side City.startOver + normal save).
- Next idea on the Prompts board: class town gallery (not built).
- Lesson: with many parallel game builds, re-check shared-function anchors (teacher_set_unlimited_today list, century list) against LIVE right before merging and renumber the migration past any newer one.
- Preview: PREVIEW=tinytown npx vite --config vite.game-preview.config.ts. Test budget at 650: folded 2 registry tests to fit.
- Lesson: vitest caches import.meta.glob in node_modules/.vitest-cache; delete it if a new asset isn't seen.
