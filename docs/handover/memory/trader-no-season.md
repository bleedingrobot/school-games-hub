---
name: trader-no-season
description: Star Trader has no season (17 Dec 2026 NZ, PR #1302): New Season leaves it alone, trophies once
---

James, 17 Dec 2026 NZ: "remove the season from star trader - it does not need one".

- Before: only the yearly New Season (Admin -> End of year) reset Star Trader, via hub_games.season_fn = trader_season() (wiped games, days, requests, market, news; built systems went to a keep-or-fresh choice). No 5-week clock touched it.
- Now (migration 20261217095905_trader_no_season.sql): hub_games.season_fn null for trader; every school stays on trader season 1 for good. trader_season(), forge/SeasonChoice.tsx and the handler's season choice are left in code but unreachable (not dropped).
- Trophies trader-quest-master/legend/hero/ace + trader-ring/blackhole are repeat 'once' (won once, kept; no silver/gold). Existing wins moved to season 0, year 0.
- New Star Trader quests/trophies: no "season" wording, repeat 'once'. Changing a voiced quest line needs a new clip: Kokoro runs fine in the cloud container (pip kokoro-onnx + model files in ~/kokoro), see scripts/voice-clips.py.
