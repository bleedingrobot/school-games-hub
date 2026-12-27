# Reading and writing on the progress marker report

James, 27 Dec 2026 NZ, by card: "Add literacy to them" (the progress marker reports), planned and shown to him first. Then "Build it with
spelling tests" (card, same day), from the mock-up page (address in project memory, `/literacy-markers.md`). Built.

## What the page does

One report, the one maths has (`src/markers/`, Maths > Progress markers), with buttons Maths, Reading, Writing and All. It opens from both sides of
the teacher's subject switch and prints what is showing. Maths evidence, its words and the assessment column stay as they are.

Shortened 28 Dec 2026 NZ (James, by card): the assessment column shows only when a marker on the page has a result, and on paper the steps
sit two across (one with the column). A full Year 5 maths report went from 6 printed pages to 3, and writing from 3 to 2.

## Rules

- "Practice towards" a marker, never that it is met (James's rule for reading, ../ladder-reading/PLAN.md).
- Marker wording is exact. Reading: `shared/report/reading-markers.json`. Writing: the National Curriculum Statement 2026, English, pages 92 to 97,
  copied by script into `shared/report/writing-markers.json` (69 markers). The curriculum gives the writing markers no codes: `W.Y4.2` is our own name
  for one, and a teacher never sees it. The script's reading column matched all 52 of James's reading markers.
- Oral language has no progress markers, so Talking and listening isn't on the report.
- Levels: Secure (70% of the skill's question types in box 2 or higher), Going well (10 answers, 80% right), Started, Not tried yet. The same numbers as
  `EVIDENCE` in `markerEvidence.ts`.
- Links: a writing link is partial at most, because a tap isn't writing. A reading link is strong only where the marker asks for just what the
  questions do (not reading aloud, explaining or summarising in their own words); otherwise partial, or weak (related only, never counted).
- A marker no skill counts towards still shows, with "Look at their writing" or "Listen to them", never as a gap in the student.
- Never force a match: 27 of the 137 spelling and writing skills have no marker, and 30 more are related only.

## Coverage

Markers at least one skill counts towards: reading 44 of 52, writing 35 of 69. By year, reading then writing: first 6 months 6/7, 1/7; Y1 5/6, 2/6;
Y2 4/5, 3/6; Y3 4/6, 3/7; Y4 5/6, 7/8; Y5 6/6, 6/10; Y6 6/6, 6/9; Y7 4/5, 4/10; Y8 4/5, 3/6. (The mock-up said 47 for reading: three links turned out
to be related only when each question set was read.)

## Where it is

- `shared/report/literacyMarkers.ts`: the literacy side's rules and words. `reportOf` and `levelOf` in `markerEvidence.ts` are shared with maths.
- `shared/report/reading-markers.json` and `writing-markers.json`: one row a skill. **A new literacy skill needs a row**, with a `why` for each link, or
  a `note` when none counts (`literacyMarkers.test.ts` checks).
- `teacher_marker_report()` sends maths, literacy and spelling together, so a look at a pupil is logged once.
- Spelling tests: finished tests only, no first tries or second goes, with a teacher's changed marks. One line under the year's spelling marker, beside
  the levels and never in them, because the school's lists aren't matched to markers.
- `src/markers/`: opens on Maths or Reading by the teacher's subject switch. A pupil has no literacy to show until their class is opened.
