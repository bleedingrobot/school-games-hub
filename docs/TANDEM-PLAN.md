# Tandem Drift (id `tandem`): plan

**Status (23 Dec 2026 NZ):** live with its go-live pull request, switched on for every class. List 19, chosen by James on a card (22 Dec 2026). A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

tandem-drift by Deekshant, **MIT** (copy in `shared/tandem/LICENSE.txt`, credited in How to play). Kept: one car, one player steers, the other does the pedals. Rebuilt for the hub: the driving, 30 tracks, five bright worlds, 12 silly cars, Rusty the fox and Dot the penguin, touch buttons, the computer driver, the rooms, the maths and every screen.

## The short version

- **One car, two drivers.** The wheel pupil steers and has the horn. The pedals pupil has gas, brake and drift (a long slide gives a boost). Either can use a turbo.
- Two pupils, each on their own device, or one with the computer (Dot). If a friend's wifi drops, the computer has their half until they are back.
- **Purple gates swap the jobs.** The pair can also both press Swap.
- **30 tracks** in five worlds (6 each, the 6th a big finale), plus the **Long Road**: endless, seeded, against the clock.
- **3 golden wheels and 3 stars** a track (finish, all the wheels, inside the time). Twelve cars are won by stars.
- A fall puts the car back at the last flag. After 3 falls in one part, or 40 seconds in it, the tow truck takes the pair on, so nobody is ever stuck.
- No typing to each other: set cheers only.

## Tracks

| World | Track (seconds for the fast star) |
|---|---|
| Sunny Farm | 1. First Drive (50), 2. Hay Bale Bend (60), 3. Sheep Street (60), 4. Muddy Tyres (60), 5. Mind the Train (75), 6. The Farm Rally (95) |
| Lakeside | 7. Plank Bridge (60), 8. Splash Jump (55), 9. Swap Shore (65), 10. Barrel Bay (60), 11. Windy Pier (60), 12. The Lake Loop (95) |
| Snowy Pass | 13. Slippery Start (60), 14. Snowball Alley (55), 15. Snowman Slalom (65), 16. Ice Tunnel (65), 17. Switchback Mountain (80), 18. The Big Freeze (100) |
| Red Canyon | 19. Dusty Trail (60), 20. Canyon Leap (65), 21. Rolling Rocks (65), 22. Ledge Road (65), 23. Runaway Railway (85), 24. The Grand Canyon (100) |
| Night Fair | 25. Bouncy Boulevard (55), 26. Swing Time (60), 27. Swap Disco (80), 28. Turbo Lane (80), 29. Ghost Train (75), 30. The Grand Tandem (115) |

Parts (`shared/tandem/course.ts`): bends, corners, hairpins, sweeps, slaloms, hills, jumps, plank bridges, sheep (the horn scares them), gates and trains, ice, mud, rolling balls, boost pads, swinging lanterns, bouncy pads, wind, islands, tunnels and swap gates. Each kind has a hint for the wheel and one for the pedals, said once by Bella.

## How it stays smooth on slow wifi

The room has the real car. Each device numbers what it is holding, and the room's picture says which number it had used. So the device runs the same car on from the newest picture with its own later key presses (`src/games/tandem/drive.ts`): its own half answers at once, and any difference is eased away. Sheep, trains and balls come from the track's clock.

Tested with two real browsers at 250 ms (give or take 200) and a 6 second drop of both: both finished with the same three stars.

## Maths

At the start and halfway both pupils answer two questions from their own ladder at the same time (30 seconds, up to 45). Right answers put turbos in the car's one tank, so nobody sees who got more right. The Long Road has a pit stop every 5 parts, and right answers there also add time. During a drive a pupil can also choose to answer one for one more turbo: the computer drives their half meanwhile, so the friend never waits. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Days of new play

Three tracks are open at first, then two new ones each NZ day once the open ones are finished (four on a Double Turns Day; on Unlimited today the next one is always open). Replays and the Long Road are free. That is about 15 school days for all 30.

## Class quests

Drive Day (finish 2 drives on 5 of 7 days) and Drive Week (10 in the week).

## Goals, trophy, boards

Ten achievements (Learner Plates, Car Buddies, Turbo Brains, Wheel Hunters, Star Drivers, Seat Swappers, Road Trippers, Rally Winners, Driving Days, Tandem Legend) and the Golden Steering Wheel trophy (20 different days). Wheels, stars, swaps, finales and Long Roads only count in friends' matches, because the room vouches for those. Boards: tracks finished, most stars, longest Long Road, fastest First Drive (`board` in the save: keep those names).
