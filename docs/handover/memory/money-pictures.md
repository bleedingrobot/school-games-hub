---
name: money-pictures
description: Money questions show real NZ coin/note pictures (RBNZ designs, rules followed), PR #1195, 4 Dec 2026 NZ
metadata:
  type: project
---

4 Dec 2026 NZ: James asked for "actual pictures of the currency" in money questions. LIVE via PR #1195.

- Picture kind `money` in shared/maths/pictures (rule `money` in rules.ts), drawn by `Money` in src/maths/QuestionPicture.tsx. Covers coins-notes (Y2), money-y4, money-y5, money (Y7) change; rounding types have none.
- James rejected stylised ComfyUI paintings: he wants REAL currency images. Files in src/maths/money/real/ (sources in SOURCES.md: Wikipedia copies of RBNZ designs, because rbnz.govt.nz blocks downloads behind a Cloudflare check; the container can't reach Wikipedia either, so the Mac Remote Control session fetched them).
- RBNZ rules (rbnz.govt.nz "How you may use images of currency"): whole, one side, unaltered (draw nothing over them), ≤72 dpi, shown <75% or >125% of real size, name RBNZ as source. Coins are sized mm×2 viewBox units so a $2 shows ~65%; "Images: Reserve Bank of New Zealand" caption under each picture.
- Known gaps: the $20 is the Queen's note (swap when the King Charles $20 is common); the 10c picture is the old silver-look one.
