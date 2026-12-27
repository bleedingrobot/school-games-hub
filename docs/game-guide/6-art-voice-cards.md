# 6. Art, the home card and Bella's voice

James paints the final art himself in the evening, on his gaming PC with ComfyUI. A thread never waits for art and never asks James to approve screenshots: build with drawn stand-ins, write the art plan, and carry on to live.

## Painted art

1. **Build with drawn (code) art first** and keep it as the fallback for good, so a picture not downloaded or not painted yet still works.
2. **Write `docs/<ID>-ART-PLAN.md`:** every picture, its size, and a prompt for each, staged so each screen can go live on its own. Copy `docs/TOON-FLAP-ART-PLAN.md` (older pupils) or `docs/WEKA-ART-PLAN.md` (junior).
3. **Write `docs/<id>-art/config.json`** from [templates/art-config.json](templates/art-config.json) (cut down from `docs/weka-art/config.json`): style words, `inbox`, `picks`, `art_dir`, `home_dir`, and each picture's `prompt`, `size`, `kind` (`cut` = cut out of white, `scene` = kept whole with an 800 px copy, `card` = home card), `folder` and `file`. Check it with `python3 scripts/game_art.py <id> paint OUT --dry-run`.
4. **There is one art script:** `scripts/game_art.py`. Never write a new `<id>-art.py` (the old per-game scripts stay only for old games).
5. Paint (`paint`) on James's gaming PC through a Remote Control session (handover README has the folder): **one try per picture first**, then repaint only the weak ones. During the school day check first that he isn't using the PC. The chosen try goes in `docs/<id>-art/picks.json`. Fetch the files yourself; never ask James to drag or upload.
   - ComfyUI paints fake letters and faces: add "no letters, no signs" to every prompt, "plain ball" for balls, "no face, no head" for objects that grow faces (cars got faces until Roadster used a road style). Hand-fix what it can't get (Claw's pukeko shield).
   - Never run `tidy --force` over hand-cut cut-outs: it undoes them (Match tiles, CatDuck table).
   - A new game's usual set: home card (+ `-small`), 3 trophy tiers, 2 quest pictures. Ship them in the game's PR where you can; if it goes live with stand-ins, paint straight away and take the id out of `NOT_PAINTED_YET`.
6. A later thread runs `tidy` (rembg) to write the `.webp` files into `src/games/<id>/art/`, adds `CREDITS.md` in the art folder, and checks `src/games/art.test.ts` passes (no missing or spare pictures).
7. **Size:** a Chromebook on school wifi loads them, so keep each picture under 150 KB where you can and never over 400 KB (`scripts/picture-sizes.test.ts` fails above that). A big backdrop is a `.webp` at about 1600 px wide, quality 80. An extra-sharp copy for big screens is allowed only as `<name>-hd.webp` next to the normal one and picked only on the best graphics level (Star Trader's Forge, `src/games/trader/forge/art.ts`; the check allows `-hd` there only).

## The home page card

- A game without a card picture shows a band of its `colours` and its `Icon`, so nothing breaks while you build.
- Style: the Marble Rush course-card look (`docs/HOME-ART-PLAN.md`): a bright, flat storybook landscape, wide 16:9, about 1600 × 900, subject in the middle, calm sky at the top, **no text**. Put its prompt in your `config.json` as a `card` picture.
- When it is painted: drop `src/assets/home/<id>.webp` (about 1600 px) and `<id>-small.webp` (about 640 to 800 px) in. They are found by file name, no import lines; add a `FOCUS` line in `src/components/gameCardArt.ts` only if the Play button's crop needs moving. `src/games/art.test.ts` fails if a game has no picture (add it to `NOT_PAINTED_YET` until it does) or a picture has no game.

## Read-aloud: Bella for every game

- **Bella (Kokoro voice `af_bella`) is the read-aloud voice for every game**, junior or older (James, 4 Nov 2026).
- Put every line the game can say in `src/games/<id>/voiceLines.ts` as `allVoiceLines()`, built from the same word functions the screens use (`words.ts`), so text and clips can't drift. Add the kit's voice-lines test: `voiceLinesSuite(game, allVoiceLines)` from `src/kit/voiceLinesSuite.ts` (copy `src/games/weka/voiceLines.test.ts`). It writes `public/voice/<id>/lines.json`, the list the clip script records: after changing a line run `WRITE_VOICE_LINES=1 npx vitest run src/games/<id>/voiceLines.test.ts`. The test lists each line that says "maths" a second time with "literacy" in its place, for when a student picks Literacy: record those too, nothing else to do.
- Play lines with `speak(text, '<id>', onEnd)` from `src/speech.ts`: the clip if there is one, else the browser's voice. Start the answer clock in `onEnd`.
- The voice-lines test fails while a line has no clip, so make the clips in the same PR: set up Kokoro as in the header of `scripts/voice-clips.py`, then `python3 -I scripts/voice-clips.py <id>` records the missing lines into `public/voice/<id>/` (`--list` shows the games). This works in the cloud container (Dec 2026): `pip install kokoro-onnx` into a venv at `~/kokoro`, model files from the kokoro-onnx GitHub releases, then `~/kokoro/.venv/bin/python -I scripts/voice-clips.py <id>`; reinstall in each new container. If the network blocks it, otherwise on James's Mac through folder access or a Remote Control session.
- Read-aloud lines never give away the answer still being worked out.
- **Music drops to 10% while any voice talks**, by itself (`src/lib/quietMusic.ts`; James, 27 Dec 2026): looping players and the hub's own tracks need nothing. A game in a frame that makes its tune with Web Audio puts `data-own-music` on its `<iframe>`; a game on the page that does so sends the tune through `underVoice(ctx)`. Clips must live under `public/voice/`.
