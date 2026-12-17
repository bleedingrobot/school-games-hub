# Toon Flap expansions: painting (tonight, on JamesGaming)

One try per picture first (`--tries 1`), then repaint only the weak ones.

1. Game art (158 new pictures: worlds 12-27, 19 flyers x 3 poses, 8 trails, 12 extras, 12 boss poses, 10 hats, 11 stickers):
   `python3 scripts/toonflap-art.py paint ~/dragon-art-inbox/toonflap-art --tries 1 w12- w13- w14- w15- w16- w17- w18- w19- w20- w21- w22- w23- w24- w25- w26- w27- tin-copter- paper-kite- gummy-balloon- lantern-owl- hero-pigeon- unicycle-bird- leaf-glider- pixel-dragon- brick-biplane- super-toaster- silver-screen- night-ruru- star-kite- bunny-copter- egg-pod- little-grumble- robo-crow- inky- baron-balloon- trail-film-strip trail-ink-splats trail-pow-stars trail-pixel-blocks trail-sprinkles trail-star-dust trail-jelly-beans trail-thunder-bolts extra-spring extra-portal extra-key extra-firefly extra-storm-cloud extra-brick extra-star-pickup extra-egg-pickup extra-throw- boss- hat- sticker-`
   Then add picks to docs/toonflap-art/picks.json and run `~/.cache/rembg-venv/bin/python scripts/toonflap-art.py tidy`.
2. Trophies and the Director's Cut picture (10): `python3 scripts/game_art.py docs/toonflap-expansions-art/trophies.json paint ~/dragon-art-inbox/toonflap-trophies --tries 1`, picks in trophy-picks.json, then `tidy`.
   Lesson from other trophies: the "epic" style keeps adding a hero figure; repaint or paint it out by hand.
