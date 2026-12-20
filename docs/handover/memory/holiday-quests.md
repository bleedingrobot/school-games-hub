---
name: holiday-quests
description: Holiday quests (one whole-school quest per NZ public holiday, 2027), PR #1250, 6 Dec 2026 NZ
---

James, 6 Dec 2026 NZ: list NZ public holidays, plan + build a school quest for each like Christmas Spirit. PR #1250,
migration 20261206102927_holiday_quests.sql, plan docs/plans/holiday-quests/PLAN.md, list shared/holidays/quests.ts.

- 7 quests, 2027 windows: New Year 1-17 Jan, Waitangi 1-14 Feb, Easter 15 Mar-4 Apr, ANZAC 19 Apr-2 May, King's Birthday
  31 May-11 Jun, Matariki 14 Jun-2 Jul (9 stars = 9 challenges), Labour Day 18-29 Oct. Christmas stays Christmas Spirit.
- Same rules as Christmas: Years 4-6 + teachers; OFF until a school admin switches each on (Admin -> School quests; early is
  fine, counts only in its window). Next year = add holiday_windows rows + windows in quests.ts.
- ANZAC is calm (gentle games, no confetti/fanfare, no soldiers/weapons art); Waitangi/Matariki art avoids AI carvings/patterns.
- Cultural checks done 6 Dec: Matariki stars/meanings per Te Papa (#1255); Waitangi (#1256): Treaty fact per Archives NZ,
  trophies are a harakeke bush (old feather shape could read as taonga), plain dried-flax mat. Page: artifact SJCZYiQeT7okh5noH2PWiz.
- Scene pictures must have white cut out fully (James spotted basket handle white; fixed easter + kings).
- Profile pictures LIVE 6 Dec (PR #1257, 20261206151630_quest_pictures.sql): 'steps' picture trophies xmas-spirit-pic +
  holiday-<quest>-pic, given by trigger trophies_quest_picture with each quest trophy step (bronze = picture, ring follows).
  Art docs/profile-art quest-*; Matariki drawn by scripts/matariki-sky.py. James OK'd as-is (kiwi/kea not true-to-life, left).
- Any newer migration replacing quest_add / special_title_ids / owned_frames check must keep the Christmas AND holiday parts.
- Art: docs/holiday-art/config.json (game_art.py holiday, 49 paintings) painted on JamesGaming (James's gaming PC) via Remote Control. Bella clips
  public/voice/holidays (recorded in the cloud container with kokoro-onnx: works there too).
