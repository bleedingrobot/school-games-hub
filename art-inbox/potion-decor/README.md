# Potion Shop: shop fronts and decorations (art inbox, 1 Dec 2026)

Picks for docs/POTION-DECOR-PLAN.md, painted on JamesGaming (ComfyUI). Nothing is wired into the game yet.

- `fronts/`: 8 shop fronts, 2304x1296. All are img2img from today's `workshop.webp` so the floor and back wall line up
  with the makers' SPOTS (check every spot before use). `workshop.png` is a **plainer repaint** of the starting room
  (James: fine to make the current shop less impressive), so each front is a step up.
  Strength (denoise): workshop 0.80, cottage/lighthouse/lodge 0.88, bazaar/reef/castle/observatory 0.94. `fronts.py` repaints them.
- `decor/`: 16 decorations on white, 1024 px, to cut out with rembg at tidy time (`config.decor.json`, kind `cut`).
  - `rainbowfire`: the model won't paint truly rainbow flames; plan to cycle the fire's colours with a CSS hue-rotate.
  - `fireflies`: cute round glowing bugs; could also be done with CSS dots.
- `contact-sheet.jpg`: everything in price order.

Other tries are in `Games Hub\showdown-art-out\potion-decor\out` and `out-decor\p` on JamesGaming.
