---
name: game-music-button
description: Maths games' 🎵 music switch lives in each game's top button row (MusicButton), not floating; 2 Dec 2026
metadata:
  type: project
  modified: 2026-12-02T06:19:13.349Z
---

James, 2 Dec 2026: the floating 🎵 music/volume button (bottom-left, fixed) covered game buttons; he wants it at the top of every screen.
Done: `MusicButton` in src/games/GameMusic.tsx, placed in each game's HubButtons beside Sound (and Star Trader's HUD, Dragon Maths, Diamond's SoundButton); games that keep the hub bar (archery, kingdom, mine, space) get it in the hub bar (Layout.tsx). GamePage's `<GameMusic id>` only plays the track and tells the buttons which game is open. Off: one tap turns it on (note shown crossed out, never 🔇, which looked like a 2nd Sound button). On: a tap opens an off + volume panel where the device allows volume (not iPhones); the panel is portalled to <body> with position fixed, because game panels (Potion Shop coins) covered it inside the row (fix PR #1143, 3 Dec 2026). Upright phones ≤430px hide the full-screen button next to 🎵 to keep the row the same width.

**How to apply:** a new maths game with a game-<id>.mp3 track must put `<MusicButton className="<its button class>" />` in its top row; never bring back a fixed/floating music button.
