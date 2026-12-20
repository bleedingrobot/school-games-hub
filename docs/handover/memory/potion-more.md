---
name: potion-more
description: Potion Shop Workshop (orders, pets grow up, class cauldron, lab, sunstones), daily gift, event decor; 14 Dec 2026 NZ
---

James asked "other ideas to improve potion shop?" then "do them all" (14 Dec 2026 NZ). PR #1271 LIVE (Test and publish green).
- Workshop panel (src/games/potion/Extras.tsx, 🧾 header button): customer orders (3/day, tips), pets level 1-5 (+1% each), potion lab (15 potions, +2% each), class cauldron (SQL potion_class_cauldron, migration 20261214120452; goal 30 x classmates WITH a shop; claim 15 min once a week), sunstones from shop 20 (Sun fire/gold/glass).
- Daily gift on first right answer (run of school days, max 10). Event decor sandcastle/matarikistars/blossomtree only in their NZ months (decorOnSale), + 3 seasonal bubbles; Bella clips made in the cloud with Kokoro (pip + github model files work), Matariki respelled.
- Lab/pet levels/sun fire NOT in potion_speed() SQL (like charms).
- Art: 42 pictures painted by RC on JamesGaming (James's gaming PC), LIVE (PR #1272). Weaker ones if James wants repaints: most potions same flask shape, giant just a big man, Matariki mobile 8 stars, snow pearl very pale. Paths (customers/, pets/<id>-grown, potions/, sun/, ui/{classcauldron,sunstone,gift}, bubbles/, decor/).
- Plan: docs/plans/potion-more/PLAN.md.
- 14 Dec James follow-ups, all LIVE: lab cards grow to fit big potion art (#1275, he likes the big size); repainted 12 potions/giant/Matariki (#1274, tide still a round flask); finished orders wait for a tap to collect the tip, Workshop button glows "Order ready!" + "Shop N" badge by the title (#1276).
- 14 Dec PR #1278 LIVE: 16 sunstone spells appended to SUN_UPGRADES (James picked all; list in PLAN.md; Endless rush became Rush magnet since rushes already stack), Quick brew ranks to 600 s (10 ranks), Decorate moved into the Workshop as a tab (no header Decorate button).
- 18 Dec 2026 NZ, PR #1391 LIVE: James "level 19 is a drag". Cause: each shop had to double moonstones (cube root of coins), so 8x coins for 2x speed, ~4x longer per shop. Now from Shop 15 a new shop needs only half your moonstones (NEW_SHOP_EASY_FROM/SHARE, newShopNeed), ~2.25x per shop. James had every moonstone thing bought (1.19M unspent), so nothing else to speed him.
- 18 Dec PR #1405: Decorate gold dot only for newly affordable things (localStorage potion-decor-seen).
- 20 Dec 2026 NZ PR #1455 LIVE: Shop fronts + Spells own Workshop tabs; every spell has more ranks from Shop 20 (SHOP_SPELLS `open`), Streak shield ranks from Shop 1; Bubble net/frost bubbles were INVISIBLE while waiting (animation bug), fixed; Crazy time ranks start crazy at x2/x2/x4/x4/x8 (CRAZY_START); Fast fingers 120 cap removed (15 taps/s anti-cheat). Details in PLAN.md.
- 20 Dec PR #1456 LIVE: Swell/Double/Rival game bubbles ask the pupil's real ladder question (GameLadder, server-marked, counts on ladder, normal coins too); Rival 5 right in 90 s.
