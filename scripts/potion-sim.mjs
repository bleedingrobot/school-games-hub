// Potion Shop economy simulator (plan only). Run: node scripts/shop-sim.mjs
// Models a pupil playing 15-minute sessions on school days. Every number is a tuning knob in CONFIG.
const CONFIG = {
  costGrowth: 1.15,             // each one you own makes the next 15% dearer
  buildings: [                  // our own numbers: cost x~12 per tier, coins/s x~8, so later tiers pay back slower
    { name: 'Little cauldron',     cost: 15,     rate: 0.3 },
    { name: 'Herb garden',   cost: 200,    rate: 3 },
    { name: 'Mushroom cellar',  cost: 3000,   rate: 24 },
    { name: 'Crystal well',   cost: 4e4,    rate: 160 },
    { name: 'Bubbling still',    cost: 6e5,    rate: 1100 },
    { name: 'Spell library',   cost: 9e6,    rate: 8000 },
    { name: 'Dragon furnace',   cost: 1e8,    rate: 55000 },
    { name: 'Floating tower',    cost: 1.2e9,  rate: 4e5 },
    { name: 'Moon brewery',      cost: 1e11,   rate: 3e6 },   // late-game makers (docs/plans/potion-late-game/PLAN.md)
    { name: 'Galaxy cauldron',   cost: 2e12,   rate: 2e7 },
  ],
  milestones: [25, 50, 75, 100, 125, 150, 175, 200],   // owning this many of one kind doubles that kind (free, automatic)
  burstSeconds: 20,                // a right answer = 20 s of the shop's coins ...
  burstMin: 6,                     // ... but never less than 5 coins
  burstUpgrades: [                 // "Quick brew" upgrades bought with coins: burst seconds go up
    { cost: 2000, seconds: 30 }, { cost: 2e5, seconds: 40 }, { cost: 2e7, seconds: 60 },
    { cost: 5e12, seconds: 90 }, { cost: 5e14, seconds: 120 }, { cost: 5e16, seconds: 180 },
  ],
  tankPerRight: 30,               // a right answer keeps the shop working 15 s more ...
  awaySpeed: 0.01,                 // closed or out of magic: the shop still sells at 1% speed ...
  awayCapHours: 8,                 // ... for at most 8 hours (a night or a weekend counts once)
  tankCap: 10 * 60,                // ... up to 10 minutes stored (works on after you leave, then stops)
  stoneDivisor: 1e5,               // Moonstones on a new shop = floor(cbrt(all-time coins / 100,000)) - stones already earned
  stoneBonus: 0.1,                 // each moonstone: +10% coins for ever
  recipes: 1,                     // 1 = with Recipes (the upgrades plan), 0 = as live today
  answersPerMin: 4, accuracy: 0.8, sessionMin: 15,
  sessionsPerWeek: 3.5, weeks: 10,
};

// Try other pupils: node scripts/shop-sim.mjs answersPerMin=2 accuracy=0.6 sessionsPerWeek=2
for (const arg of process.argv.slice(2)) { const [k, v] = arg.split('='); if (k in CONFIG) CONFIG[k] = Number(v); }
const C = CONFIG;
function costOf(b, owned) { return b.cost * C.costGrowth ** owned; }
function bulkCost(b, owned, n) { return b.cost * C.costGrowth ** owned * (C.costGrowth ** n - 1) / (C.costGrowth - 1); }
function maxAfford(b, owned, coins) {
  return Math.floor(Math.log(coins * (C.costGrowth - 1) / (b.cost * C.costGrowth ** owned) + 1) / Math.log(C.costGrowth));
}
function mult(owned) { return 2 ** C.milestones.filter((m) => owned >= m).length; }
// Recipes (plan docs/plans/potion-upgrades/PLAN.md): bought with coins once you own RECIPE_AT[j] of a kind. Proposal only.
// Compare without them: node scripts/potion-sim.mjs recipes=0. Try other numbers: RECIPE_X=2,2,2,2,2,2,2,2 RECIPE_COST=1000 node ...
const RECIPE_AT = (process.env.RECIPE_AT || '10,25,50,100,200').split(',').map(Number);
const RECIPE_X = (process.env.RECIPE_X || '8,6,5,4,3,2,2,2,2,2').split(',').map(Number); // each recipe multiplies that kind by this
const RECIPE_COST = Number(process.env.RECIPE_COST || 10000); // a recipe costs this many times that kind's price at the count
function upMult(s, i) { return C.recipes ? RECIPE_X[i] ** s.ups[i] : 1; }
function upCost(i, j) { return C.buildings[i].cost * C.costGrowth ** RECIPE_AT[j] * RECIPE_COST; }
function fresh(stones = 0) {
  return { coins: 0, lifetime: 0, owned: C.buildings.map(() => 0), burstLevel: -1, tank: 0, stones, ups: C.buildings.map(() => 0) };
}
function rate(s) {
  const base = C.buildings.reduce((t, b, i) => t + b.rate * s.owned[i] * mult(s.owned[i]) * upMult(s, i), 0);
  return base * (1 + C.stoneBonus * s.stones);
}
function burst(s) {
  const secs = s.burstLevel < 0 ? C.burstSeconds : C.burstUpgrades[s.burstLevel].seconds;
  return Math.max(C.burstMin * (1 + C.stoneBonus * s.stones), secs * rate(s));
}
let allTime = 0;
function earn(s, h) { s.coins += h; s.lifetime += h; allTime += h; }
function run(s, secs) {
  const t = Math.min(secs, s.tank); earn(s, rate(s) * t); s.tank -= t;
  const slow = Math.min(secs - t, C.awayCapHours * 3600); earn(s, rate(s) * C.awaySpeed * slow);
}

