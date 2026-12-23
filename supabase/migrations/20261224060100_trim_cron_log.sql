-- live-ok: destructive
-- The database's own log of when timed jobs ran (cron.job_run_details) was never trimmed and had become the biggest table
-- (163,000 rows since October). Every night, forget rows older than 7 days (James's yes on a card, 24 Dec 2026). It holds no
-- pupil data and nothing on the site reads it.
select cron.schedule('trim-cron-log', '17 15 * * *', $$delete from cron.job_run_details where end_time < now() - interval '7 days'$$);
