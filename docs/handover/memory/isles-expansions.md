---
name: isles-expansions
description: Sky Isles expansion islands (8 themes, kids pick next, own landmarks): plan, branch, art, decisions
---
Started 17 Dec 2026 NZ (James, 16 Dec). Plan: docs/plans/isles-expansions/PLAN.md, PR #1288, branch claude/project-thread-amf6t1.

- James's asks: finishing an island's landmark offers a new island (optional, "Not yet"); old islands kept and visitable; Ice then Beach, plus all six extra ideas; kids CHOOSE which island next; every island has its own landmark (not a lighthouse).
- James, 17 Dec 2026 card: New Season KEEPS islands for good (Hall = worth added that season via worth_start/lit_count/turn_start columns).
- Theme ids: frost, shore, ember, ngahere, matariki, oasis, coral, candy (Sky Isle = sky). shared/isles/themes.ts. Island jsonb `theme` + `away` (other lands); `unlocked` column. Each island keeps own coins; turns/drift/races per pupil. Pip/voice keep job names (Farm...) so recorded clips fit.
- PR #1288 LIVE 17 Dec 2026 NZ. Achievements/trophies (James asked 17 Dec): PR #1295 LIVE 17 Dec NZ (Island Hopper/Explorer/Sky Explorer/Landmark Builder, 8 landmark pictures, Master of the Skies steps 3/6/9); art docs/isles-trophies-art/config.json.
- Stand-in: Sky art + CSS filter until art/<theme>/base-1.webp exists (art.ts isPainted).
- Art: scripts/isles_themes.py words, `isles-art.py paint <dir> frost/ --tries 1`, tidy -> src/games/isles/art/<theme>/. Bases img2img over today's bases (denoise 0.66); check spots line up. ALL art for 8 islands + 11 trophy pictures LIVE 17 Dec NZ (PRs #1299, #1304, #1306). Lesson: img2img at 0.66 (or 0.8) kept bases green; recolouring today's base to the theme (TINT in isles_themes.py) first worked. "Epic" trophy style keeps adding a hero figure; Glowing Pearl figure was painted out by hand. FINISHED.
