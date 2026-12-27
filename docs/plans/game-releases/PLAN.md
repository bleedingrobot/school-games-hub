# Games come out one a week

James, 28 Dec 2026 NZ: December's 110 games shouldn't all be on the site at once in 2027. One comes out a week, advertised at the
top of the home page: this week's game ("New game out now!") and next week's ("Coming Monday 1 March").

**His choices (cards, 28 Dec 2026):** pupils stop seeing the 110 games on **1 February 2027**; **exactly one a week**, from about
20 February (he will confirm). Set to Monday 22 February 2027, so the last is 26 March 2029. He can change all of it himself.

## How it works

- **Admin, Game releases** (`src/releases/AdminReleases.tsx`): the rollout switch, the day games go away, the first day (moves every
  later game with it), week by week with Move (swap weeks, out today, no date yet, take off the list), a preview of the home page
  on any day, and adding any other game to the end. Nothing changes until Save.
- **Database** (`20261228073824_game_releases.sql`): `game_release_plans` and `game_releases`, a row each per school. While a game is
  held, `settings_of()` answers "off" for its switch **for pupils only**, so its server function, lobby, achievements list and
  boards all treat it as switched off. Class switches and saves are never touched. Teachers can always open every game.
- **Browser:** the pupil's settings read asks for one more column, `releases` (`src/data/gameReleases.ts`), so there is no extra
  request. A held game's page says "Coming soon". The "New" tag starts from the day a game came out.
- **Banner:** `src/releases/ReleaseBanner.tsx`. Now = the newest star, for two weeks at most; next = the star in the next 7 days.
  A game the class has switched off is never advertised there.
- **Pictures:** `src/assets/releases/<id>.webp` is a screenshot of play (800 x 500), found by name; with none, the home card's
  painting shows. The words are the game's "New game" line in What's new, else its tagline.

## Good to know

- A **new** game isn't in the rollout by itself: it is on for everyone the day it goes live, as before. To make pupils wait for it,
  add it on Admin, Game releases.
- The plan was only filled in where there are real people. A test database has no plan, or every game's own tests would fail once
  its games were held.
