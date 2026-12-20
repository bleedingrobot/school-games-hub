---
name: citty
description: Citty (id citty) 3D kitty maths spell game from r4nt/citty (MIT): build, PRs, what's left
---
James, 17-18 Dec 2026 NZ: "Let's do citty and snack hole", keep close to original, paint, plan maths. Source github.com/r4nt/citty (MIT © Manuel Klimek, Kenney CC0 models); credit on How to play, licence in src/games/citty/world/LICENSE-citty.txt. German curriculum/pacing removed, English only.
- Built like Cozy Island (way A): an adventure = 8 spells (questions), 2 pts + 1 per right. Spell dial Normal/Charged/Overcharged = 1/2/3 questions. Dummy, monsters, bosses (Gremlin guardian, Bramble Shade, Umbra), code locks (3 tumblers), Lumia study (2 q). Story save client-owned (shared/citty/rules.ts).
- Plan docs/CITTY-PLAN.md, art docs/CITTY-ART-PLAN.md (citty-art 24, citty-paint-art 6 textures, citty-trophies-art 3). Quests citty-daily Night Walk / citty-total Lantern Week (sort 340/341), 8 achievements, Moon-Lantern Trophy (20 days).
- LIVE 18 Dec 2026 NZ: PR #1425 (migration 20261218183154_citty.sql, renumbered after Snack Hole), switch-on PR #1427. Art + music game-citty.mp3 painted via RC on JamesGaming (James's gaming PC) (imp + water repainted; "moonlight" in a texture prompt paints a moon).
- Less maths LIVE 19 Dec 2026 NZ (PR #1447, James "too burdensome", picked card option A + "make it really worth charging up"): Normal spells free; Charged 1 q ×3 +2 sparks; Overcharged 2 q ×5 +5 sparks (always overkill); wrong answer = Normal power, no boss mistakes. Learn spell / lock tumbler / Lumia still 1 q each.
- Preview: PREVIEW=citty npx vite --config vite.game-preview.config.ts. Pulse: counted via scored_games like Cozy.
