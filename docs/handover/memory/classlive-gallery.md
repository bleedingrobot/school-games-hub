---
name: classlive-gallery
description: Class Live New Games screenshot gallery artifact for the new games; how to re-shoot and update it when paintings land
metadata:
  type: reference
  modified: 2026-11-25T09:18:14.532Z
---

Gallery (25 Nov 2026): https://claude.ai/artifact/AuQr3Cp5btTmsQEYQbY7jc. Games: lava, thrones, clash, ghost, shark (+ Star Web solo to add when its art lands). Each has shots/<id>-<k>.webp beside index.html (k = lobby, big, pad, big2). A `GAMES` array in the page sets status 'stand' or 'painted' (+ pr) and a `progress` line. Painted + all 4 maps shot: Ghost Tag (#842), Colour Clash (#845), Musical Thrones (#847), Shark Bay (#849); Star Web solo added (#848, shot via vite.starweb-preview.config.ts, sw.cjs, laptop + phone groups). Floor is Lava (#851). ALL painted by 25 Nov 10:40 UTC. Added 25 Nov 14:30 UTC (newest at top, `groups` layout): Toon Flap Relay (#864, shots from relay thread in /mnt/project-files/relay-shots/), Saboteur Crew (#863-#866, crewshots.cjs adds meeting shots), Toon Flap Christmas Coast (#862, tf.cjs uses the toonflap preview Skip to December).

James, 25 Nov 2026: update the gallery on your own as each game's art finishes, without waiting to be asked.

Source copy: /mnt/project-files/classlive-gallery/ (index.html, shots/, shots.cjs). To re-shoot: `npm ci`, `npx vite --config vite.classlive-preview.config.ts --port 5174`, then `node shots.cjs <outdir> lava,ghost` (pretend class via preview/classlive, ?pick=<id> → Open the room → Start → Let's play! → Be a pupil). Set env MAP="<map name>" with shotsmap.cjs to choose a map chip. Restart vite (with --force) after pulling new art: a running dev server can miss newly added paint files. Convert PNG to webp, publish with `url` + `files`, flip status to 'painted'.

Art threads were asked to message the gallery thread when paintings go live.
