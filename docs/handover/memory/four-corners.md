---
name: four-corners
description: Four Corners (Class Live game: avatars run to corners, dice picks one, jail + 3 maths questions) ALL stages LIVE 25 Nov 2026 NZ (PRs #813, #815, #816)
metadata:
  type: project
---

James, 25 Nov 2026 NZ (thread "Build the Four Corners class game"): Class Live activity `corners`. Stages 1-2 LIVE 25 Nov 2026 NZ (PR #813, migration 20261125000300_classlive_corners). Plan: docs/CORNERS-PLAN.md (answers table, rules, movement design). Art plan: docs/CORNERS-ART-PLAN.md + docs/corners-art/config.json (41 pictures, drawn stand-ins in game now).

James's answers: live joystick / arrow keys; anyone not in a corner = jail; jail = miss next round, 3 right answers to return; ends on Class Live timer, most safe rounds wins; power-ups picked up on the map, switched on by a question once in a corner; all extras in, unlocked round by round; new map each game (snow, jungle, castle, space); own hub avatar; big 3D dice, drumroll, Bella.

Movement: pads save spot via DB rpc classlive_move every 0.4 s (not the edge fn); projector polls classlive_positions 0.3 s.

Follow-ups LIVE 25 Nov 2026 NZ: PR #815 (James) teacher picks run time 6-12 s on the card (default 10, same every round; game.runS) + end-of-game awards (luckiest, power-ups, teleports, maths whizz/streak/fastest/sharpshooter, lone ranger, never caught, class facts; pad shows own stats; teleports counted via play {warp}). PR #816 stage 3: 41 paintings + 8 map tracks (corners-<map>[-hot].mp3) made via Remote Control on JamesGaming (James's gaming PC) (branch corners-art-inbox). James hasn't listened to the map tracks yet.
PR #817 (25 Nov NZ, James): pad board fills the iPad (landscape grid), painted backdrops corners/back-<map>, questions as a fixed pop-up over the game, late-join code (session.joinCode for class games, shown in the teacher bar; hub Lobby code box sends 4 digits to /classlive?code=), CornersGuide power-ups/hazards page (lobby button on both screens), second half corner swap (game.halfAt, round.swap, mine.lastCorner; caught for staying put; untimed from round 8).
Backdrop lesson: never say "a game board sits on top" in a backdrop prompt, ComfyUI paints a board; say "an empty open middle with nothing in it". See [[class-showdown]], [[work-board]].
25 Nov NZ later: PR #818 "Back to Class Live" end button; PR #820 jail questions retry a failed ask every 2 s (bug: kids in jail got no questions), big "free" countdown (freeAt in PlayerView), big PowerCard on pad for held/on powers (speedLeft/ghostLeft); PR #821 guide button on teacher setup card, CornersGuide portals to body (card transform trapped the overlay).
25 Nov NZ afternoon: PR #824 red glow (hazards) / gold glow (power-ups) via CSS drop-shadow; PR #825 rollers reworked: two (roller x-axis + roller2 y-axis, optional field) on lines through the corner zones, a hit knocks you flying to the middle (KNOCK_SPEED 0.9, stun 550 ms in MoveState), pad toast+buzz+shake. Old roller ran through the middle band so it never hit anyone.
