# Number Valley prototype (RPG-JS v5 on Cloudflare)

**Prototype only.** Not part of the site: the root build, typecheck and tests don't include this folder. Plan: [docs/plans/mmo/PLAN.md](../docs/plans/mmo/PLAN.md).

One room, the Village Plaza, with a class gate. Walk into a gate stone and it asks your own ladder question (all maths comes from the ladder); the gate opens when everyone in the room has answered right. The server (a Durable Object per map room) decides everything.

## Run it

```bash
cd mmo
npm install            # uses .npmrc (legacy-peer-deps)
cp .env.example .env.local
cp .dev.vars.example .dev.vars
npm run dev            # Worker on :8787, client on http://localhost:5173
npm test               # rules + one server test
```

Open two browser windows to see two players.

## Files

- `src/ladderQuestion.ts`: asks the ladder (`shared/maths`) for a question, makes choices, the gate rule (pure).
- `src/plaza.ts`: the server module (gate stones, gate, guide, player hooks).
- `src/server.ts`, `src/client.ts`, `src/worker.ts`: RPG-JS set-up from the official `samples/cloudflare-mmorpg`.
- `src/tiled/`: the plaza map and tilesets; `public/spritesheets/`: characters, stones, gate.
- `tools/make_art.py`: rebuilds the map and stand-in art from a clone of github.com/pixel-boy/NinjaAdventure.

Credits and licences: [CREDITS.md](CREDITS.md).
