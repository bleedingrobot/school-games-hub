# Reel Bay expansion ("way more to catch")

Status: rules, database, screens, voice built (18 Dec 2026 NZ); paintings + rock pool music being made on JamesGaming; then PR and live.

James, 18 Dec 2026 NZ: Reel Bay "lacks replayability". Vote page https://claude.ai/artifact/TF7UC7vytkaWXYR6U4TcJg :
YES to 42 ideas, NO to "Class fishing contest". All three Rock Pools unlocks Yes (any ONE opens the Rock Pools). Build all to live.

Rules that do not change: one ladder question per bite / per shop buy / per crab race; a right answer lands it, a wrong answer
never takes anything away. No free text anywhere (boat looks are picked from a list). Everything that counts is worked out by
the server from the trip seed (shared/reel), the browser only plays it.

## Data (shared/reel)

- `fish.ts` FISH grows into the whole catch book. New field `kind`: fish | crab | critter | junk | trash | special | legend.
  `fact` (one sentence, Bella reads it). Pool creatures only come from the Rock Pools.
- New habitats `river`, `wreck`, `pool`; new spots River Mouth (dinghy), Shipwreck (launch), Rock Pools (unlocked).
- `extras.ts`: variants (shiny ~1/100, albino, blue snapper / black kahawai / golden flounder, monster 2x with a crown,
  hermit shells plain/spotty/teacup/golden, Santa hat in December, glowing at Matariki), weather by NZ day, tide by clock,
  sea serpent sighting from the seed, bottle notes + map pieces + chest, collection sets, Aunty Moana's daily request,
  baits/lures weights, legends + clues, crab race speeds.
- `planTrip(seed, spot, time, casts, firstTrip, extra)` with extra = { day, bait, weather, boost, tide, force }.
- Progress gets: pearls, notes, mapPieces, chests, serpent, trash, shinies, variants, legends, sets, tank, look, moana, pot,
  races, pools (how it was unlocked). readProgress fills them for old saves.
- Gear: shelves tackle / bait / pools / tank / boat. Baits (squid, pilchard, spinner, glow, bread), reef boots + net (opens Rock
  Pools), crab pot, tank decorations, boat looks (pearls).

## Stages (one PR each, through to live)

- E1 Catalogue: all new catches with facts, kinds, habitats; River Mouth + Shipwreck; variants; Catch Book with set tabs
  and set rewards; drawn fallbacks; art config entries for every new picture (RC paints while the rest is built).
- E2 Rock Pools: three unlocks (10 kinds in the log, tide map bottle on trip 5, reef boots + net), scoop-and-peek trip
  (right answer scoops), tide panel, hermit shells, crab pot (set on a pools trip, collect next day).
- E3 Specials: mermaid Marina (pearl), bottles + notes book + map pieces + treasure chest, sea serpent sightings, funny junk,
  trash recycled for coins + class Clean Bay meter (table reel_clean_bay; full = more rare bites for the class that NZ day).
- E4 Legends (5) with clue noticeboard and special fight moves; baits and lures picked before a trip.
- E5 Weather + scene effects, seasonal events, Aunty Moana's daily request, boat looks, home aquarium, trophy wall, crab races (replaced 22 Dec 2026, docs/plans/reel-crab-team/PLAN.md).
- E6 About 12 new achievements + trophies Rock Pool Ranger, Legend of the Bay, Shiny Collector, Guardian of the Bay;
  Bella fish facts; rock pool music + sounds; guide/docs.
- E7 Paintings for every new catch, place, person and trophy (JamesGaming, one try each, repaint weak ones).
