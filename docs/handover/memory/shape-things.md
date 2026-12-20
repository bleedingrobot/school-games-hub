---
name: shape-things
description: Year 1 "A ball is shaped like a ?" questions show a painting of the thing (picture kind `thing`), LIVE 4 Dec 2026 NZ (PR #1203)
metadata:
  type: project
---

James, 4 Dec 2026 NZ: shape questions like "a sugar cube is shaped like a ?" need pictures of the objects. LIVE via PR #1203.

- Only ladder type of this kind: Year 1 `shp1:solid` (SOLIDS in shared/maths/skillPacks/y1Other.ts, 12 things). Rule `thing` in shared/maths/pictures/rules.ts (THING_OF map), drawn by ThingPic in src/maths/QuestionPicture.tsx, files src/maths/things/art/<thing>.webp (320px, kept on white as a rounded card; rembg cut-outs lost white dice/can faces).
- "An ice-cream cone" reworded to "A wafer for ice cream" so the question doesn't say cone (coordinator's call).
- pictures.test.ts checks every thing has a painting, no spares, and no picture names a solid. A new thing needs a SOLIDS entry, THING_OF + THINGS entry, picks SOLID map entry and a painting.
- Painted on JamesGaming (James's gaming PC) via Remote Control (script C:\Users\Giant\Games Hub/showdown-art-out/shapes-paint.py). Related: [[money-pictures]], [[art-fetching]].
