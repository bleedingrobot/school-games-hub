---
name: classlive-picker
description: Class Live page opens on a game grid (pick a game, then its options) + Class Live card on teacher Today page, LIVE 25 Nov 2026 NZ (PR #841)
metadata:
  type: project
  modified: 2026-11-25T08:26:13.696Z
---

James, 25 Nov 2026 NZ: Class Live card near the top of the teacher dashboard (Today, under "Needs you": src/teacher/ClassLiveCard.tsx) and the Class Live page's first screen is choosing a game, then that game's options. LIVE via PR #841.

- One list: src/games/classlive/gameList.ts LIVE_GAMES (groups think/run/battle). Setup in Projector.tsx renders the chosen card under `pick === '<id>'`; "← All games" goes back; `?pick=<id>` deep-links (Today tiles use it).
- New Class Live games: add a LIVE_GAMES row + wrap the card (docs/CLASSLIVE-PLAN.md "Adding an activity (teacher's picker)"). Lava #837 / Thrones #838 were told via coordinator.

- PR #854 (25 Nov NZ, James 'Main dash please'): same card on the main home page (Dashboard.tsx) for teachers only, class = rememberedClass() ?? 'mine' (shell redirects, keeps ?pick). Pupils get no card (they already get the Join now? pop-up).
- PR #855 (25 Nov NZ, James 'And on teacher dash with games?'): card shows school admins a '⏰ Set-time games' strip (next 3 starts from classlive_times_list, NZ time) + 'Change times' link to /teacher/admin/classlive. Non-admins see no strip (list is admin-only). Teacher preview ?admin=1. See [[classlive-auto]].

- PR #874 (26 Nov NZ, James 'put each of the battles on this page'): one picker tile per Class Showdown arena (ids showdown-<arena>, ARENAS in gameList.ts, row.arena set); tile opens ShowdownCard for that arena (who plays, how long). Today card shows the 6 tiles too; ?pick=showdown opens Boss Bounty.
- PR #1410 (18 Dec NZ, James 'choose which class i want to start the game for'): "Which class?" chips (ClassChips in Projector.tsx) on the grid + under Who can join? (My class) + arenas; TeacherClassLive navigates to /teacher/<id>/classlive?pick=… ; hidden with one class.

See [[classlive]], [[classlive-changes]].
