# Toot Together (id `toot`): plan

**Status (23 Dec 2026 NZ):** live with its go-live pull request, switched on for every class, with all its art and voice. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

Toot Together by Pratik Pakhale (github.com/pratikpakhale/toottogether), **MIT** (copy in `shared/toot/LICENSE.txt`, credited in How to play). Kept: the river physics, hazards, 3D scene, sounds and most stretches of river. New for the hub: two seats that need each other, bubbles, golden ducks, gentle early levels, Wild River, the computer partner, hats, the maths and every screen. Its chat, accounts, races and server are not used.

## The short version

- Two hippos share one raft that only moves when they toot. The blue hippo (Puddle, first seat) can push it right, the orange one (Honk) left; both can push forward and back. So neither can get down the river alone.
- A pupil points where the raft should go; their hippo walks round its side of the raft by itself. If only the mate can push that way, a big hopping arrow asks them.
- Tooting uses puff. Two rested toots started together are a **Toot Sync** (extra push). Snacks: beans, chilli, prune.
- **24 levels** on eight rivers, plus **Wild River**: endless, from the match's seed, against the clock.
- **3 golden ducks and 3 stars** a level (finish, all the ducks, inside the time). Ten hats are won by stars.
- A pop goes back to the last checkpoint; a bubble saves it on the spot. After three pops at one place the pupils may float past.
- No typing to each other: set cheers only.

## Levels

| River | Level (seconds for the clock star) |
|---|---|
| Lazy River | 1. First Toots (65), 2. Bumper Bend (90), 3. Windmill Water (95) |
| Bayou Bends | 4. Weedy Wander (95), 5. Whirlpool Wood (90), 6. Gator Gates (110) |
| Volcano Peak | 7. Warm Rocks (95), 8. Geyser Gulch (110), 9. Crusher Corridor (120) |
| Frostbite Falls | 10. Slip and Slide (100), 11. Swinging Booms (115), 12. The Frozen Falls (100) |
| Sunken Temple | 13. Temple Steps (90), 14. Fire Traps (90), 15. Secret Chamber (100) |
| Canyon Run | 16. Red Rock Rapids (125), 17. The Big Drop (135), 18. Edge of the World (135) |
| Dragon's Gullet | 19. Dragon's Tongue (110), 20. Burning Rapids (115), 21. Dragon's Belly (140) |
| Kraken's Wake | 22. Storm Warning (115), 23. Ghost Ships (140), 24. The Kraken's Wake (145) |

Levels are lists of named stretches (`shared/toot/levels.ts`): `lazy0` and so on from the original game (`rivers.ts`), the hub's own gentle ones in `HUB`, and `-name` for a mirrored one.

## Where things are

| File | What |
|---|---|
| `shared/toot/duo.ts` | the rules for the live room: question stops, bubbles, clock, ends, what is sent |
| `shared/toot/raft.ts`, `track.ts`, `obstacles.ts` | the raft and hippos, the river, the hazards |
| `shared/toot/pilot.ts` | the computer partner |
| `src/games/toot/frame.ts` | smooths the room's pictures and moves the pupil's own hippo at once |
| `src/games/toot/scene/` | the 3D river |

After changing a level, the raft or the computer: `node scripts/toot-sim.mjs` (both computers), then with `pupil`, `idle`, `wild 5`, `map` (rivers that cross themselves) and `ducks`. In the preview, `?debug` puts the game on `window.__toot`.

## Maths

At the start and halfway both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). One right gives 1 bubble, both right 2, shared by the raft (6 at most). Wild River stops for questions every third checkpoint, and each right answer there also adds 4 seconds. Tapping the bubbles asks for one more question at any time; the computer minds that pupil's hippo meanwhile. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## If a pupil stops

A pupil who does nothing for 7 seconds has their hippo minded by the computer until they press something, so a mate is never stuck. If their wifi drops the computer plays for them.

## Days of new play

Three levels are open at first, then two new ones each NZ day once the open ones are finished (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and Wild River are free. That is about 12 school days for all 24.

## Class quests

Raft Day (finish 2 rivers on 5 of 7 days) and Raft Week (10 in the week).

## Goals, trophy, boards

Ten achievements (First Splash, Raft Mates, Bubble Wrap, Duck Hunters, Toot Duet, Not a Scratch, River Regular, Wild Ones, Raft Days, River Legend) and the Golden Raft Trophy (20 different days). Ducks, syncs, clean levels and Wild River rides only count in friends' matches, because the room vouches for those. Boards: levels finished, most stars, longest Wild River, golden ducks (`board` in the save: keep those names).
