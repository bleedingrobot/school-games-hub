# Reading and writing on the progress marker report

James, 27 Dec 2026 NZ, by card: "Add literacy to them" (the progress marker reports), planned and shown to him first. **Build nothing until he
says yes to the mock-up page** (address in project memory, `/literacy-markers.md`).

## What the page does

One report, the one maths has (`src/markers/`, Maths > Progress markers), with buttons Maths, Reading, Writing and All. It opens from both sides of
the teacher's subject switch and prints what is showing. Maths evidence, its words and the assessment column stay as they are.

## Rules

- "Practice towards" a marker, never that it is met (James's rule for reading, ../ladder-reading/PLAN.md).
- Marker wording is exact. Reading: `shared/report/reading-markers.json`. Writing: the National Curriculum Statement 2026, English, pages 92 to 97,
  copied by script into `writing-markers-draft.json` here (69 markers). The curriculum gives the writing markers no codes: `W.Y4.2` is our own name
  for one, and a teacher never sees it. The script's reading column matched all 52 of James's reading markers.
- Oral language has no progress markers, so Talking and listening isn't on the report.
- Levels: Secure (70% of the skill's question types in box 2 or higher), Going well (10 answers, 80% right), Started, Not tried yet. The same numbers as
  `EVIDENCE` in `markerEvidence.ts`.
- Links: a writing link is partial at most, because a tap isn't writing. Reading: the curriculum's own confidence, low = related only, medium =
  partial, and high = strong only where the marker asks for just what the question does (not reading aloud, explaining or summarising in their own words).
- A marker no skill counts towards still shows, with "Look at their writing" or "Listen to them", never as a gap in the student.
- Never force a match: 27 of the 137 spelling and writing skills have no marker, and 30 more are related only.

## Coverage (first go; check each writing link again and give it a `why`)

Reading 47 of 52, writing 35 of 69. By year, reading then writing: first 6 months 6/7, 1/7; Y1 6/6, 2/6; Y2 4/5, 3/6; Y3 5/6, 3/7; Y4 6/6, 7/8;
Y5 6/6, 6/10; Y6 6/6, 6/9; Y7 4/5, 4/10; Y8 4/5, 3/6.

## Building it

1. **Rules.** `shared/report/literacyMarkers.ts` and `writing-markers.json` (from the draft); share the level and marker code in `markerEvidence.ts`
   rather than copy it. A test: every skill has a row, wording matches, no writing link is strong. A new literacy skill then needs a row.
2. **Data.** A teacher call for one student's literacy facts, under the same rules as `teacher_marker_report` (any student at the school, a view of one
   they don't teach is logged once, not once per subject). `teacher_class_literacy` is for a class they teach, so it isn't enough.
3. **Screen.** The buttons, the literacy words, both nav bars (`BOTH_SUBJECTS` in `TeacherShell.tsx`), print.
4. **Spelling tests** (if James picks it). One line under the year's spelling marker: words right of words tested, tests, last day, with a teacher's
   changed marks. Beside the level, never in it, because the school's lists aren't matched to markers.

Empty for students until James opens literacy to a class (`literacy_classes`).
