// Honey Hive economy simulator (plan only). Run: node scripts/hive-sim.mjs
// Models a pupil playing 15-minute sessions on school days. Every number is a tuning knob in CONFIG.
const CONFIG = {
  costGrowth: 1.15,             // each one you own makes the next 15% dearer
  buildings: [                  // our own numbers: cost x~12 per tier, honey/s x~8, so later tiers pay back slower
    { name: 'Worker bee',     cost: 15,     rate: 0.3 },
    { name: 'Flower patch',   cost: 200,    rate: 3 },
    { name: 'Clover meadow',  cost: 3000,   rate: 24 },
    { name: 'Mānuka grove',   cost: 4e4,    rate: 160 },
    { name: 'Honey press',    cost: 6e5,    rate: 1100 },
    { name: 'Wax workshop',   cost: 9e6,    rate: 8000 },
    { name: 'Pollen tower',   cost: 1e8,    rate: 55000 },
    { name: 'Sky orchard',    cost: 1.2e9,  rate: 4e5 },
  ],
  milestones: [25, 50, 100, 150, 200],   // owning this many of one kind doubles that kind (free, automatic)
  burstSeconds: 10,                // a right answer = 20 s of the hive's honey ...
  burstMin: 3,                     // ... but never less than 5 honey
  burstUpgrades: [                 // "Busy bee" upgrades bought with honey: burst seconds go up
    { cost: 2000, seconds: 15 }, { cost: 2e5, seconds: 20 }, { cost: 2e7, seconds: 30 },
  ],
  tankPerRight: 15,               // a right answer keeps the hive working 15 s more ...
  tankCap: 10 * 60,                // ... up to 10 minutes stored (works on after you leave, then stops)
  jellyDivisor: 1e5,               // Royal jelly on a new swarm = floor(cbrt(all-time honey / 100,000)) - jelly already earned
  jellyBonus: 0.1,                 // each jelly: +10% honey for ever
  answersPerMin: 4, accuracy: 0.8, sessionMin: 15,
  sessionsPerWeek: 3.5, weeks: 10,
};

// Try other pupils: node scripts/hive-sim.mjs answersPerMin=2 accuracy=0.6 sessionsPerWeek=2
for (const arg of process.argv.slice(2)) { const [k, v] = arg.split('='); if (k in CONFIG) CONFIG[k] = Number(v); }
const C = CONFIG;
function costOf(b, owned) { return b.cost * C.costGrowth ** owned; }
function bulkCost(b, owned, n) { return b.cost * C.costGrowth ** owned * (C.costGrowth ** n - 1) / (C.costGrowth - 1); }
function maxAfford(b, owned, honey) {
  return Math.floor(Math.log(honey * (C.costGrowth - 1) / (b.cost * C.costGrowth ** owned) + 1) / Math.log(C.costGrowth));
}
function mult(owned) { return 2 ** C.milestones.filter((m) => owned >= m).length; }

function fresh(jelly = 0) {
  return { honey: 0, lifetime: 0, owned: C.buildings.map(() => 0), burstLevel: -1, tank: 0, jelly };
}
function rate(s) {
  const base = C.buildings.reduce((t, b, i) => t + b.rate * s.owned[i] * mult(s.owned[i]), 0);
  return base * (1 + C.jellyBonus * s.jelly);
}
function burst(s) {
  const secs = s.burstLevel < 0 ? C.burstSeconds : C.burstUpgrades[s.burstLevel].seconds;
  return Math.max(C.burstMin * (1 + C.jellyBonus * s.jelly), secs * rate(s));
}
let allTime = 0;
function earn(s, h) { s.honey += h; s.lifetime += h; allTime += h; }
function run(s, secs) { const t = Math.min(secs, s.tank); earn(s, rate(s) * t); s.tank -= t; }

// Greedy buyer: picks the purchase with the shortest payback, counting bursts as income.
function shop(s, buys) {
  for (;;) {
    let best = null;
    const income = () => rate(s) + burst(s) * C.answersPerMin * C.accuracy / 60;
    const now = income();
    C.buildings.forEach((b, i) => {
      const c = costOf(b, s.owned[i]);
      if (c > s.honey) return;
      s.owned[i]++; const gain = income() - now; s.owned[i]--;
      const pay = c / gain; if (!best || pay < best.pay) best = { pay, c, act: () => { s.owned[i]++; buys.push(i); } };
    });
    const nb = C.burstUpgrades[s.burstLevel + 1];
    if (nb && nb.cost <= s.honey) {
      s.burstLevel++; const gain = income() - now; s.burstLevel--;
      const pay = nb.cost / gain; if (!best || pay < best.pay) best = { pay, c: nb.cost, act: () => { s.burstLevel++; } };
    }
    if (!best) return;
    s.honey -= best.c; best.act();
  }
}

function fmt(n) {
  const names = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  for (const [v, w] of names) if (n >= v) return (n / v).toFixed(1) + ' ' + w;
  return n.toFixed(0);
}

let s = fresh();
const sessions = Math.round(C.sessionsPerWeek * C.weeks);
const firstOf = C.buildings.map(() => null);
let swarms = 0; let answers = 0; const log = [];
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
  run(s, 24 * 3600); // goes home: hive works until the tank empties
  // New swarm when it would at least double jelly (and gives 3+)
  const total = Math.floor(Math.cbrt(allTime / C.jellyDivisor));
  const gain = total - s.jelly;
  const swarmed = gain >= Math.max(10, s.jelly);
  log.push(`all-time ${fmt(allTime).padStart(16)}  day ${String(day).padStart(2)}: ${fmt(rate(s)).padStart(14)}/s  owned ${s.owned.join(',').padEnd(30)} jelly ${s.jelly}${swarmed ? `  -> NEW SWARM, jelly ${s.jelly + gain}` : ''}`);
  if (swarmed) { s = fresh(s.jelly + gain); swarms++; }
}
console.log(log.join('\n'));
console.log(`\nfirst worker bee after answer #${firstBuyAnswer}`);
console.log('first of each kind on session:', firstOf.map((d, i) => `${C.buildings[i].name} ${d ?? '-'}`).join('; '));
console.log(`swarms: ${swarms}, answers: ${answers}`);
