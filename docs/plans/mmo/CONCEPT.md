# Number Valley: one-page concept (working title)

Planning, 20 Dec 2026 NZ. Our own kids' maths MMO on RPG-JS v5. Resources research: https://claude.ai/artifact/4ukcD5LadLAzWE312fCZZH. Prototype room: `mmo/` (see [PLAN.md](PLAN.md)).

## The pitch

A small, bright valley that a class explores together. **Every action in the world is a piece of maths**: you walk to the right spot on a giant number line to open a gate, share a harvest fairly between friends, cut planks the right length to fix a bridge, turn by compass points to cross the hills, and read the clock tower to catch the ferry. Nobody answers a quiz to open a chest; the maths *is* the move.

## Who and where

- Years 3 to 6 first (Year 5 is the first slice, [ZONES-YEAR5.md](ZONES-YEAR5.md)), on the site's normal pupil sign-in.
- **You only ever meet your own class.** Each zone is a room per class (one Cloudflare Durable Object per class and zone, like Class Live).
- The teacher has an on/off switch, session times, and sees progress in the Progress tab, never shown to classmates.

## A 15-minute session

1. **Arrive at the plaza** and see classmates' avatars (generated names like "Bright Kiwi").
2. **Job board**: three jobs picked by the server from the pupil's ladder place: one on their current skill, one review of an old skill, one class job that needs everyone.
3. **Walk to a zone** and do its puzzles. Each puzzle takes 30 to 90 seconds, with a maths move every 10 to 20 seconds. We measure "share of time spent on maths" and keep it high.
4. **Class gates**: some gates open only when everyone in the room has done their part (everyone stands on the right number). Classmates can help by pointing with preset phrases ("Try the next stone!").
5. **Rewards** go into your own hut and the class's shared garden: decorations, plants, a pet. Everything is earned by playing; nothing is bought, and nothing shows who is better at maths.
6. **Home-time bell** at the end of the session time the teacher set.

## How maths drives each action

| Action in the world | Maths | Ladder skills (Year 5) |
|---|---|---|
| Stand on the right stone of the number line | place value, rounding, adding thousands | place-million, compare-big, round-huge, mental-big |
| Share the harvest into equal baskets | multiplying and dividing | times-2by1, factor-pairs, remainders, derived-facts |
| Cut planks so a gap is filled exactly | decimals that make 1, mixed numbers | decimal-bonds, add-hundredths, mixed-improper |
| Build a fence round a paddock | perimeter, units | perimeter, metric-mm-km |
| Pay at the market and check the change | money, percentages | money-y5, percent-basic |
| Turn and walk by compass to cross the hills | compass, angles | compass-4, angle-types |
| Catch the ferry from the clock tower | time | clock-read, time-24 |
| Read the tide marks to cross the sandbar | patterns | pattern-decimal |
| Choose the safest path at the weather station | chance | chance-words |

## Rules we design in from day one

- No typed chat: preset phrases only, with blanks filled by the game. No typed names: name generator.
- Class-only rooms. No player-against-player fights, no trading between players.
- No loot boxes, random paid rewards, streak guilt or "come back" nudges.
- The server decides every answer and reward (site rule).
- Minimum data: school login, class, progress (ready for a school privacy check).
- Help me works here too, and questions follow the site's kid-friendly rules.

## Tech in one line

RPG-JS v5 (MIT) in MMO mode on Cloudflare, sign-in and saves through Supabase, maths from `shared/maths/` marked on the server, Tiled maps.

## Art, voice and music

Stand-ins: Ninja Adventure (CC0) ([ART-KIT.md](ART-KIT.md)). Final art painted with ComfyUI on the gaming PC in the same 16px-grid style; Bella reads text aloud; music from ACE-Step. Achievements and trophies planned for every zone (painted).

## Open questions for later

1. Which years first after Year 5 (Years 3 to 4 need simpler zones)?
2. Free roam at home, or only in class time?
3. One shared world per class, or classes mixing in the plaza on special days (preset phrases only)?
