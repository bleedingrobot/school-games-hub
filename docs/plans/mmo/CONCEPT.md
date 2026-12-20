# Number Valley: one-page concept (working title)

Planning, 20 Dec 2026 NZ. Our own kids' maths MMO on RPG-JS v5. Resources research: https://claude.ai/artifact/4ukcD5LadLAzWE312fCZZH. Prototype room: `mmo/` (see [PLAN.md](PLAN.md)). Zones: [ZONES.md](ZONES.md).

## The pitch

A small, bright valley that a class explores together, built to be **fun first**: explore, find things, help classmates, build up your hut and the class garden. **All the maths comes from each pupil's own ladder place** (James, 20 Dec 2026), in the site's normal question box, so any child can play any part of the world at their own level. Two classmates at the same gate get different questions.

## Single player first

Everything works for one pupil on their own; playing with classmates is a bonus, never needed. Groups come later ([PLAN.md](PLAN.md) P7).

## Who and where

- Years 1 to 8: anyone on the ladder can play, because the world never sets the level; the ladder does.
- **You only ever meet your own class.** Each zone is a room per class (one Cloudflare Durable Object per class and zone, like Class Live).
- The teacher has an on/off switch, session times, and sees progress in the Progress tab, never shown to classmates.

## A 15-minute session

1. **Arrive at the plaza** and see classmates' avatars (generated names like "Bright Kiwi").
2. **Job board**: three fun jobs (find the lost lamb, water the class garden, fix the bridge).
3. **Maths moments**: gates, chests, repairs and class jobs ask *your* next ladder question (current skill or review, as the ladder chooses), with Help me. A maths moment comes every 20 to 40 seconds of play, and we measure the share of time spent on maths.
4. **Class gates** open when everyone in the room has answered their own question. Classmates can cheer each other on with preset phrases.
5. **Rewards** go into your own hut and the class's shared garden: decorations, plants, a pet. Everything is earned by playing; nothing is bought, and nothing shows who is better at maths.
6. **Home-time bell** at the end of the session time the teacher set.

## Where maths shows up

| In the world | What happens |
|---|---|
| Gate stones before a class gate | Your own ladder question; the gate opens when everyone is ready (prototype) |
| Chests and finds | A ladder question to open; a wrong answer shows the right one and gives a new question |
| Repairs (bridge, fence, well) | A short run of ladder questions, one per plank or post |
| Class jobs | Everyone's right answers fill one shared bar |
| Festival night (weekly) | Review questions from each pupil's own ladder history |

## Rules we design in from day one

- No typed chat: preset phrases only, with blanks filled by the game. No typed names: name generator.
- Class-only rooms. No player-against-player fights, no trading between players.
- No loot boxes, random paid rewards, streak guilt or "come back" nudges.
- The server decides every answer and reward (site rule).
- Minimum data: school login, class, progress (ready for a school privacy check).
- Help me works here too, and questions follow the site's kid-friendly rules.

## Tech in one line

RPG-JS v5 (MIT) in MMO mode on Cloudflare, sign-in and saves through Supabase, every question from the pupil's ladder place via `shared/maths/`, marked and recorded on the server, Tiled maps.

## Art, voice and music

Stand-ins: Ninja Adventure (CC0) ([ART-KIT.md](ART-KIT.md)). Final art painted with ComfyUI on the gaming PC in the same 16px-grid style; Bella reads text aloud; music from ACE-Step. Achievements and trophies planned for every zone (painted).

## Open questions for later

1. Junior pupils (Years 1 to 2): typed questions or the picture ones too?
2. Free roam at home, or only in class time?
3. One shared world per class, or classes mixing in the plaza on special days (preset phrases only)?
