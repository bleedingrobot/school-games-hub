# Maths Assessments plan

**Status:** stage 1 (content + preview) live, PR #1080, 1 Dec 2026; James answered the main review questions the same day (below).
Stage 2 (picker + live run) live 1 Dec 2026, PR #1081. Stage 3 (marking) live 1 Dec 2026, PR #1083. Stage 4 (reports) 1 Dec 2026.

A teacher runs James's Year 5 or Year 6 progress-marker maths assessment live with the class. Pupils join with a code from the
Class Live lobby and type or pick answers; paper parts go on a printed sheet. The app marks what it can, the teacher marks the
rest, and results are reported against the NZ progress markers (MA.Y5.x / MA.Y6.x), also as their own column in Maths >
Progress markers. The full brief is James's prompt (kept outside the repo); its rules are summed up here.

## Decisions (James, 1 Dec 2026)

- The **part** ((a), (b)…) is the unit for showing, typing, marking and choosing. A part can hold several answer boxes (area
  **and** perimeter, table gaps); each box is marked on its own.
- Modes: `auto` (typed, checked), `choice` (multiple choice; every wrong option names the misconception it catches), `teacher`
  (typed, teacher marks), `paper` (on the printed sheet). Protractor and ruler parts are paper. Table gaps are typed boxes.
- Mark per part: Correct / Partly / Not yet / Not answered. Marker level: Strong / Some / Not yet, worded "evidence towards",
  never "achieved". Pupils never see results. One sitting only. Only these two assessments, as JSON.
- **The paper sheet is made from the teacher's choices** (James, 1 Dec 2026): only the parts ticked for this sitting that are
  done on paper, so switching a part to paper adds it and ticking it off removes it (`paperSheetParts` in
  `shared/assessments/index.ts`).

## Files

- `shared/assessments/y5.json`, `y6.json`: the content. `types.ts` explains every field; `index.ts` loads it and works out a
  sitting's paper sheet. Marker wording and strands come from `shared/report/ladder-markers.json`.
