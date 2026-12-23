# Tiny Weather (id `weather`): plan

**Status:** built 23 Dec 2026 NZ. Goes live switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, or by a signed-in pupil.

Claude's own idea (one of five James asked for on 23 Dec 2026). James played a six-day try-out and picked "Build the full game". Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Our own game: the rules, places, drawing, sounds and words were written for the hub. The font is Baloo 2 (OFL, `src/games/weather/village/fonts/`). Pictures are painted and music made on James's PC ([WEATHER-ART-PLAN.md](WEATHER-ART-PLAN.md)).

| File (in `src/games/weather/village/`) | What |
|---|---|
| `js/world.js` | the rules, with no drawing: the cloud, water, wishes, wind on loose things, Grumbo. `KIND` says what each place wants, hates and how long it takes |
| `js/places.js` | the 6 villages: where everything stands on one plan (`TALL` upright, `WIDE` turned on its side) |
| `js/days.js` | the 36 forecasts, their twists, the 36 critters, Forever Day |
| `js/things.js` | clouds, funny rain, sunbeams |
| `js/art.js`, `draw.js`, `fx.js` | every drawing, the whole picture, raindrops and sparkles |
| `js/main.js`, `audio.js`, `save.js`, `hub.js` | menus and controls, sound, the save (`weather.save`), postMessage to `WeatherGame.tsx` (key `weather: 1`) |
| `scripts/weather-play.mjs` | pretend pupils (quick, steady, new, idle) play every forecast both ways up (about 10 seconds). Run it after changing a forecast or a rule |
| `scripts/weather-village.mjs` | builds all that into `public/weather/`. Run it after any change |

`?debug` (or sessionStorage `weather-test` = 1) exposes `window.__weather`.

## The short version

- The pupil is a small cloud. Drag anywhere to float; hold Rain, Wind, Snow or Zap; sitting still gives shade. Rain and snow use up water (the cloud shrinks); floating over the sea or a lake fills it again.
- Villagers show a wish in a bubble with a ring that runs down. The right weather grants it, the wrong weather spoils it. A missed wish is a grumble; too many and everybody goes inside.
- 36 forecasts over 6 places (Seaside Village, Buttercup Farm, Frosty Peak, Tram Town, Puffin Island, Starlight Carnival) with 41 kinds of wish. Twists: Grumbo the storm cloud (blow him off the edge), heat that dries you up, gusty wind, a rush where everybody asks at once. Lightning arrives at forecast 19.
- 1 to 3 suns a forecast (3 = no grumbles) and one hidden critter in each.
- Sunbeams buy 6 kinds of funny rain. 6 more clouds to win.
- After forecast 4, **Forever Day**: wishes come faster and faster. This is the replay part and the main leaderboard.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Big drink!** (`drink`) | gold button, once a go | full of water for 15 s | nothing |
| **Rainbow!** (`rainbow`) | gold button, once a go | every ring starts again and waits 9 s | nothing |
| **One more chance!** (`again`) | when everybody goes inside, once a go | they come back out, half happy | the go ends, try again free |
| **New cloud!** (`friend`) | on the Clouds page after forecasts 2, 6, 12, 18, 24 and 30 | theirs for good | ask again |
| **Double sunbeams!** (`bonus`) | after every go | double sunbeams | the sunbeams as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | forecasts 1 to 4: rain, wind, snow, loose hats and boats, Rosie, Forever Day opens |
| 2 to 5 | forecasts 5 to 12: shade, the farm, crows, sheep, Grumbo, heat |
| 6 to 8 | forecasts 13 to 18: the snow, the yeti, the balloon, gusts, the first rush |
| 9 to 11 | forecasts 19 to 24: Tram Town and lightning |
| 12 to 14 | forecasts 25 to 30: the volcano, turtles, pirates |
| 15 to 17 | forecasts 31 to 36: the carnival at night, fireworks, the trophy |
| after | 108 suns, 36 critters, all the funny rain, a longer Forever Day |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 36 forecasts (Golden Cloud Trophy), then every sun and critter and a longer Forever Day.
2. **Season game?** No.
3. **Play a day:** 4 forecasts on the first day, then 2 new ones a day (doubled on a Double Turns Day, no limit on Unlimited today); replays and Forever Day are free.
4. **Progress:** the places, suns, critters, clouds, funny rain, best Forever Day, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/weather/Goals.tsx`.
6. **Leaderboard:** most wishes in a Forever Day, most suns, most critters, most wishes in a row with no grumbles.
7. **Home card:** the small cloud raining on a village garden.
8. **Guide:** a 5-card welcome read by Bella, then each forecast shows one tip.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "forecasts finished" column, Site Pulse.

## Class quests

| Quest | Kind | Goal | Counts |
|---|---|---|---|
| `weather-daily` | days | finish 2 forecasts, 5 of 7 days | `weather_saves.finishes` going up |
| `weather-total` | total | finish 14 forecasts in the week | the same |

## Server, data and cost

Migration `20261223205638_weather.sql`: `weather_saves` (`stash` = `{ text }`, at most 20 KB; highest forecast, new ones today, tallies), `weather_visits` (closed over 60 days deleted), `weather_enabled`, `teacher_set_weather`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/weather/` (rules `shared/weather/server.ts`): it marks the maths and counts forecasts in order, inside the day's new ones and 30 s apart. The browser's suns, sunbeams and runs are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a seventh place (a desert or a space village), two clouds on one iPad, a village the pupil lays out.

Preview: `PREVIEW=weather npx vite --config vite.game-preview.config.ts`.
