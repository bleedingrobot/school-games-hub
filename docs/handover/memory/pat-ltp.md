---
name: pat-ltp
description: PAT questions marked on the 2027 Maths LTP "by week" tabs (5 Dec 2026 NZ): layout, colours, status
---
James 5 Dec 2026 NZ: on the "2027 Maths LTP" Google Sheet (id 1F4qmlZtr9ABGhNqw4g70-Tci2t2cgH7KLEluNEUvMm4), add PAT questions that match each week's teaching, with 2026 results vs national norm, coloured red (below), green (just above), light green (well above).
- Layout: Y4-6 by week cols I-K (PAT Year 4/5/6), Y1-3 by week col I (Year 3 Foundation). Rows 5-39 = T1W1..T4W5. Cell = "Q# my-own topic: ours v national (diff)", fill = weakest question. Never copy PAT wording.
- Year 3 Foundation test has NO national norm column.
- Mapping script was in /tmp (lost); mapping is readable from the sheet itself.
- James chose: light green = 10+ points above norm; Year 3 bands on our % (red <50, green 50-74, light green 75+).
- Each question line links (textFormatRuns) to its row in the PAT sheet (gid 0=Y6, 1=Y5, 2=Y4, 3=Y3; Y6 tab is NOT in item order).
- "Games Hub focus" tab (gid 79882807; rows 5-214 = Y1..Y6 x 35 weeks, row = 5 + 35*(year-1) + 10*(term-1) + week-1; cols F step, G id, H game, I also fits, J why; gaps list from row 216): updated 5 Dec 2026 NZ with the 17 Year 2 + 21 PAT skills + odd-even-1000; 167/198 weeks now have a step; changed rows shaded yellow. Rule used: that year's step, or one year up only if its questions are that year's practice (curriculum tag year counts). Y7-8 skills not used (plan is Y1-6).
- DONE 5 Dec 2026 NZ: all 143 questions on both tabs. Gotcha: H column cells are merged per topic block, so copying H's format (PASTE_FORMAT) copies the merges too and hides values; unmerge new columns before writing.
