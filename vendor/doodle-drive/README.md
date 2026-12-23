# Doodle Drive (for the hub game Doodle Drive)

The game in Doodle Drive (`src/games/doodle`, docs/DOODLE-PLAN.md) is [Doodle Drive](https://github.com/pratyushshivam/doodle-drive)
by Pratyush Shivam, MIT licence (public/doodle/LICENSE.txt beside the built game). Its physics is planck.js (MIT), shapes are
cut up with poly-decomp-es (MIT), every sound is made in code, and the font is Bricolage Grotesque (SIL Open Font Licence,
public/doodle/FONT-LICENSE.txt). Pinned to commit `9abd983376730c226af44ead993a9089951e1c1c`.

It is TypeScript built with its own Vite and needs planck, which the hub doesn't use, so it is built on its own:

- `hub.patch`: the hub's changes to its source.
- `build.sh`: clones the pinned commit, applies the patch, builds, and writes the game to `public/doodle/` (committed, about
  0.4 MB). Run it after changing the patch. To change the patch: clone, `git checkout` the commit, `git apply hub.patch`,
  edit, then `git add -A -N . && git diff -- . ':!package-lock.json' > hub.patch`.

## The hub's changes (hub.patch)

- `src/hub.ts`: the bridge to the hub page (messages key `dd`, same origin only). In the frame the game waits for the pupil's
  save from the hub before it starts (`ready(boot)`), and `game/store.ts` keeps the save in `HUB.data.save` (sent back on
  each change) instead of the device's localStorage; a drawing too big for the server's 60 KB is left out of the save.
  Opened on its own it behaves like the original, and every maths moment just says yes.
- Maths moments (the world holds still while a question is open): a **Turbo** button beside Go (motors 1.7x stronger and
  1.35x faster until the pupil goes back to the paper, `Sim(course, doodle, turbo)`), a **Tow truck** button in the Stuck box
  (`Sim.tow()`: lifts the machine upright and sets it down 3 m on, once a go) and six **magic paints** (`COLORS` 5 to 10,
  shown with a star until won; `saved.paints`).
- **Flag check** (`main.ts` `finish()`): reaching the flag asks a maths question (`ask("flag")`); only a right answer
  finishes the course (best time, stars, next course opens); the hub's server counts the finish from that answer.
- Harder (James, 21 Dec 2026): five more courses after the original ten in `engine/courses.ts` (Goat Track, Leap of Faith,
  Crate Canyon, Slippery Slope, The Gauntlet), then ten more, 16 to 25 (Seesaw City to The Grand Final), so pupils don't
  run out, courses open in order (`unlocked(i)`: the one before has a best time), and
  the ready-made starter buttons are gone from the paper (`STARTERS` stays for the tests and the drawing hint).
  3 new courses a NZ day (`newLeft()`/`canPlay(i)`, count in `saved.day`, allowance `HUB.newCourses` from the hub's
  `init`; replays free).
  `tests/courses.test.ts` checks each harder course is finished by a starter but not by every doodle
  (16 to 25 by one of the ready-made starter cars).
- In the hub: the frame's own mute button is hidden (the hub's bar has the sound switch); the share picture, Share buttons
  and social/meta pictures are gone everywhere.
