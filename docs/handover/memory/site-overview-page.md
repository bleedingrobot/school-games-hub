---
name: site-overview-page
description: "Games Hub overview" artifact explaining the whole site; where its source file is
---
9 Dec 2026 NZ: one-page explainer of the whole Games Hub (pupils, ladder + Help me, Class Live/Showdown, teacher tabs, admin, data available, one line per game).
- Page: https://claude.ai/artifact/Hji4m9k8n4k5DoZ2ehqqLN (slug 8788c396-49ab-4915-81ae-b142dee52183)
- Source: /mnt/project-files/games-hub-overview/index.html (game list is the G array in its script). Republish with publish_files.
- James asked (9 Dec) for screenshots everywhere, a bigger "how the ladder works" section (6 steps) and a data screenshot gallery; images in img/ (game cards = src/assets/home/*-small.webp; shots reused from project-file folders; fresh ladder shots via `npm run ladder:shots`).
- Built from src/games/*/index.tsx taglines, src/games/classlive/gameList.ts, src/teacher/AdminNav.tsx ADMIN_GROUPS, TeacherShell tabs.
