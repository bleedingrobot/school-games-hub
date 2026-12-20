---
name: klepto
description: KleptoKitty (id klepto) cat burglar maths game from eoinmcg's MIT js13k game: build, PRs
---
James, 18 Dec 2026 NZ: "KleptoKitty same treatment please" (as Citty/Snack Hole, from the reuse shortlist).
- Source github.com/eoinmcg/kleptokitty (MIT © 2025 Eoin McGrath, LittleJS). LittleJS not copied: rules rewritten in TS (src/games/klepto/heist/, original numbers), 7 original mansions verbatim + seeded endless "Night heists" after all 7. Licence heist/LICENSE-kleptokitty.txt, credit in How to play. Page prefix `.kk-`.
- Maths way A (Snack Hole pattern, shared/klepto): heist = 5 questions, 2 pts + 1/right. Moments: Nine lives (back to last stop), +10 s clock, Crack the safe (double diamonds), Wardrobe hat buys (10 hats).
- Migration 20261218184704_klepto.sql: 8 achievements, Golden Paw Trophy (klepto-paw-trophy, 20 days), quests klepto-daily/total (sort 358/359). Plan docs/KLEPTO-PLAN.md, art docs/KLEPTO-ART-PLAN.md.
- LIVE for pupils 18 Dec 2026 NZ: game PR #1429, switch-on PR #1431, both publish green. Screenshots in /mnt/project-files/new-games-18dec/klepto/ (sent to Citty thread for showcase). Pulse artifact row not added. Switch-on PR (39 paintings + game-klepto.mp3 via RC on JamesGaming (James's gaming PC); every hat repainted because first tries had faces under them, say "no face, no head, hat only").
- 18 Dec 2026 NZ, James: "design more? 13?", "didn't have to get too hard", "One level can be unlocked a day". LIVE (PR #1435): 13 mansions 8-20 (MORE_MANSIONS, 4-12 slides; originals 8-23), nights after 20; stash `open`/`openedOn` = one new level (mansion or night) per NZ day, old saves keep progress. Design tools (slide solver + engine replay with hazard nudging) were in /tmp only.
- James "Yeah" to smoother order: LIVE (PR #1436) PLAY_ORDER easiest first (new easy ones early, originals 3/5/7 last); saves' best keyed by mansion id (number at first go-live), starred mansions stay playable.
- Camera gets a top pad measured from .kk-top/.kk-hud so the top row is never under the buttons on phones.
