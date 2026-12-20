---
name: clan-quest-my-village
description: Clan Quest "My Village" redesign (own village per clan, no class groups) went live 28 Oct 2026; how deploys were done
metadata:
  type: project
  modified: 2026-10-28T16:53:08.128Z
---

My Village went live on 28 Oct 2026 (PR #72, notes in #78; plan in docs/CLANS-SIMPLER-PLAN.md).
- Every clan has its own village: 8 buildings with levels, 2 builds a day, raids only between clans in the same class. There are no class groups, chest or vote.
- Going live: migration 20261028001000 was pasted into the SQL Editor by James; `clans` was deployed by James from Terminal on his Mac (a Remote Control deploy was blocked by the Mac's permission check); the one-off clan_my_village_share_chests() gave 285 gold to 19 clans.
- The building pictures were made in ComfyUI on JamesGaming (James's gaming PC). There are 3 sizes per building in src/games/clans/art/buildings/.

**How to apply:** for a function deploy, give James the Terminal command to run himself, from his deploy checkout /tmp/sgh-deploy on his Mac (not ~/projects/school-games-hub, which doesn't exist): `git fetch origin && git switch --detach origin/<branch> && npx supabase functions deploy <fn> --project-ref zqzhetlzvtptnkmeiumi --no-verify-jwt --use-api; git switch main` (see [[supabase-connector-prompts]]).
