# Legacy players: Year 6 leavers keep their account

James, 4 Dec 2026 NZ. Year 6 pupils go to a new school next year and their Douglas Park Google sign-in is switched off. They keep
their account (points, trophies, games, ladder) by linking a new Google email to it. Only school admins approve.

Migration `20261204052156_legacy_players.sql`, server function `legacy`, tests `supabase/tests/database/legacy_players.test.sql`,
`supabase/functions/legacy/handler.test.ts`.

## How it works

1. **Ask (sign-in screen).** "Leaving the school? Keep my account" (`src/pages/KeepAccount.tsx`): old school email + new Google
   email → `legacy` function (`action: 'ask'`) → `legacy_request()` (server key only; signed-out visitors call no database function).
   Checks: old email is a pupil at a school on the site, in Year 6 (or Year 7, i.e. just left); new email isn't a school email
   or already used; one live request per pupil and per new email; 60 requests an hour site-wide, 5 per pupil, 6 a minute per
   internet address. Sending the same two emails again shows the status (waiting, approved, declined).
2. **Approve (Admin → Leaving pupils, `src/teacher/AdminLeavers.tsx`).** School admins only (`admin_legacy_requests()`,
   `admin_legacy_decide()`). Shows pupil, class, year, both emails. Approve moves the pupil into "Legacy class of <year they
   left>" (`classes.legacy = true`, Class Warp off, no teacher) with `put_in_class`, so their old teacher sees "moved out".
   Decline; or Remove link on an approved one. Every row stays, with `decided_by` and `decided_at` (the log). Admin Overview
   shows "N leaving pupils want to keep their account".
3. **Sign in with the new email.** The sign-up hook lets an approved new email make an account (a pending one gets "still
   waiting for the school"). `create_profile_for_new_user` gives it **no profile**, and `is_school_user()` is false for its token,
   so it reads nothing. `AuthContext` sees "no profile" (`NoProfileError`, not retried), calls `legacy` (`action: 'claim'`) with
   that token; `legacy_account_for()` checks the link and the function hands back a one-time key for the OLD account (same as a
   QR badge), and the page signs in to it. So every token that can read data still carries a school email: the three security
   locks are unchanged.

## Why not change the account's email?

Changing the old account's email to the new one would make the new email's token reach every `is_school_user()` check (75
migrations) and relies on Supabase's automatic identity linking. The swap keeps the locks as they are and reuses the badge path.

## Notes

- End of year: `admin_delete_leavers()` refuses approved legacy players. Don't archive the "Legacy class of …" class.
- The new email must be a Google account (Gmail or a school Google Workspace), because sign-in is Google only.
- Not built: pupils asking while still signed in; emails to the pupil when approved (no mail sender set up).
