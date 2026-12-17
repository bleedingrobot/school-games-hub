# Iron Thunder: credits

## Game feel: SuperTuxKart (ideas and numbers only)

Iron Thunder's driving was tuned by reading **SuperTuxKart** (https://github.com/supertuxkart/stk-code, GPL v3):
`data/kart_characteristics.xml` and `data/stk_config.xml` (master, read 1 Dec 2026). We took its starting numbers and
ideas: the light / medium / heavy class factors, the speed-dependent turn radius, the two powerslide boost levels, the
launch boost and false-start stall, the slipstream box, nitro, the rescue time and the suspension stiffness.

No SuperTuxKart code, names, characters, karts, tracks, art, music or sounds are used. The engine in `shared/iron/` is
new code written for Iron Thunder (see the header of `shared/iron/physics.ts`).

## Pictures and sounds

Stage 2 has no paintings or recordings: the cars are built in code from boxes, the track and scenery from its simple
shape, the textures are drawn in the browser, and the sounds are made in the browser. Stage 5 adds paintings (made on
the school's own computer), music and voice, listed here when they arrive.

Car skins (`paint/skins/`) and door badges (`paint/emblems/`): painted 17 Dec 2026 in ComfyUI on James's PC from docs/iron-art/config.json; skins turned grey by scripts/iron-skins.py.
