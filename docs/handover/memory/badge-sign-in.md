---
name: badge-sign-in
description: QR sign-in badges for Years 1-4 (PR #199, 4 Nov 2026): how it works, the 11 Nov review (PR #406) and fix cards B1-B6
metadata:
  type: project
---

James, 4 Nov 2026: young pupils can't type school emails/passwords, so he picked **QR badges** (over Google Chromebook badges and picture-login).

- Merged PR #199 on 4 Nov 2026. Teacher: Students tab → "📷 Sign-in badges" (`/#/teacher/<class>/badges`) prints 8 cards per A4; "Lost card" renews a code. Pupil: "Scan my badge" on the sign-in page, or the iPad Camera app → `/#/badge/<code>`.
- Server function `badge` → `badge_sign_in` (service role only) → `auth.admin.generateLink(magiclink)` → page does `verifyOtp(token_hash)`. Students only, active school only.
- 4 Nov fixes: back camera on phones (PR #206); full fresh reload after sign-in (PR #215), James confirmed 5 Nov.
- Depends on Supabase's Email provider being on (sign-ups off); if off, the function logs `badge: sign-in key failed`.

**Review 11 Nov 2026 (PR #406, merged):** docs/plans/badge-review/REVIEW.md; plan page with copy-ready prompts and shared status (db collection `status`, docs B1..B6): https://claude.ai/artifact/APfdcqwa3Cw3pm7TjZyRB9. B2 prompt (board doc badge-b2) marked used.
- **12 Nov 2026: James marked badge work finished for now. B2-B6 parked; don't start them unless he asks.**
- Key findings: Lost card doesn't end existing sign-ins (sessions never expire); scanner gets ~640px and shrinks to 640, 41x41 code at 40 mm, so cards must be held very close; all messages reading-only, no Bella; no single-card print; new pupils need one Google sign-in first.
- B1 LIVE 11 Nov (PR #409): Lost card deletes the pupil's auth.sessions (signed out within the hour), rate limit 300/min + 20 wrong/min per address, more tests. Also fixed progress.test.tsx going stale with the date.
- Cards: B2 better reading (M), B3 child-friendly scanner + Bella (M), B4 avatar on card, print one, last used (S), B5 "Not you? Scan your badge" button on home (James chose 11 Nov: keep sign-ins as now), B6 teacher adds pupil by email (L; James chose both ways 11 Nov: Google first sign-in still works too).
- Not tested live: the cloud container can't reach the live site or Supabase functions (proxy 403), and no test pupil exists. A 10-minute iPad checklist for James is in REVIEW.md section 7.

**B6 built 26 Nov 2026 NZ (PR #869, James asked 25 Nov):** Add new pupils page `/#/teacher/<class>/add-pupils` (paste emails or shared Google Doc/Sheet link), function `pupils` + `pupils_may_create` makes accounts (createUser email_confirm, Google links later), `teacher_add_pupils_by_email`, `teacher_find_pupils` search; Print this card + Show big. Doc docs/plans/badge-review/ADD-PUPILS.md. B2-B5 still parked.

**How to apply:** start any badge follow-up from REVIEW.md and its plan page.
