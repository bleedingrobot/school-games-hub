// Games Hub tuning (replaces Rail Builder's free.js). Imported first, so the shared numbers are set before the rules and
// the renderer load. Building costs gold, passengers' fares and goals pay gold, and nothing ever costs gold to keep:
// no upkeep, no rising prices, no tickets and no going bankrupt.
import { ECON, TRAIN_TYPES, WORLD } from '../engine/config.js';

// No signposts: you build wherever you tap. More ground shows round what you build, so there is always somewhere next.
WORLD.ghostsPerStation = 0;
WORLD.revealStation = 6;
WORLD.revealTrack = 3;
WORLD.minStationSpacing = 2;

ECON.startMoney = 600;
ECON.stationBaseCost = 40;
ECON.stationPopularityCost = 40;
ECON.trackCostPerHex = { ground: 6, ledge: 8, bridge: 14, tunnel: 18 };
ECON.overheadPerMin = 0;
ECON.trackUpkeepPerHexPerMin = 0;
ECON.inflationRate = 0;
ECON.goalRewardBase = 60;
ECON.maxTickets = 0; // no tickets: passengers only ride between stations that exist
ECON.patienceBase = 400; // passengers wait a long time before giving up
ECON.reputationPerLost = 0.004;

TRAIN_TYPES.local.cost = 0; // every new track comes with its Local train
TRAIN_TYPES.express.cost = 150;
TRAIN_TYPES.freight.cost = 300;
TRAIN_TYPES.bullet.cost = 300;
for (const t of Object.values(TRAIN_TYPES)) t.upkeepPerMin = 0;