- `src/assessments/diagrams.tsx`: every picture as SVG in millimetres, at the booklet's printed width, so the sheet prints
  true at 100% (the ruler's centimetres and the 16(b) grid squares are real centimetres; angles are exact).
- `src/assessments/PaperSheet.tsx`: the A4 sheet (Name/Date and title on every page, booklet numbers, no part split across
  pages). `AssessmentPreview.tsx`: Maths > Assessments, the stage 1 preview.
- Tests (4): content shape and choices (`shared/assessments/assessments.test.ts`, 3), every picture drawn
  (`src/assessments/diagrams.test.tsx`, 1).

## Stage 2: choosing and running it (1 Dec 2026)

- **Picker** (Maths > Assessments): tick parts, whole questions, markers or strands; switch a part's mode where the content
  allows; "Leave out questions I'd have to mark" (teacher and paper parts) and "Leave out the paper questions". The summary
  counts parts by mode and names markers left with no evidence. Saved choices (`assessment_selections`, 50 a teacher) save
  the pick as it will run (switches applied). The paper sheet prints from that same pick.
- **Running it:** Start gives a 4-digit code (no clash with an open Class Live code of the school). Pupils type it in the
  Lobby's code box, the same box as Class Live (order: Class Showdown late code, then an assessment, then Class Live). The
  box now shows even with friend games off. A pupil held by "Training first" or the placement check gets the same code box
  under that screen (assessment codes only), because an assessment isn't a game.
- **One sitting:** open until the teacher ends it, and never more than 12 hours (no carrying on another day). Typing the
  code again carries on with the saved answers. Handing in is final.
- **Teacher screen** (`?run=<sitting>`, `TeacherRun.tsx`): the code big, every pupil who joined (real name big), how many
  parts answered, which part they're on, Finished / Working / Not seen lately, End for everyone, and the sitting's paper sheet.
- **Pupil screen** (`/assessment/:sitting`, `PupilSitting.tsx`, full window): the booklet's instructions, then one part at a
  time with its question's words and picture; typed boxes (table gaps typed in the table), multiple choice as pop-up question
  cards (options shuffled per pupil, keys 1-4), paper parts as "Do this one on your paper sheet, Question 5(a)." with Done on
  paper; Back/Next. Answers save 0.7 s after typing (and on Next/Back or leaving the tab); "Saved ✓" or "Not saved yet"
  shows at the top. No feedback, timer or rewards. Check screen lists blank parts; the last screen lists the paper questions
  to hand in.
- **Saved per pupil:** `assessment_takers` (joined, last seen, part they're on, handed in) and `assessment_answers` (one row
  per part: `{boxes: {boxId: text}, paper: true}`; a choice saves its option's text). Pupils never read results; teachers
  only see progress here (answers come in stage 3).
- Tests: `shared/assessments/sitting.test.ts` (rules, 1), `src/assessments/PupilSitting.test.tsx` (pupil screen, 1),
  `supabase/tests/database/assessments_live.test.sql`.

## Stage 3: marking (1 Dec 2026)

- **Auto-marker** (`shared/assessments/marking.ts`, fixed rules): numbers with spaces or commas, ".45", "$16.25", units
  optional unless the key needs them and converted within length, mass and volume (75 mm = 7.5 cm, 1750 g = 1.75 kg),
  degree/area/volume units in any spelling, × and x, ÷ and /, number sentences either way round, equivalent fractions only
  where the key says so (whole-number fractions only: "3.5/10" is a known slip), probabilities as fraction, decimal or %,
  angle ranges, times (am/pm needed when the key has it) and durations in any common form, words and yes/no without case,
  spaces or hyphens, lists and pairs in any order (repeats count). Every key answer marks right and every known wrong answer
  is flagged (a test checks the whole content).
- **Part marks**: James's cut-offs (`markFromBoxes`); any-order parts count a repeated answer once; make-your-own parts by
  rule. Teacher and paper parts, and any box with nothing to check against, are "Waiting for teacher marking", never wrong.
  A blank teacher part is Not answered.
- **When it marks**: the review screen marks every answer as it loads (the same rules every time) and keeps the app's marks
  and the misconceptions found (`assessment_marks.auto`, `.flags`, written only when they change), for the reports.
- **Review screen** (`?mark=<sitting>`, `MarkingScreen.tsx`, full window): by question across the class or by child; each card
  has the pupil's answer box by box (✓ ✗ ?), the key, the marking notes, misconceptions flagged, and Correct / Partly / Not yet
  / Not answered. A teacher mark overrides the app's ("Use the app's mark" takes it back); paper parts are marked here from
  the sheets. "Only ones to mark" filters to what's waiting. Reached from "Mark answers" on Maths > Assessments (the class's
  sittings from the last 120 days) and from the teacher screen while it runs.
- DB: migration `20261201090001_assessments_marking.sql` (`assessment_marks`; `assessment_class_marking`,
  `assessment_review`, `assessment_record_auto`, `assessment_set_mark`), test `assessments_marking.test.sql`.
- Tests: `shared/assessments/marking.test.ts` (2), `src/assessments/MarkingScreen.test.tsx` (1).

## Stage 4: reports (1 Dec 2026)

- **Rules** (`shared/assessments/report.ts`, fixed): a part's mark is the teacher's, otherwise the app's (worked out from
  the answers). Marker level from its parts in the sitting: Strong 80%+ Correct, Some half or more Correct or Partly, else
  Not yet; "Waiting for teacher marking" while any part waits; "Not assessed this time" when none was used. Misconceptions
  count only where the final mark isn't Correct, grouped by marker and wording.
- **Report screen** (Maths > Progress markers `?assessment=<sitting>`, `ReportScreen.tsx`, full window, prints on A4):
  Class (children down, markers across; then each part with Correct / Partly / Not yet / Not answered / to mark and a
  score, weakest first), Misconceptions ("2 children …: names"), Each child (real name big, every marker with its parts,
  answers and marks, level as evidence towards; every child prints one a page).
