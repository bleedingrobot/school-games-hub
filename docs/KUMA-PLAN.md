# Kuma & Tora (id `kuma`): plan

**Status (23 Dec 2026 NZ):** live with its go-live pull request, switched on for every class. Painted, with its theme music. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

two-paws by ChoiKanghee, **MIT** (copy in `shared/kuma/LICENSE.txt`, credited in How to play). The two animals, their powers, sizes, speeds and many of the puzzles are after it. The levels, code, drawing, computer partner, rooms, maths and every screen are ours; none of its pictures, sounds or files are used.

## The short version

- Two pupils, each on their own device, or one with the computer. If a friend's wifi drops, the computer plays for them.
- **Kuma** the bear: big and heavy, stomps, pushes crates, wades through water and wind. **Tora** the tiger: small, double jumps, dashes, squeezes through gaps, can't swim, rides on Kuma's head. A pupil says which they like to be; if both want the same one, the first seat gets it.
- **30 levels** in five worlds (6 each, the 6th longer), plus **Lantern Trek**: endless, seeded, 36 stages, against the clock.
- **3 lanterns and 3 stars** a level (finish, all the lanterns, inside the time). Ten hats are won by stars. The computer's Tora lights the lanterns it can, so a pupil playing Kuma can win them all.
- A fall brings the animal back to the last flag; a lucky charm brings it back to where it last stood safely. After 4 falls in a stage, or 45 seconds behind a friend, it may float over.
- No typing to each other: set cheers only.
- **Days of new play:** 3 levels open, then 2 a day: about 15 days.

## Levels (seconds for the fast star)

| World | Levels |
|---|---|
| Home Hill | 1. Best Friends (60), 2. Up You Hop (70), 3. Big Stomp (70), 4. Strong Bear (80), 5. Quick Tiger (80), 6. Hold It for Me (110) |
| Firefly Forest | 7. Into the Trees (95), 8. The Drum Path (110), 9. Under and Over (120), 10. Raft to Mossy Bank (130), 11. The Hollow Hill (120), 12. Firefly Festival (175) |
| Windy Cliffs | 13. Hold On to Your Hat (110), 14. Look Out Above (115), 15. See-saw Summit (120), 16. The Bellows (125), 17. Fair and Square (135), 18. Top of the World (190) |
| Frosty Valley | 19. Slippy Paws (110), 20. Snowball Alley (115), 21. Icicle Cave (125), 22. Two Cold Tracks (135), 23. Drums in the Snow (135), 24. The Frozen Peak (200) |
| Lotus River | 25. Hop, Hop, Hop (105), 26. When the Tide Goes Out (125), 27. Lantern Ferry (145), 28. Stepping Stones (150), 29. Nearly Home (185), 30. Home by the Fire (225) |

## Stage kinds (`shared/kuma/build.ts`)

- `walk`: A stroll: `o` gaps and a couple of steps.
- `perch`: A pillar too high to walk past: Tora gets to the lever on top (`h` over 240 needs a lift on Kuma's head).
- `ford`: Water Tora can't swim: ride over on Kuma.
- `gale`: A gale that blows Tora back: ride, or walk close behind Kuma.
- `crate`: Kuma pushes a crate onto a plate.
- `squeeze`: A gap only Tora fits through.
- `stomp`: A big button for Kuma's stomp.
- `cave`: A cracked floor over a cave: stomp through and go on below.
- `bridge`: A bridge that is only there while someone holds a pad: hold it for each other. `first` holds first.
- `thorns`: Thorns under a low roof, down while someone holds a pad.
- `ferry`: A raft that goes over while someone holds a pad, and comes back when they let go.
- `lift`: The same, going up a cliff.
- `leap`: Too far for Kuma: Tora leaps over and drops the bridge.
- `planks`: Planks that drop: don't stop.
- `lilies`: Lily leaves that sink under Kuma.
- `logs`: Logs that slide to and fro over a drop.
- `rocks`: Falling rocks (or icicles): the dust shows where.
- `seesaw`: Kuma's stomp on one end of the see-saw throws Tora up to the bell.
- `scales`: Scales: Kuma's weight on one pan lifts Tora on the other.
- `bellows`: Kuma works the bellows, and the wind lifts Tora.
- `drums`: Kuma's lamp shows the tune; Tora hops on the drums in that order.
- `tide`: The tide comes and goes: cross from stone to stone while it is out.
- `both`: Two pads at once open a gate for a few seconds.
- `climb`: The crate is a step up.
- `snowball`: Giant snowballs: up on a shelf until they have gone by, or jump right over.
- `slip`: Slippery, with gaps.
- `lanes`: Tora on top, Kuma below: each opens the other's next gate.

`node scripts/kuma-sim.mjs` plays every level with two computers, and `clumsy` with a partner that waits, wanders off and falls, as each animal. Both must finish every level before a change goes live. In a browser: the preview with `?debug&auto&lamps` plays by itself (`preview/kuma/autopilot.ts`).

## Maths

At a campfire at the start and halfway both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). One right gives 2 lucky charms, both right 3 (6 at most). Lantern Trek has a campfire every 4 stages, and right answers there also add time. More charms can be had any time by tapping them and answering a question. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Goals

Ten achievements, the Golden Paw Trophy (play to the finish on 20 days), quests Paw Day and Paw Week, and four boards: levels finished, stars, longest trek, lanterns lit.
