# Holiday quests: one whole-school quest per NZ public holiday

**Status:** built 6 Dec 2026 NZ (migration `20261206102927_holiday_quests.sql`). Each quest is off until a school admin
switches it on (Admin → School quests, under Christmas Spirit). Switching on early is fine: it only counts, and pupils only
see it, during its dates.

James (6 Dec 2026 NZ): "Make a list of public holidays in NZ, plan and create a school quest like the Christmas one we just
made, use that as a template." Read as: one quest per public holiday, each running around its date, built the Christmas
Spirit way (docs/plans/xmas-spirit/PLAN.md).

## NZ public holidays, 2027

From employment.govt.nz (public holidays and anniversary dates). Weekend holidays move to the Monday ("Mondayised").

| Holiday | 2027 (observed) | Quest |
|---|---|---|
| New Year's Day + Day after | Fri 1 Jan, Mon 4 Jan | New Year Fireworks |
| Waitangi Day | Sat 6 Feb (holiday Mon 8 Feb) | Waitangi Day: Together |
| Good Friday + Easter Monday | Fri 26 Mar, Mon 29 Mar | Easter Egg Hunt |
| ANZAC Day | Sun 25 Apr (holiday Mon 26 Apr) | ANZAC Day: We Remember |
| King's Birthday | Mon 7 Jun | King's Birthday Crown Jewels |
| Matariki | Fri 25 Jun | Matariki: Nine Stars |
| Labour Day | Mon 25 Oct | Labour Day: Build It |
| Christmas Day + Boxing Day | Mon 27 Dec, Tue 28 Dec | Christmas Spirit (already its own quest) |

Regional anniversary days 2027 (one region each, so no quest): Wellington Mon 25 Jan, Auckland and Nelson Mon 1 Feb,
Taranaki Mon 8 Mar, Otago Mon 22 Mar, Southland Tue 30 Mar, South Canterbury Mon 27 Sep, Hawke's Bay Fri 22 Oct,
Marlborough Mon 1 Nov, Canterbury (Show Day) Fri 12 Nov, Westland and Chatham Islands Mon 29 Nov.

2027 school terms: Term 1 starts 28 Jan–3 Feb, ends 9 Apr; Term 2 27 Apr–2 Jul; Term 3 19 Jul–24 Sep; Term 4 11 Oct–17 Dec.

## Windows (NZ days, both ends counted)

Picked so each one has school days in it, around the holiday.

| Quest | 2027 window | Notes |
|---|---|---|
| New Year | 1–17 Jan | summer holidays: home play |
| Waitangi | 1–14 Feb | first two weeks of Term 1 |
| Easter | 15 Mar–4 Apr | two weeks before Good Friday to the Sunday after Easter |
| ANZAC | 19 Apr–2 May | last week of the holidays and first week of Term 2 |
| King's Birthday | 31 May–11 Jun | |
| Matariki | 14 Jun–2 Jul | to the end of Term 2 |
| Labour Day | 18–29 Oct | |

Next year: add 2028 rows to `holiday_windows` and `windows` in `shared/holidays/quests.ts` (Easter 14–17 Apr 2028,
Matariki 14 Jul 2028). Nothing else changes; wins are kept per year, rewards already owned stay.

## Who

As Christmas Spirit: Years 4–6 pupils and teachers (`xmas_player`), hidden accounts left out.

## The quests

Each challenge is one game measure already counted by a class-quest watcher, totalled over the window, sized at about one
short sitting (the Christmas amounts). The school meter: every challenge anyone at the school finishes adds 1, and six
milestones light the school's picture from the bottom up.

| Quest | Challenges | Each one is a | School picture | Rewards (title · frame · trophy) |
|---|---|---|---|---|
| New Year Fireworks | 6: Toon Flap, Marble Rush, Diamond Drop, Neon Jump, Sky Isles, Potion Shop | firework | fireworks show | New Year Spark (1) · Fireworks frame + bronze (2) · silver (4) · Fireworks Legend + gold (6) |
| Waitangi Day: Together | 6: Sky Isles, Marble Rush, Toon Flap, Diamond Drop, Potion Shop, Neon Jump | harakeke strand | the school whāriki (woven mat) | Team Player (1) · Harakeke frame + bronze (2) · silver (4) · Kotahitanga Champion + gold (6) |
| Easter Egg Hunt | 8: Toon Flap, Goblin Storm, Archery, Diamond Drop, Neon Jump, Marble Rush, Potion Shop, Sky Isles | egg | egg basket | Egg Hunter (1) · Easter Egg frame + bronze (3) · silver (5) · Golden Egg Legend + gold (8) |
| ANZAC Day: We Remember | 6: Toon Flap, Marble Rush, Diamond Drop, Neon Jump, Potion Shop, Sky Isles | poppy | poppy wreath | Poppy Planter (1) · Red Poppy frame + bronze (2) · silver (4) · Poppy Keeper + gold (6) |
| King's Birthday Crown Jewels | 6: Archery, Dragon Maths, Goblin Storm, Smash Quest, Diamond Drop, Potion Shop | jewel | the school crown | Royal Helper (1) · Royal Crown frame + bronze (2) · silver (4) · Crown Champion + gold (6) |
| Matariki: Nine Stars | 9, one per star of Matariki | star | Matariki sky | Star Gazer (1) · Matariki Stars frame + bronze (3) · silver (6) · Nine Stars Navigator + gold (9) |
| Labour Day: Build It | 8: Toon Flap, Goblin Storm, Diamond Drop, Neon Jump, Marble Rush, Potion Shop, Sky Isles, Smash Quest | tool | a house being built | Busy Builder (1) · Tool Belt frame + bronze (3) · silver (5) · Eight Hour Hero + gold (8) |

