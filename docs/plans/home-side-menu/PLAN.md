# Home page side menu (option D)

James, 20 Dec 2026: "With so many games we really need to rethink the main dash board". Four options were mocked up (A game
shelves, B game wall with filters, C short home + library page, D side menu of types); James picked **D**.

## How it works (LIVE)

- `src/pages/Dashboard.tsx`, `SIDE_MENU_ON = true`: below quests and games still going, a menu of game types down the left
  (a row of tabs that scrolls sideways under 700px) shows ONE type's cards at a time. `false` brings back the folding groups.
- Menu: My games (pinned, then most played; "Popular in your class" with neither), Early years, Build & grow,
  Race & fly, Action & adventure, Puzzles & chill, Board & card games, Training (Training + Century Club), All games (A to Z).
  A type with no games for the class is left out (Board & card games goes when Non-maths games is off).
- Each game's type: `kind` in its GameDefinition (`src/games/types.ts`, names in `src/games/kinds.ts`). Left out, it is guessed
  from `group`, so a new game always shows somewhere. Pick by how the game plays, not its maths.
- The pupil's chosen type is kept as `menu:<id>` inside `home_layouts.collapsed` (like `view:compact`), so it follows them to any
  device; none means My games.
- Compact view still works (small tiles in the chosen type). Pins still work (My games); a pinned game also stays in its type.
- Find a game (20 Dec 2026, James: scrolling for types was a pain): a search box above the menu matches any game's name or type
  (no macrons, capitals or apostrophes needed) across every type; tapping a type clears it. On phones the type tabs wrap onto a few
  rows instead of scrolling sideways.
- 20 Dec 2026 (James): Play with your class taken off; Clan Quest and Sky Isles are Build & grow; Class Live and Class Showdown have
  no home card (`noHomeCard`), pupils join them from the pop-up and teachers start them from the Class Live card.
- Mock-ups: project files `home-dash-options/`.
