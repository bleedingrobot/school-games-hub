# Carrot Heist (id `heist`): plan

**Status (23 Dec 2026 NZ):** live with its go-live pull request, switched on for every class. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). The home card, trophies, weekly quest and Midnight Market may follow in a second pull request ([HEIST-ART-PLAN.md](HEIST-ART-PLAN.md)); until then the drawn places show. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

carrot-heist by yuxinyu0409-cell, **MIT** (copy in `shared/heist/LICENSE.txt`, credited in How to play). Kept: two rabbits, carrying carrots home against the clock, thieves on your tail. Rebuilt for the hub: every garden, the movement, the helper, the live rooms, the maths and all the art. Its knives and bombs became tossed tomatoes, water balloons and cheeky possums; its Chinese words are not used.

## The short version

- Two pupils, each on their own device, or one with a computer rabbit called Thistle. If a friend's wifi drops, the computer plays for them.
- **Pick, carry, bank.** Run over carrots, take them to a burrow. A full basket of ten banks thirteen, but more carrots make you slower and jump lower.
- **Help each other:** toss your basket to your mate (or into a burrow), hop on their head, hold the shed's plate so they can get in, bop the possum chasing them.
- **The giant golden carrot** pops up when the hamper is a third full. It takes both rabbits to pull, then one carries it home.
- **30 gardens** in five places (6 each), plus **Midnight Raid**: hampers one after another against the clock, a new garden every two.
- **3 stars** a garden: fill the hamper, golden carrot home, and 40% of the time still on the clock. Ten hats are won by stars.
- A miss gives 15% more time on the next try at that garden, up to six times. Nothing is lost.
- No typing to each other: set cheers only.

## Gardens (carrots, seconds)

| Place | Gardens |
|---|---|
| Home Garden | 1. First Harvest (32 in 90), 2. Beanstalk Steps (38 in 90), 3. Springy Toadstools (44 in 90), 4. Toss and Catch (42 in 95), 5. The Cheeky Possum (46 in 95), 6. Garden Party (62 in 105) |
| Windmill Hill | 7. Up the Breeze (46 in 90), 8. Sail Rides (48 in 95), 9. Kite Corner (50 in 90), 10. Stepping Crates (50 in 95), 11. Possum Picnic (48 in 95), 12. The Big Windy (64 in 110) |
| Pumpkin Farm | 13. Tomato Trouble (56 in 95), 14. Muddy Boots (58 in 95), 15. Presents from Above (72 in 95), 16. The Locked Shed (46 in 95), 17. Splat Alley (64 in 95), 18. Scarecrow Showdown (80 in 115) |
| Whispering Woods | 19. Magpie Morning (62 in 95), 20. Hollow Logs (64 in 100), 21. Two Possums (72 in 105), 22. The Treehouse (80 in 105), 23. Shed in the Shade (50 in 100), 24. The Owl’s Oak (92 in 120) |
| Midnight Market | 25. Lantern Lane (76 in 100), 26. Gate Keepers (58 in 100), 27. Sky Stairs (68 in 100), 28. Magpie Storm (96 in 110), 29. Sneak Past (78 in 110), 30. The Great Carrot Heist (115 in 130) |

New things arrive one at a time: toadstools, one burrow (toss!), a possum; wind and sails; tomatoes, mud, presents, the shed; water balloons and two possums; then all of it at night. Numbers are tuned with `node scripts/heist-sim.mjs` (two computers, one alone, and pretend pupils of three kinds); `node scripts/heist-play.mjs 1-30` plays every garden in a real browser.

## Maths

At the start and half way both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). One right gives 2 zoom juices, both right 3 (6 at most). A Zoom is nearly two seconds of speed when nothing can touch you. **Any time**, a pupil may tap the juice for one more question: their rabbit hides safely under its basket, the mate plays on, and a right answer gives 2 juices and 12 seconds for the team (the seconds for the first ten). In a raid the break comes with each new garden, and each right answer there adds 4 seconds. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three gardens are open at first, then two new ones each NZ day once the open ones are finished (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and Midnight Raid are free. That is about 15 school days for all 30.

## Netcode in one paragraph

Each device runs its own rabbit (`src/games/heist/run.ts`) and says where it is and what it touched; the room (`shared/heist/duo.ts`) checks the distance and owns the carrots, baskets, possums, splats and the clock. A touched carrot goes at once on your own screen and comes back only if the room says no. Possums, splats and presents are announced before they land, so slow wifi is fair. The mate is drawn 130 ms behind.

## Class quests, goals, trophy, boards

Heist Day (finish 2 gardens or raids on 5 of 7 days) and Heist Week (10 in the week). Ten achievements (First Harvest Home, Burrow Buddies, Juice Lover, Carrot Mountain, Good Catch, Golden Pair, Garden Stars, Night Raiders, Grand Harvest, Heist Legend) and the Golden Carrot Trophy (20 different days). Carrots, catches, golden carrots, stars and raids only count in friends' matches, because the room vouches for those. Boards: gardens finished, most stars, biggest Midnight Raid, golden carrots (`board` in the save: keep those names).