// Greedy buyer: picks the purchase with the shortest payback, counting bursts as income.
function shop(s, buys) {
  for (;;) {
    let best = null;
    const income = () => rate(s) + burst(s) * C.answersPerMin * C.accuracy / 60;
    const now = income();
    C.buildings.forEach((b, i) => {
      const c = costOf(b, s.owned[i]);
      if (c > s.coins) return;
      s.owned[i]++; const gain = income() - now; s.owned[i]--;
      const pay = c / gain; if (!best || pay < best.pay) best = { pay, c, act: () => { s.owned[i]++; buys.push(i); } };
    });
    C.buildings.forEach((b, i) => {
      const j = s.ups[i]; if (!C.recipes || RECIPE_X[i] <= 1 || j >= RECIPE_AT.length || s.owned[i] < RECIPE_AT[j]) return;
      const c = upCost(i, j); if (c > s.coins) return;
      s.ups[i]++; const gain = income() - now; s.ups[i]--;
      const pay = c / gain; if (!best || pay < best.pay) best = { pay, c, act: () => { s.ups[i]++; } };
    });
    const nb = C.burstUpgrades[s.burstLevel + 1];
    if (nb && nb.cost <= s.coins) {
      s.burstLevel++; const gain = income() - now; s.burstLevel--;
      const pay = nb.cost / gain; if (!best || pay < best.pay) best = { pay, c: nb.cost, act: () => { s.burstLevel++; } };
    }
    if (!best) return;
    s.coins -= best.c; best.act();
  }
}

function fmt(n) {
  const names = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  for (const [v, w] of names) if (n >= v) return (n / v).toFixed(1) + ' ' + w;
  return n.toFixed(0);
}

function shares(s) { const r = C.buildings.map((b, i) => b.rate * s.owned[i] * mult(s.owned[i]) * upMult(s, i)); const t = r.reduce((a, b) => a + b, 0) || 1; return r.map((x) => Math.round(100 * x / t)).join('/'); }
let s = fresh();
const sessions = Math.round(C.sessionsPerWeek * C.weeks);
const firstOf = C.buildings.map(() => null);
let shops = 0; let answers = 0; const log = [];
let firstBuyAnswer = null;
for (let day = 1; day <= sessions; day++) {
  const buys = [];
  const step = 60 / C.answersPerMin;
  for (let t = 0; t < C.sessionMin * 60; t += step) {
    run(s, step);
    answers++;
    // deterministic 80%: 4 in 5 right
    if ((answers * C.accuracy) % 1 < C.accuracy - 1e-9 || C.accuracy === 1) { earn(s, burst(s)); s.tank = Math.min(C.tankCap, s.tank + C.tankPerRight); }
    shop(s, buys);
    if (firstBuyAnswer === null && s.owned[0] > 0) firstBuyAnswer = answers;
  }
  s.owned.forEach((n, i) => { if (n > 0 && firstOf[i] === null) firstOf[i] = day; });
  run(s, 24 * 3600); // goes home: full speed until the magic runs out, then slow speed for up to 8 hours
  // Open a new shop when it would at least double stones (and gives 3+)
  const total = Math.floor(Math.cbrt(allTime / C.stoneDivisor));
  const gain = total - s.stones;
  const opened = gain >= Math.max(10, s.stones);
  log.push(`all-time ${fmt(allTime).padStart(16)}  day ${String(day).padStart(2)}: ${fmt(rate(s)).padStart(14)}/s  owned ${s.owned.join(',').padEnd(30)} stones ${s.stones} recipes ${s.ups.join('')} share % ${shares(s)}${opened ? `  -> NEW SHOP, stones ${s.stones + gain}` : ''}`);
  if (opened) { s = fresh(s.stones + gain); shops++; }
}
console.log(log.join('\n'));
console.log(`\nfirst little cauldron after answer #${firstBuyAnswer}`);
console.log('first of each kind on session:', firstOf.map((d, i) => `${C.buildings[i].name} ${d ?? '-'}`).join('; '));
console.log(`new shops: ${shops}, answers: ${answers}`);
