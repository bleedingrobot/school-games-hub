---
name: second-school
description: Adding a second, very small school (25 Nov 2026): plan docs/plans/second-school/PLAN.md, audit result, stages S1-S6, open questions
metadata:
  type: project
---

James, 25 Nov 2026: wants to add a new, very small school. Plan written (PR #823): `docs/plans/second-school/PLAN.md`.

- Multi-school was built in F.2 (18 Oct): schools/school_domains, my_school() everywhere, per-school settings row and village made by triggers. Audit of all later migrations: only leak is `answer_totals`/`hub_answer_totals()` (no school_id). Douglas Park labels in SignIn/Layout/signInErrors/manifest. No owner UI, no delete-a-school function.
- Live 25 Nov: 1 school, 225 pupils, 19 teachers; Supabase org already on Pro.
- Stages: S1 gaps+tests, S2 labels, S3 owner screen + owner_delete_school (ask James before ever running a delete), S4 small-school polish (board chips, clan village cost by pupils, Showdown hint, admin getting-started), S5 opening day, S6 optional partner-school sharing.
- Non-code for James: board privacy sign-off, Google OAuth app External/In production, their Workspace admin marks app trusted, their own domain.
- Questions asked 25 Nov (cards): sign-in method (recommended own Google), separate vs shared (recommended separate now, share later). Record answers in PLAN.md and here.
- Board prompt `second-school-s1` (ready) starts S1.
- **On hold (James, 25 Nov 2026):** he doesn't know the answers yet and has emailed the other school. Build nothing for the new school until he says so.

- **27 Nov 2026 NZ (James chose on a card):** wainuioru.school.nz emails added as a second domain of Douglas Park (school 1) in school_domains, so one pupil can join a Douglas Park class. Wainuioru is NOT a separate school yet; if it becomes one, move that domain and its pupils.
- **9 Dec 2026 NZ (James chose on a card):** impacted.co.nz added as a third Douglas Park domain so a teacher (non-DPS Google-managed email) can sign in. Only way in is by whole domain; new sign-ins land as pupils, so promote their profile to role 'teacher' after their first sign-in. Anyone else @impacted.co.nz could also join as a pupil.