- **Opening it:** "Maths assessment reports" on Progress markers (every sitting at the school in the last year, the
  teacher's own classes first) and "Report" beside each sitting under "Mark answers" on Maths > Assessments.
- **Pupil column:** the Progress markers pupil report has an Assessment column on each marker: the newest assessment that
  used it, its level and the part marks, apart from the game evidence. Loaded only when a pupil is picked.
- **Viewing rules:** any teacher at the school (`assessment_report`, `assessment_school_sittings`,
  `teacher_assessment_results`); a view of a pupil the teacher doesn't teach is logged ('report'); pupils never see it.
  Migration `20261201090002_assessments_reports.sql`, test `assessments_reports.test.sql`.
- Tests: `shared/assessments/report.test.ts` (1), `src/assessments/ReportScreen.test.tsx` (1); the Progress markers test
  checks the column.

## Cut-offs (agreed by James, 1 Dec 2026)

- **Part mark from its boxes:** every box right = Correct; some right = Partly; none right = Not yet; all blank = Not answered.
  Parts with 5 or more boxes (Y5 Q7, Q18a; Y6 Q9, Q21a): Correct with at most one box wrong, Partly with half or more right.
  The teacher can change any mark.
- **Marker level** from the marker's parts used in the sitting: **Strong** when at least 80% of them are Correct; **Some** when
  half or more are Correct or Partly; otherwise **Not yet**. While any of its parts wait for the teacher, the marker shows
  "waiting for teacher marking". A marker whose parts were all left out shows "not assessed this time".

## Judgement calls

James, 1 Dec 2026: keep Q28a as multiple choice, Q5a as picking a shaded shape, the cut-offs as proposed, and let the
app check the "make your own" parts by rule. The rest of this list stands unless he changes it.

Year 5
- Q1b (ordering): multiple choice. Wrong options: compares first digits like words; ignores the thousands digit.
- Q5a (shade 2/3): multiple choice of four shaded shapes (8 ✓; 2 = numerator only; 3 = denominator only; 4 = one third only).
  The teacher can switch it to paper.
- Q5b (circle 3/4): typed number, worded "How many counters are 3/4 of them?". Switchable to paper (booklet wording).
- Q11a: the "rule" box is auto-marked (add 1.5 / up by 1.5…), teacher can override.
- Q12c (make your own pattern): auto, by rule (each number 3 more), teacher can override (James, 1 Dec 2026).
- Q17a (angle types): a multiple-choice picker per angle.
- Q19a/b, Q20a/b: multiple choice. 20b shows "a and b" as the right option; typing also accepts "b and c".
- Q21a (nets): multiple choice per shape, 3 options. The distractors are the weakest in the set: please check.
- Q23a: only the "Number of plants" column is typed; the tally column is working.
- Q26b, Q27a–e: multiple choice of probability words. "Even chance" is used as the 50-50 misconception (every event
  happens or it doesn't).
- Q28a (probability line): multiple choice per event with three places on the line each; switchable to paper. Choice can't
  check that D and E sit "close to the ends". A tap-on-the-line answer could come in stage 2 if you'd prefer it.
- Parts that ask "Do you agree? Explain" or "Which… explain" are teacher-marked; their yes/no box is checked automatically
  to help.

Year 6
- Q1b (ordering decimals): multiple choice with 4 options from the key's "longer is bigger" misconception.
- Q4b (empty number line): paper, because the jumps are the point.
- Q10b: the order is a multiple-choice box inside a teacher-marked part (the explanation).
- Q12a (plot), Q15a (protractor), Q18a (draw a graph): paper.
- Q14c: auto, by rule (length + width = 13, not 8 × 5, area = length × width), teacher can override (James, 1 Dec 2026).
- Q19a (sample space): typed list, auto-marked; some outcomes = Partly.
- Q20d: teacher, with a "more likely" choice box.
- Q21a: the key accepts the fraction row alone for this marker, so the decimal row could count towards MA.Y6.2 instead.

## Stages

1. **Content** (this PR): both assessments as JSON, SVG pictures, the preview page with the paper sheet.
2. **Selection + live run:** teacher picker (parts, questions, markers, strands; "Leave out questions I'd have to mark";
   saved selections), join code through the Class Live lobby (code only), pupil screens one part at a time with pop-up
   question cards for choices, paper cards, saving and resume, the check and hand-in screens.
3. **Marking:** the lenient auto-marker, the teacher review screen (by question or by child), paper marks and overrides.
4. **Reports:** per child and per class, misconception groups, and the column in Maths > Progress markers.
