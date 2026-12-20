---
name: discount-day
description: Archery "Discount day" teacher switch (every arrow half price until NZ midnight), LIVE 13 Nov 2026 (PR #481)
metadata:
  type: project
  modified: 2026-11-13T01:34:12.965Z
---

LIVE 13 Nov 2026 NZ (PR #481, migration 20261113000500_discount_day.sql). James asked for a teacher switch making every Archery arrow half price.

- Teacher's Today page: "Discount day" panel, one switch per game in `DISCOUNT_GAMES` (`shared/discountDay.ts`); only Archery for now.
- Stored as `app_settings.discount_days` jsonb { game id: NZ date }, set by `teacher_set_discount_today(game, enabled, target_class)`; off at NZ midnight (same pattern as [[unlimited-turns]]).
- Rule: arrows only (helpers, shields, bows unchanged), price rounded down; selling gives back half of that day's price so buy/sell can't farm coins. Server sets prices (`onDiscount` in shared/archery/shop.ts). Armory shows a yellow banner and struck-through old price.
- Known small gap: an arrow bought on Discount day sells next day for its full-day sell price (break-even), which still adds to Armory "spent". Accepted as minor.
- Board prompt: `discount-day-more-games`. Related: [[teacher-controls]], [[archery-maths-on-path]].
