---
name: potion-bubbles-20
description: 20 new Potion Shop gameplay bubble ideas page with James's Yes/No votes (5 Dec 2026 NZ)
---

James, 6 Dec 2026 NZ (5 Dec UTC): asked for 10, then 20, new gameplay bubbles (different play moments, all won with maths). Page: https://claude.ai/artifact/NejaMCgPvBnuMhUYkVBhrP (slug af54ab4a-a44a-474c-84ac-703599263340). Votes in its db, collection `votes`, doc per idea id {vote: yes|no|"", comment, at}; owner-only writes.

James's YES (6 Dec, no comments): jar, hilo, pour, map, swell, double, rival, egg, mirror. All others No.

Idea ids: counter, jar, hilo, snake, scales, pour, line, map, split, swell, double, rival, ghost, wrap, pattern, market, clock, egg, mirror, dice.

BUILT + LIVE 6 Dec 2026 NZ (PR #1249): all 9 Yes as "game bubbles" (GAME_BUBBLES, odds 1 in 100-120 per 10 s each, about one every 2 min). Games run in the browser (src/games/potion/Games.tsx), room pauses like a menu, score sent via gameEnd and paid once (capped table, max 240 s of full speed). Dragon egg -> shop.egg, 20 right same day hatch a pet (6 PETS, +5% shop each kind, not in potion_speed SQL). Plan docs/plans/potion-games/PLAN.md. Paintings LIVE (PR #1251, RC on JamesGaming (James's gaming PC)): art/paint/games/<id>.webp (+ grizzle) and art/paint/pets/<id>.webp via gameArt()/petArt() in art.tsx, emoji fallback. Pour + Grizzle repainted at James's ask, LIVE (PR #1252).

Related: [[potion-more-bubbles]], [[potion-shop]].
