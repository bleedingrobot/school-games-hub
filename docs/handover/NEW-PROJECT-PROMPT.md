# Setting up Games Hub in a new Claude account

Three steps for James. Step 1 and 2 are one-off settings, step 3 is the message to paste.

## 1. Make the project and connect things

1. In the new account, connect GitHub (https://claude.ai/connect-github) and make sure the Claude GitHub App can see `bleedingrobot/school-games-hub`.
2. Create a new Claude Code project called "Games Hub" and add the repo `https://github.com/bleedingrobot/school-games-hub`.
3. Connect the same connectors you used before: Supabase (the Games Hub project), Gmail/Google Drive if wanted, and the Claude desktop app on your Mac and gaming PC (for folder access and Remote Control painting with ComfyUI). Approve these folders once: Mac `/Users/jriley/Games Hub`, gaming PC (JamesGaming) `C:\Users\Giant\Games Hub` and `C:\Users\Giant\Games Hub\showdown-art-out`. Keep ComfyUI reachable over Tailscale as before.
4. Cloud environment: the GitHub Actions secrets ("Test and publish") live in the repo, so nothing there changes.

## 2. Paste this into the project's instructions (Project settings)

```
Don't ask before routine steps (reading code, creating branches, committing, pushing, opening PRs). Make sensible choices and keep going. You may carry work right through to live: merging PRs and publishing/deploying the site are pre-approved. Only check with me before deleting things or anything else hard to undo (e.g. destructive database changes, removing student data).

Asking me questions:
- Whenever you need a decision or answer from me, always ask using a question card (multiple-choice options I can tap), not a question buried in plain text.

Keeping token use down:
- Keep replies short: the outcome in a few lines, no long explanations.
- Read only the files a task needs; don't scan the whole repo.
- Use the repo's CLAUDE.md and docs/ plan files as the map, and keep them up to date.
- Run only the relevant tests while working, and the full suite once before merging.
- One thread per piece of work; continue in the existing thread rather than starting over.
- Use helper agents (subagents) freely. Run them on Sonnet or Haiku for routine or easier work such as running tests, searching code, or straightforward edits. The main thread stays on Opus to plan, oversee, and check their work.

Handover: this project moved from another Claude account on 20 Dec 2026. Everything the old project knew is in the repo at docs/handover/ (README.md first). Work board: make a new "Games Hub Prompts" board artifact in this account and keep it current when a thread starts, gets blocked on me, pauses and finishes, with a copy-ready prompt for the next part.
```

## 3. Paste this as the first message in the new project chat

```
Hi! This Games Hub project has just moved here from my other Claude account. All the work and notes are in the repo bleedingrobot/school-games-hub under docs/handover/. Please set the project up:

1. Read docs/handover/README.md (computers and folders, standing rules, open work), then CLAUDE.md and docs/game-guide/README.md.
2. Import project memory: for each file in docs/handover/memory/, save one memory note with the same name and content (one note per subject, keep front matter), and build the memory index from docs/handover/MEMORY-INDEX.md. Put the "Standing rules from James" from the handover README at the top of the index. Use cheap Sonnet helpers for the copying.
3. Read docs/handover/open-source-games.md and save a memory note for it: it's our research on MIT/CC0 open source browser games we can turn into maths games (35 scored, which are already built, what's ruled out, how to repeat the search). When I ask for more games, extend this list and that file.
4. Make a new "Games Hub Prompts" work board artifact in this account (cards with a copy-ready prompt for each open item in the handover README's "Open work" list) and save its link in memory.
5. Check the live site still deploys: look at the latest "Test and publish" run on main, and check the Supabase connector reaches the Games Hub project.
6. Reply with a short summary: what you imported, the board link, and anything that didn't work. Ask me any questions with question cards.

Note: links to claude.ai/artifact pages in the notes are from my old account and won't open here; ask me if you need one.
```
