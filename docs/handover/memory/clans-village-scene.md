---
name: clans-village-scene
description: Clan Quest clickable village scene plan (My Village as a painted village you tap, picture per level), V1 + V2 LIVE 13 Nov 2026 NZ (PRs #477, #483); paintings by the art thread
metadata:
  type: project
  modified: 2026-11-12T23:07:21.127Z
---

James asked 13 Nov 2026 (NZ) to turn My Village's card grid into a real-looking village where kids tap buildings to upgrade them and each level is an impressive visual upgrade.
- Plan: docs/CLANS-VILLAGE-SCENE-PLAN.md (PR #476), copy + sketch in project files clans/village-scene/.
- Stages: V1 scene with placeholders, V2 upgrade animation + raid smoke + 3 ground looks, V3 paint script, V4 James paints (~45 pictures: one per building level, painted level to level img2img), V5 village life.
- James chose 13 Nov 2026 NZ: a new painting for every building level (not 3 sizes + effects).
- Walls drawn as a ring round the village. No rules or server change.
- V1 LIVE 13 Nov 2026 NZ (PR #477): SVG ground + walls in code, plot buttons, sign layer, panel, List view (localStorage cq-village-view). Clan Quest is AT its test budget (20): add no clans tests without removing one.
- V2 LIVE 13 Nov 2026 NZ (PR #483): upgrade moment, raid smoke (localStorage cq-village-seen:<clan>), 3 ground looks, pickBuildingArt reads buildings/<kind>-<level>.webp first, villageArt() reads art/village/ground-1..3|site|scaffold|smoke. Paintings done by thread "Paint village and Quick looks art" (owns scripts/clans-village-art.py). Next: V5 village life.

Related: [[clan-quest-my-village]], [[art-fetching]].

- V2 LIVE (PR #483). V3-V4 art painted 13 Nov 2026 (PR #487, `scripts/clans-village-art.py`): buildings/<slug>-<level> (slugs traininghall, smithy, church, barracks, tower, forge, strongroom), village/ground-1..3 (+-800), site, scaffold, smoke. Walls stay code-drawn. Weak: barracks 1-3 are open tent sheds then jump to stone hall at 4. Next: V5 village life.
- V5 LIVE 14 Nov 2026 NZ (PR #496): chimney smoke (Smithy, Forge), Tower pennant, 1-3 walking villagers by ground look, fireworks at 39. All plan stages done. Known weak art: barracks 1-3 (tent sheds) then a jump to the stone hall at 4.
- James, 14 Nov 2026 NZ: walls and walking villagers must be PAINTED on the PC, not drawn in code. Code for it LIVE (PR #501): art/village/wall-<1-5> (768x256 tileable strip, slanted per edge by SVG pattern), corner-<L>, gate-<L>, villager-<farmer|water|guard|child>; `walls` / `villagers` groups in scripts/clans-village-art.py. Paintings NOT done yet: ComfyUI wasn't running on the PC (needs starting with --listen). Then RC on the Mac paints → inbox branch clans-village-art-inbox/walls-villagers → pick → tidy → PR.
