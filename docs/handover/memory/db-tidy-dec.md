---
name: db-tidy-dec
description: 9 Dec 2026 DB tidy-up: FK indexes + faster RLS (PR #1264); unused indexes kept by James
---

9 Dec 2026 NZ (PR #1264, migration 20261209162027_db_tidy_fk_indexes_rls): added 51 missing foreign-key indexes, `(select auth.uid())` in Class Live/Showdown player read rules, merged the two classlive_rooms read rules into one.

Advisor's 81 "unused indexes": 61 are the only index on a foreign key, 20 serve clean-up jobs, join codes, seasonal quests. Whole lot ~3.5 MB of 121 MB. Stats only from the 7 Dec 2026 DB restart. James chose "Keep them all for now" (card, 9 Dec). Recheck pg_stat_user_indexes idx_scan after a few school weeks (Term 1 2027); only then offer the 20 non-FK ones. Never drop FK-covering ones.

Left alone: no primary key on warp_tries and answer_totals; Auth server uses fixed 10 connections.
