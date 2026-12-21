# Claw machine engine

Based on [claw3d](https://github.com/neciszhang/claw3d) by neciszhang (MIT, LICENSE-claw3d.txt). Dancing Script font: OFL (fonts/DancingScript-OFL.txt).

Changes from the original:
- English only, kid wording; NZ toys (kiwi, sheep, little blue penguin, pukeko, kea, golden kākāpō) from shared/claw/config.ts.
- The claw (game/Claw.tsx) and toys (game/toyModels.ts, game/Toys.tsx) are built in code: the original GLB models had no source listed. drei removed; the camera uses three's own OrbitControls.
- Four machines (bush, ocean, dino, space) with 40 code-built toys, rarity tiers and weekly visitors (shared/claw/config.ts, docs/CLAW-PLAN.md stage 3). Changing machine restarts the game rather than resetting it, so the Canvas keeps its WebGL context.
- Rare (blue), ultra rare (pink), legendary (rainbow) and visitor (green) toys have twinkling sparkles (Sparkles in game/Toys.tsx); won ones twinkle in the album too.
- No local wallet, daily challenge, local achievements, photo mode, share card, perf panel, loading screen or save data. Coins are play coins kept on the hub server: `bridge` in store/gameStore.ts spends a coin and reports catches; hubParts.tsx lets the hub page add buttons and offers.
- "Steady grip" is now Super grip, won with a maths question (refs.superGrip).
- Sounds use the hub's shared audio context; CSS is scoped to `.app-root` and every class is prefixed `clw-`.
