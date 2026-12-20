---
name: star-trader-forge
description: Star Trader's Star Forge (build your own solar system) went LIVE and ON for every class 4 Nov 2026 (PR #187, #190); what's next
metadata:
  type: project
  modified: 2026-11-04T05:28:26.282Z
---

4 Nov 2026: the Star Forge (Forge + Gallery tabs, stickers, teacher projector tour) went live via PR #187 (merged with Choose your captain). Migration `20261103000300_trader_forge.sql` applied by Test and publish; trader function deployed. All `app_settings.trader_forge` set true via connector; PR #190 (`20261104001200_trader_forge_on.sql`) makes new classes default on. Branch `trader-system` / PR #184 are finished (closed, superseded).

Plan: `docs/TRADER-SYSTEM-PLAN.md`; pick-up prompt `docs/prompts/trader-forge-pickup.md`. Review page (James's other account): https://claude.ai/artifact/Nz5fPT6J9KBaEgjZ4T2gEQ

12 Nov 2026 (PR #429): planned (unbuilt) suns/planets/moons used to all draw as the same bright blue hologram, which James saw as 'everything looks the same with a blue glow'. Plans now show their own painted map faded with a light blue scan (`hologramMaterial(time, grid, ownColour)`); rings, life and tech plans still used the plain blue hologram until PR #466 (12 Nov 2026, live): now every planned piece (rings, ring world, belts, comets, lanes, miners, all tech) keeps its real material faded with scan lines via `asPlan`/`asPlanMaterial(mat, time, lift)` in viewer/materials.ts; `asHologram` removed. Viewer preview has an 'All plans' system; headless Chromium screenshots need `--use-angle=swiftshader`.

12 Nov 2026 (PR #469, live): the Forge tab now fills the whole screen. 3D view is the big left column (sticky, ~full height) on laptop/iPad landscape; pieces, zone, Bolt, build-all and picker moved to the right column; on iPad portrait/phone the view sits on top at up to 58dvh; phone on its side gets two columns. `.st-main` now starts at `--st-top`, measured from the HUD height in TraderGame, so a wrapped HUD no longer hides the tabs. Screens in /mnt/project-files/forge-screen/.

12 Nov 2026 (PR #473, live): James reversed the 4 Nov 'hide what they can't afford' rule. Every Forge picker now shows all pieces; unaffordable ones are locked (`lock` prop on `Choice`, `short()` in Picker.tsx) with price and 'X cr to go'. 13 Nov (PR #479): locked pieces (can't afford, from #473) can be tapped for a 'Just a look' in the 3D view, never planned or saved (Picker `onPeek` + PeekRef context). Trader test budget is full (12): add checks to existing tests.

Not started: New Season picture upload to profile album, achievements/points, more silly pieces, closer gallery camera.

**How to apply:** start new Forge work from `main` on a new branch. Don't run a Mac Remote Control session on the same go-live as a cloud thread: on 4 Nov both raced (one renumbered the migration), which would have created the tables twice. Related: [[live-deploy-pipeline]].

29 Nov 2026 NZ (PR #1026): fuel tank expanders in the Gear shop, ladder +5..+30 (150/300/500/800/1200/1800 cr, tech 4,5,5,6,6,7), `t.tank` step + `tankOf(t)` (use it, never SHIPS[t.ship].fuelTank, for the player's tank); come off with a new ship/escape pod. Icons painted via RC on JamesGaming (James's gaming PC) (docs/trader-tank-art/). Star chart: Jump to column left, chart fills screen (>=900px wide). Quest planets show ★ not step numbers; the quest box's next stop gets a green "Next" ring (James found numbers confusing since steps go in any order).

3 Dec 2026 NZ (PR #1140, live): star chart stretches to fill the screen beside Jump to… (up to 2.2x wider than tall); only x spacing stretches (`useChartStretch` + `X()` in StarMap.tsx), axis numbers >=12px; iPad portrait chart full width.
