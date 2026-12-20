---
name: bonkers-quest
description: Smash Quest (id bonkers), wacky Dragon Maths for Years 2-4: ALL stages B.1-B.6 LIVE, ON for pupils 29 Nov 2026 NZ (#991), phone scroll fix (#992), in What's new (#993)
metadata:
  type: project
  modified: 2026-11-28T18:41:00.224Z
---

James, 27 Nov 2026: a Dragon Maths for younger pupils, streamlined like a Sky Isles turn. Plan docs/plans/bonkers-quest/PLAN.md; build plan docs/BONKERS-PLAN.md (B.1-B.6, all done).

**Code:** rules shared/bonkers/ (config, content, engine, server, season.ts), sim `npm run bonkers:sim`, function `bonkers`, screens src/games/bonkers/, preview `npm run bonkers:preview` (has 'pretend Friday' button). Visible name Smash Quest; id/tables/function/folders stay `bonkers`. Teachers always get unlimited adventures (function checks profiles.role).

**Gameplay (James happy, 28 Nov):** one question a fight; autoSmash wears the monster down ~0.9 s per smash, boosted smash (x2/x3/x10) finishes it; monster swings cost hearts, never the last; FOE_HEARTS 10; hero 10 hearts (trainer 13). Enter/Space presses the big button (keys.ts). XP shown (10 XP a star). Victory screen after wins. Fight.tsx plays blows fast in test mode.

**Gotcha:** profiles→schools embeds must name `schools!profiles_school_id_fkey` (#974; ambiguous FK broke load).

**Art (#986, #987):** 127 pictures painted on JamesGaming (James's gaming PC) (docs/BONKERS-ART-PLAN.md, docs/bonkers-art/config.json, picks.json), wired via art.tsx with emoji fallback; full-screen paintings, POW bursts, flash/shake. Stale vitest transform cache can hide new glob'd files: delete node_modules/.vitest-cache.

**B.2 (#988):** 10 achievements, Smash Quest Trophy, sticker shop (hats/pets), Monster Book. Test budget bonkers 10 in scripts/test-budget.test.ts; new achievements must bump BOTH counts in progress_access.test.sql.

**B.3 (#989):** weekly class boss (bonkers_bosses/bonkers_boss_hits, bonkers_class_boss rpc; hp 25/pupil, min 8, mega 35; answers chip to 80%, Friday fight finishes it), trophies bonkers-friday/bonkers-mega, season reset keeps stickers/shop/book.

**B.4 (#990):** Granny Jetpack tips through the first adventure (words.ts GRANNY), all lines read by Bella (voice.ts, voiceLines.ts, public/voice/bonkers). Granny lines must stay finite (no changing numbers) so each has a clip; Kokoro installs in the container (~/kokoro).

**B.5 (#991):** on for pupils in Easy maths games. **#992:** phones scroll (screen `flex: 1 0 auto`, not squashed to 100dvh). **#993:** What's new entry id 'bonkers-new-game-2026-11-29'.

**Sound (#996, 29 Nov 2026 NZ):** James wanted more varied sound + a victory sound. src/games/bonkers/sfx.ts synth kit (per-hero smash sets, per-monster growl from name, boost-sized sounds, never same version twice); ACE-Step stingers in src/games/bonkers/sound/ (bq-victory, bq-victory-big, bq-defeat, MAKING.json); music game-bonkers(-fight|-boss).mp3 in classlive/music, 🎵 switch in top bar. Offline-render check: scratchpad sfxcheck idea (OfflineAudioContext in Playwright).

**Tougher fights (#998, 29 Nov 2026 NZ):** James: "never really lose, aim to lose about 1 in 5". New adventures carry `rules: 2` (config TOUGH): each moment has `finish` (boost needed, [3,4,4,4]) and `counter` (2-3 hearts); a monster left standing smashes back after every answer (+2 when wrong) and CAN take the last heart; hearts 6 (trainer 8). Sim: 93/80/62% won at 90/75/55% right. Old in-flight adventures keep old rules. Then #1002: James "make monsters hit harder": finish [3,4,6,8] (smash needed = boost x special, so specials don't always finish), counter [3,3,4,4]; sim 90/82/68/51% won at 100/90/75/55% right. Stale page fix: finish 'not-done' reloads the page once (old cached client counted wins by old rules). Test budget: fold new checks into existing bonkers tests.

Related: [[art-fetching]], [[unlimited-turns]].
