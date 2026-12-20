---
name: publish-step-visibility
description: James reads a silent "Publishing" checklist line as stalling; show start time and expected finish of the GitHub publish run
metadata:
  type: feedback
  modified: 2026-10-29T00:13:53.848Z
---

James, 29 Oct 2026: "why are you stalling every time on this step? Publishing: database, game server and site". The step is the "Test and publish" GitHub Actions run after a merge (about 5 minutes: tests, migrations, functions, site; see [[live-deploy-pipeline]]).

**Why:** a checklist line with no time looks stuck to him.

**How to apply:** when a publish starts, put its start time (NZ time) and "about 5 minutes" on the checklist line, schedule a check for when it should finish, and post once it's done.
