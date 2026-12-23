# Moving the whole site to Cloudflare

James chose "whole site" on 20 Dec 2026 NZ and asked for it to be done very carefully.

## Why

GitHub Pages caps a site at 1 GB. On 20 Dec 2026 the built site was 806 MB, plus 30-65 MB of old files kept for 48 hours
(`scripts/keep-old-assets.mjs`), so about 871 MB live, in about 21,800 files. The biggest parts:

| What | Size |
| --- | --- |
| Bella's read-aloud clips, `public/voice/` (Hop 38, Pigeon 25, Lizard 23 MB...) | 235 MB |
| Class Live music, `src/games/classlive/music/` | 153 MB |
| Star Trader art (planets 53 MB) | 83 MB |
| Clans 43, Monsters 25, Isles 22, Lord 14, avatars 14 | |
| All the code | 23 MB |

All games are one Vite build, so a single game can't be moved on its own. Cloudflare Workers static assets (Workers Paid,
already paid for Class Live) allow 100,000 files of up to 25 MiB each with no total cap, and static file requests cost
nothing. The biggest single file is 4 MB.

## Stages

1. **Copy beside GitHub (nobody moved).** `cloudflare/site/wrangler.toml` is an assets-only Worker. The publish's
   `cloudflare-site` job unpacks the same `github-pages` artifact and deploys it to
   https://school-games-hub.giantjamez-f98.workers.dev. It has `continue-on-error` so it can't hold up GitHub Pages.
2. **Server and sign-in accept the new address.** The copy's origin is in `ALLOWED_ORIGINS`
   (`supabase/functions/_shared/http.ts`). The same job adds `https://school-games-hub.giantjamez-f98.workers.dev/**`
   to Supabase Auth's redirect list (Management API, add only). Google itself needs no change (its callback is Supabase's).
3. **Check the copy** on a phone, an iPad and a school laptop: pupil QR badge sign-in, teacher Google sign-in, a ladder
   question with Help me and Bella's voice, a 3D game (Boostball), Class Live with a second device, Star Trader. Check
   the school network doesn't block `workers.dev`.
4. **Pick the final address before anyone is sent there.** New badges print the address they were made on
   (`badgeLink` uses `location.origin`), so switching to a custom domain later would need the workers.dev copy kept as a
   redirect too. Decide workers.dev or a domain of James's own first.
5. **Switch (only with James's OK, outside school hours).** Replace the GitHub Pages site with a small page that sends
   every visit to the same path and `#` on the new address, so printed github.io badges keep working. Everyone signs in
   once more (saved sign-ins live per address). Point `keep-old-assets.mjs` `SITE` at the new address, drop
   `continue-on-error`, update docs that name github.io.
6. **Undo** at any stage before 5: delete the job. After 5: put GitHub Pages back to the full site (one publish).

## Status

- 20 Dec 2026: stages 1-2 live (PRs #1473, #1475). James checked Google sign-in and a QR badge on the workers.dev copy.
- 20 Dec 2026: James bought **gameshub.nz** (Cloudflare Registrar). The Worker serves gameshub.nz and www.gameshub.nz;
  both are in CORS and the sign-in list. Next: stage 5 switch with James's OK.
- Switch PR: the build uploads the full site as artifact `site` (to Cloudflare) and a one-page redirect
  (`cloudflare/site/github-redirect/index.html`, also as 404.html) as `github-pages`. GitHub Pages deploys only after
  gameshub.nz has the new build. `keep-old-assets.mjs` reads gameshub.nz. Supabase `site_url` becomes gameshub.nz.
  Undo: revert the switch PR (one publish puts the full site back on GitHub Pages).

## Headers (24 Dec 2026, second full review)

`public/_headers` is copied into `dist/` by the build and read by Cloudflare: the safety headers for every file (no framing by
other websites, no MIME sniffing, a short referrer, HTTPS for six months, camera for this site only, no microphone or location)
and the year-long cache for `/assets/*` (this rule used to be written by the publish step, which now only checks the file is
there). `scripts/site-headers.test.ts` checks it. No Content-Security-Policy yet: try one in Report-Only mode first, with a
place to send the reports. The publish also warns at 70,000 files and stops at 95,000 (the limit is 100,000).
