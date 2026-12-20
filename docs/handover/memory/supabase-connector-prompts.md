---
name: supabase-connector-prompts
description: Supabase MCP asks the user to confirm any SQL containing delete/drop; that prompt never reaches James in the project app, so such SQL must be pasted by him
metadata:
  type: project
---

28 Oct 2026: three times `execute_sql` timed out with "The server asked the user a question, and no answer came". Each time the SQL contained `drop` or `delete` (once only inside a function body). Plain selects and create-function SQL without those words ran fine. James set the Supabase connector's execute_sql / apply_migration to "Always allow" at claude.ai/customize/connectors; it still timed out, so the confirmation is the Supabase server's own destructive-SQL check, and its prompt doesn't show in the project app.

**How to apply:** don't retry in a loop. For SQL with delete/drop: copy it to /mnt/project-files/ and ask James (card) to paste it at https://supabase.com/dashboard/project/zqzhetlzvtptnkmeiumi/sql/new, then verify with a select. Destructive changes still need his card OK first ([[going-live-approval]]). The auto-mode classifier also blocks live DB writes unless James himself approved (a coordinator note isn't enough).