Matariki's stars (what each is connected to: Te Papa, Prof. Rangi Matamua via Wellington City Council; Western names in brackets): Matariki (Alcyone, the mother star: wellbeing, gathering) Potion Shop,
Pōhutukawa (Sterope, loved ones who have died) Neon Jump, Tupuānuku (Pleione, food grown in the ground) Diamond Drop,
Tupuārangi (Atlas, birds, fruit and berries) Toon Flap, Waitī (Maia, fresh water) Marble Rush, Waitā (Taygeta, the ocean) Sky
Isles, Waipuna-ā-Rangi (Electra, rain, hail and snow) Goblin Storm, Ururangi (Merope, the winds) Archery, Hiwa-i-te-rangi
(Celaeno, wishes for the year ahead) Dragon Maths.

**Matariki pictures are drawn, not left to the AI** (James, 6 Dec 2026: they must be accurate): the painted skies are starless
and `scripts/matariki-sky.py` draws the nine stars from their real positions, turned as seen from Aotearoa (south up), low
in the north-east before dawn. Each star's token is the cluster with that star lit. The fact says some iwi look to Puanga.
The legend title is Nine Stars Navigator (not "Matariki Star": Matariki is the mother star's name).

## Being respectful

- Every card has a short, accurate, kid-friendly line about the holiday (Te Tiriti signed 6 Feb 1840; ANZAC Day remembers
  all who served and died, from Gallipoli 1915; Matariki's remembering, celebrating and looking ahead; Parnell's 8-8-8).
- **ANZAC Day is calm**: only gentle games (no fights, no battles), no confetti or fanfare, no "!" on the celebration, Bella
  says "Thank you. You laid a poppy on the school wreath.", the legend line ends "We will remember them." Art: poppies, a
  wreath, dawn, doves; no soldiers, weapons or flags.
- **Waitangi and Matariki art** uses landscapes, harakeke, stars and a plain-weave mat: no carvings, kōwhaiwhai, moko or
  other taonga made by AI. Te reo is spelt with macrons; Bella says it from respellings in `scripts/voice-clips.py`.
- King's Birthday shows a crown only, never a picture of the King.
- Easter is described as a Christian festival plus eggs and buns; the art is eggs and bunnies only.

## How it counts (server)

`quest_add()` (the one way the class-quest watchers count) also keeps a tally for a holiday player while a holiday quest
with that measure is on at their school and today is in its window; `holiday_check()` writes `holiday_wins` when the
window's total reaches the amount, then `holiday_awards()` gives what `holiday_rewards` lists. A holiday error is only a
warning: it never stops a save or a class quest. Tables: `holiday_quests`, `holiday_windows`, `holiday_challenges`,
`holiday_rewards`, `holiday_runs` (admin switch per school, quest, year), `holiday_wins`. Any newer migration that replaces
`quest_add`, `special_title_ids` or the `owned_frames` check must keep the Christmas and holiday parts.

## Screens

- Home page (`src/holidays/HolidayQuest.tsx`, below Christmas Spirit): asks `my_holiday()` only on a day inside a window.
  Banner, holiday fact, the school picture + meter, my tokens with Play links (Matariki shows each star's name), rewards
  ladder, celebration on a new win (remembered in the browser per quest and year).
- Teacher Quests tab (`TeacherHoliday.tsx`): class table while a quest is on, and for 3 weeks after one with wins.
- Admin → School quests (`AdminHolidays.tsx`): every coming quest with its dates, switch on/off one at a time or all at once.
- Preview: `PREVIEW=holidays npx vite --config vite.game-preview.config.ts`, `?quest=matariki&done=3&school=130&party=1`.

## Art and voice

- `docs/holiday-art/config.json` (`python3 scripts/game_art.py holiday ...`): per quest a banner, the school picture, a token,
  a frame and the trophy in 3 metals (49 paintings). Until painted, emoji and drawn rings stand in. Tokens on New Year,
  Easter, King's Birthday and Labour Day are tinted a different colour per challenge from one painting.
- Bella: `public/voice/holidays/` from `lines.json` (two lines per quest, in `HOLIDAY_QUESTS[].say`).

## Later

- Christmas 2027: move Christmas Spirit onto these tables as an eighth quest (it is still its own December 2026 code).
- Years 1–3 version with the junior games, if James wants it.
