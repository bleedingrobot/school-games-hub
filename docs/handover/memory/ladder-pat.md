---
name: ladder-pat
description: PAT Maths test vs maths ladder + "PAT" focus (5 Dec 2026 NZ): 21 skills LIVE (PR #1224), rules
---

James 5 Dec 2026 NZ: match the ladder to the school's PAT Maths results sheet (Google Sheet "Maths PAT 2026 Term 4", id 1eZboON9NnrPQgy8du9Ak70CQdPJJpEGvjz6Oi7eTZec; tabs Test 3 Y6, Test 2 Y5, Test 1 Y4 = gid 2, Test 1A Foundation Y3).
- It's a real test: NEVER copy its questions into the site, repo, PRs or pages. Similar questions with new numbers/contexts only.
- All four tests analysed: 143 items, 49 covered, 31 partly, 48 gaps, 15 left out; picks page https://claude.ai/artifact/8avmKGokJ9fHyyvadndJkg (slug 3d6ca5f7-48a8-4820-a15e-66ce93ef3ff9, collection `picks`). Plan docs/plans/ladder-pat/PLAN.md.
- Picks: 21 yes/maybe built; NO repeat-far, divide-2digit.
- Questions + Help me screenshots page (James asked): https://claude.ai/artifact/5LbV5yMq7a9T74LfVK6fp6 (slug 2320f01c-8f97-417e-9800-06c47e78b56b), notes per skill in collection `notes` (doc id = skill id). Made with preview/ladder-cards + Playwright (Help me + Show me clicked).
- LIVE 5 Dec 2026 2pm NZ, Test and publish green (PR #1224): cards skillPacks/pat{Number,Facts,Picture,Data}.ts, help/pat*.ts, oracles shared/maths/pat/; new figure kinds `graph` + `scale`; migration 20261205134620.
- PAT focus: shared/maths/pat.ts PAT_TESTS (Y3-Y6), each a full skill list + a curated 12-skill `focus` (focus cap is 12). Set focus skill picker has a "PAT" strand + one-tap buttons per test year.
- 5 Dec evening, James on his phone: "no Help me" was a page opened before the publish (old code, new server questions); fix = "Help me (update the page first)" + help.test checks publicQuestion (PR #1225, live). Kid-friendly pass on all 59 types (PR #1226): "is the same as" groups, bag figure with a shape per colour + swatch choices, bead-frame picture, friendlyParts PAT rules (display only); LIVE (publish green).
- James "All questions should be kid friendly not just 1-3" -> PR #1227: `npm run ladder:shots` phone check (360px, Help me + Show me open, fails on overflow; LADDER_SHOTS=all ~10 min for 920 types), guide step 5b + kid rules for every year, test (no word label "= ?", no choice > 24 letters). Every new ladder skill: run it, look at every picture, show James the page before merge. LIVE.
- James "4 runs of 6 what? Questions like this need context": groups questions are stories with things in holders (shared/maths/groupStories.ts; grp1:groups/share + grps:*; picture array `item`/`holder`), PR #1228 LIVE. Rule: numbers need a story.
- James: turn help needs a clock with clockwise/anticlockwise -> `turn` help material (TurnPic) on every turn/compass card, order starts at the start; "should also suggest / 10" -> divideByCard also-card (help/patNumber.ts); phone check also fails wrapped choices (170 -> 0). PR #1230 LIVE.
- "Which number is between" (ord3:between, only one in any year): number line picture + help line with choices + "Find the middle" also-card, PR #1231 LIVE.
- sty3:times array picture + "Use a fact you know" FIRST in Help me (James: known facts first) PR #1236; left/right turns: `facing` picture (you from above), story sentences, turn material `moves` PR #1237. Both LIVE.
- 6 Dec NZ, all LIVE: "Make 100 first" also-card with jumps line on crossing-100 sums (makeHundredCard, help/index.ts, #1239); `cube-layers` picture + known fact first on cube4:layers, sharing-story pictures (shareScene) #1241; `jumps` question picture (shared src/maths/JumpsLine.tsx, open line, back jump under) for +98/+99/−99 and fraction wall for "how many Xths make a whole" #1242; `reo-table` te reo 1-10 material on every te reo card #1243. Garden array keys (rows/turn/which/cut) are inAuto false, no pictures needed.
- Uncertain curriculum tags: symmetry, likely-y4, cube-stack, ordinals-big.
