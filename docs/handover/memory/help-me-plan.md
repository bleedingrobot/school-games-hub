---
name: help-me-plan
description: Help me on every ladder question ALL LIVE 26 Nov 2026 NZ (PRs #915 rule, #916 cards, #917 pictures + teacher panel); picks page XvzFv8cT5ahDxji9gR6LU4
metadata:
  type: project
  modified: 2026-11-26T06:54:34.755Z
---

26 Nov 2026 NZ: James asked for a review of the whole maths ladder and a plan for help on every question: mental tricks, near facts they know, worked steps with the question's numbers, never the answer. **James's rule: if they open Help me, nothing gets ticked off.** Plan only.

- Plan: docs/plans/help-me/PLAN.md (PR #911, docs only). Help text for all 136 skills is the SKILLS array in docs/plans/help-me/picker.html (source for the build; copy it).
- Picks page (James asked for it browsable by year with comments): https://claude.ai/artifact/XvzFv8cT5ahDxji9gR6LU4. Read with ArtifactData list, collection `picks`: doc id = ladder skill id or `rule-*` (10 rules: no-tick, no-wrong, comes-back, every-q, known-fact, old-boxes, hint, points, teacher, junior), fields `choice`, `comment`.
- Build outline H1-H9: helped flag on FactAnswer, dropped in recordAnswers.ts; help engine shared/maths/help/ per key family; junior games one PR each.
- Pictures (James asked, 26 Nov): each card also shows the question's picture now + a picture idea (PICS in picker.html, 12 have one, 47 ideas), picked separately as doc id `pic-<skill id>` (PR #913).
- Picks (26 Nov 2026 8 pm NZ): James said "yes to all": every rule, all 136 skills and all 47 picture ideas are Yes, no comments. Build card posted; waiting on go.
- James tapped "Build all stages now" (26 Nov). H1 LIVE 26 Nov 2026 (PR #915): Help me opened -> next saved answer not recorded (maths_help_pending/maths_help_uses, record_fact_answers skips it). H2-H7 help cards LIVE 26 Nov 2026 (PR #916, shared/maths/help/, every inAuto key). H8 pictures (shared/maths/pictures/, src/maths/QuestionPicture.tsx) + H9 teacher Help me panel (teacher_help_uses) in progress.
- H8 pictures + H9 teacher Help me panel (Progress tab, teacher_help_uses) LIVE 26 Nov 2026 (PR #917). FINISHED.
- Adding a new ladder question type: add a helper in shared/maths/help/<topic>.ts and (if useful) a rule in shared/maths/pictures/rules.ts; help.test.ts fails on a type with no card. New ladder skills (Year 4, [[ladder-y4]]) should come with help.
- James, 26 Nov 2026 8:47 pm NZ: "Dont do the half points" (rule-points dropped; helped answers keep each game's normal points).
- James, 26 Nov 2026 8:48 pm NZ: don't touch the Foundational (junior) games for Help me. Nothing was changed in them; they keep their own help.

Question feedback (James, 26 Nov 2026): teachers get a "💬 Feedback" tab on the LEFT of every question pop-up (mirror of the scribble pad; src/maths/FeedbackPanel.tsx, sink in src/maths/questionFeedback.ts set for teachers in src/data/questionFeedback.ts). Notes save question + picture + Help me card (table maths_question_feedback). Tweak list: Admin > Question feedback (/teacher/admin/feedback), Fixed / Not needed. PR #920. Wider pop-up + 20|3 area box LIVE (PR #919).

Help order rule (James, 26 Nov 2026, LIVE PR #921): helpCardsFor() shows cards in this order: 1) the picture-matching card (shared/maths/help/picture.ts), 2) other strategies (known fact, doubling/halving), 3) skip counting ALWAYS last. Fraction-of help must end on the top number ("answer is N groups"). Keep this order for any new question type.

Teachers exempt (James, 27 Nov 2026 NZ, LIVE PR #925): maths_help_opened does nothing for teacher accounts, so teachers' answers still tick off the ladder after Help me. Pupils keep the "help = doesn't count" rule.

Help me tracking (James, 5 Dec 2026 NZ, PR #1209): teacher Help me panel shows Today/Last 7 days per pupil (Help me taps, Show me taps, right after help, next question right), skills the class needed help on, and a ⚠️ flag for Show me on most questions (>=5 and over half). Data: maths_help_clicks, maths_help_uses.showed/next_correct (triggers), teacher_help_report(). Taps counted from that deploy.

**Rule change (James, 4 Dec 2026 NZ, tapped "Show me gives the answer"):** Help me may now give the answer. Every card carries `show` (ends exactly "The answer is X.", answerLine in shared/maths/help/showMe.ts), revealed by "Still stuck? Show me" in QuestionModal; steps still end on "?". help.test.ts checks every ladder key has a correct show. New question types must add a `show`. See [[help-me-review]].
