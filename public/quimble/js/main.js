// Quimbleshaw game shell, from the original's game.js (Marcus Quinn, MIT): input, the round loop, the scoreboard, the rank
// ladder and the results. Games Hub changes: the page is only the ballroom (no name box, share card or site pages), the
// save lives on the school's server through hub.js, the touch pad sits over the picture, outfits unlock by rank, and four
// maths moments (a lucky start, keeping your feathers, a bonus feather, a new outfit) ask the hub for a question.
import { createRound, step, standings, DT, STORM_SECONDS } from "./sim.js";
import { COLOURS, setOutfit } from "./art.js";
import { createRenderer } from "./render.js";
import { HUB, ask, load, ready, store } from "./hub.js";

const EPOCH = Date.UTC(2026, 11, 20);
const SAVE_KEY = "quimble-save";
const ME = 0;
// The house: three bots, always labelled as bots. `edge` is how much better or
// worse each plays than the level set by the player's rank.
const HOUSE = [
  { kind: "lord", name: "Lord Quimbleshaw", short: "Lord Q", bot: true, edge: -0.2 },
  { kind: "duchess", name: "The Dowager Duchess", short: "Duchess", bot: true, edge: 0.1 },
  { kind: "baron", name: "The Baron", short: "Baron", bot: true, edge: 0 },
];
const RANKS = ["Commoner", "Squire", "Knight", "Baron", "Earl", "Duke", "Quimbleshaw"];
const RANK_SKILL = [0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];
const RANK_FEATHERS = 5;
const PLACE_FEATHERS = [0, 2, 1, -1, -2];
// Games Hub: coat colours, one more for each rank reached.
const OUTFITS = [
  { id: "red", name: "Red coat", coat: "#e5484d", label: "#ff6b6b" },
  { id: "blue", name: "Blue coat", coat: "#3a6fd8", label: "#7fb0ff" },
  { id: "gold", name: "Gold coat", coat: "#d99a1c", label: "#ffd166" },
  { id: "pink", name: "Pink coat", coat: "#d9579f", label: "#ff8cc6" },
  { id: "orange", name: "Orange coat", coat: "#e8742a", label: "#ffa060" },
  { id: "white", name: "Snow coat", coat: "#e9e9f2", label: "#ffffff" },
  { id: "midnight", name: "Midnight coat", coat: "#463c66", label: "#c4b5ff" },
];
const LUCKY_HATS = () => Math.max(1, Math.min(6, Math.floor(+HUB.config.luckyHats) || 3));
// Top hat, bowler, crown, fez, party hat, deerstalker: the lucky start's hats, in order.
const LUCKY_TYPES = [0, 1, 7, 2, 6, 3];
const POWER_SAY = { magnet: "Magnet!", helm: "Iron helm!", prop: "Propeller!", keg: "Lit keg!" };
const POWER_TIP = {
  magnet: "Magnet hat: for 8 seconds, hats near you slide your way. So do kegs.",
  helm: "Iron helm: for 8 seconds nothing shakes or knocks your tower, but you run slowly.",
  prop: "Propeller cap: for 8 seconds you jump far higher. Hold jump to float down, or you will land hard.",
  keg: "Lit keg: it goes off in 4 seconds. Everyone close to you loses half a tower; you lose a quarter.",
};
const CODES = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "jump", KeyW: "jump", Space: "jump", ArrowDown: "down", KeyS: "down",
};

const $ = (id) => document.getElementById(id);
const coarse = window.matchMedia("(pointer:coarse)").matches;
const calm = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------------------------------------------------------------- saved data

const data = { rounds: 0, wins: 0, best: 0, day: 0, dayBest: 0, streak: 0, rank: 0, feathers: 0, outfit: "red", tried: {}, turns: { date: "", n: 0 } };

function readSave() {
  try {
    const o = JSON.parse(load(SAVE_KEY) || "{}");
    if (o && typeof o === "object" && !Array.isArray(o)) Object.assign(data, o);
  } catch {
    // A broken save: start fresh.
  }
  data.rank = Math.min(RANKS.length - 1, Math.max(0, Math.floor(Number(data.rank)) || 0));
  data.feathers = Math.max(0, Math.floor(Number(data.feathers)) || 0);
  if (!data.tried || typeof data.tried !== "object") data.tried = {};
  if (!data.turns || typeof data.turns.date !== "string") data.turns = { date: "", n: 0 };
  data.turns.n = Math.max(0, Math.floor(Number(data.turns.n)) || 0);
  if (!OUTFITS.some((o) => o.id === data.outfit)) data.outfit = "red";
}

function save(now) {
  store(SAVE_KEY, JSON.stringify(data), now);
}

// One ballroom a day (New Zealand's day on a school iPad), numbered from the day it came to Games Hub.
function today() {
  const d = new Date();
  return Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000) + 1);
}

// Games Hub (James, 21 Dec 2026): rounds a pupil may start each NZ day. The school's server sends the allowance (20 on a
// Double Turns Day, null on an Unlimited today day) and today's date. On its own there is no limit.
const turnDate = () => (HUB.on && HUB.today) || new Date().toISOString().slice(0, 10);
const roundsLeft = () =>
  HUB.on && typeof HUB.turns === "number" ? Math.max(0, HUB.turns - (data.turns.date === turnDate() ? data.turns.n : 0)) : Infinity;

function seedFor(day) {
  return ((Math.imul(day, 0x9e3779b1) ^ 0x51b1e) >>> 0) || 1;
}

// ---------------------------------------------------------------- sound

let audio = null;

function tone(freq, dur, type, vol, slide, delay) {
  if (HUB.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime + (delay || 0);
    const o = audio.createOscillator();
    const v = audio.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    v.gain.setValueAtTime(vol || 0.04, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v);
    v.connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    // No audio on this device.
  }
}

const sfx = {
  catch: (n) => tone(520 + Math.min(n, 16) * 36, 0.07),
  jump: () => tone(210, 0.08, "square", 0.025, 160),
  spill: () => tone(320, 0.26, "sawtooth", 0.05, -230),
  hit: () => {
    tone(880, 0.08);
    tone(1175, 0.12, "square", 0.04, 0, 0.08);
  },
  ouch: () => tone(170, 0.32, "sawtooth", 0.07, -110),
  tick: () => tone(440, 0.08),
  go: () => tone(880, 0.18),
  storm: () => {
    for (let i = 0; i < 3; i++) tone(660, 0.09, "square", 0.04, 0, i * 0.13);
  },
  bell: () => {
    tone(784, 0.7, "triangle", 0.09);
    tone(523, 1.1, "triangle", 0.09, 0, 0.18);
  },
  power: () => {
    tone(660, 0.07);
    tone(880, 0.07, "square", 0.04, 0, 0.07);
    tone(1320, 0.14, "square", 0.04, 0, 0.14);
  },
  fuse: () => tone(980, 0.05, "square", 0.03),
  blast: () => {
    tone(110, 0.5, "sawtooth", 0.09, -70);
    tone(70, 0.6, "square", 0.06, -30, 0.03);
  },
  clang: () => tone(1568, 0.25, "triangle", 0.07, -200),
  win: () => {
    tone(660, 0.1);
    tone(880, 0.1, "square", 0.04, 0, 0.1);
    tone(1320, 0.2, "square", 0.04, 0, 0.2);
  },
};

// ---------------------------------------------------------------- round state

const keys = { left: false, right: false, jump: false, down: false };
const inputs = [keys];
let renderer = null;
let round = null;
let day = today();
let state = "title"; // title, countdown, playing, paused, over
let last = 0;
let looping = false;
let acc = 0;
let countT = 0;
let countN = 0;
let msgT = 0;
let chips = [];
let roundRank = 0;
let fuseN = 0;
let tipT = 0;
let lucky = false;
let busy = false;
// After a round: what feathers were before it (for "Keep your feathers"), and whether its maths moment is used.
let before = null;
let afterDone = false;

function say(text, seconds) {
  $("msg").textContent = text;
  $("msg").hidden = !text;
  msgT = seconds || 0;
}

function tip(text) {
  $("tip").textContent = text;
  $("tip").hidden = false;
  tipT = 6;
}

function houseFor(rank) {
  return HOUSE.map((b) => ({ kind: b.kind, name: b.name, bot: true, skill: Math.min(1, Math.max(0, RANK_SKILL[rank] + b.edge)) }));
}

function rankLine() {
  const top = data.rank === RANKS.length - 1;
  return "Rank: " + RANKS[data.rank] + ". Feathers: " + data.feathers + (top ? "" : " of " + RANK_FEATHERS) + ".";
}

// Feathers for one round and any change of rank. Returns "up", "down" or "", and the sentence for the results card.
function settle(won) {
  const n = Math.abs(won);
  const what = (won > 0 ? "You win " : "You lose ") + n + (n === 1 ? " feather" : " feathers");
  const had = data.feathers;
  let moved = "";
  let text = "";
  data.feathers += won;
  if (data.feathers < 0 && data.rank === 0) {
    data.feathers = 0;
    text = (had > 0 ? "You lose your last feather. " : "A Commoner with no feathers has none to lose. ") + rankLine();
  } else if (data.feathers < 0) {
    data.rank--;
    data.feathers = RANK_FEATHERS - 2;
    moved = "down";
    text = what + " and drop to " + RANKS[data.rank] + ". " + rankLine();
  } else if (data.feathers >= RANK_FEATHERS && data.rank < RANKS.length - 1) {
    data.rank++;
    data.feathers = 2;
    moved = "up";
    text = what + " and rise to " + RANKS[data.rank] + "! " +
      (data.rank === RANKS.length - 1 ? "There is nothing above it." : "The bots will play harder now.");
  } else {
    text = what + ". " + rankLine();
  }
  return [moved, text];
}

function clearKeys() {
  keys.left = keys.right = keys.jump = keys.down = false;
  for (const b of document.querySelectorAll("#pad .on")) b.classList.remove("on");
}

function buildChips() {
  const list = $("chips");
  list.textContent = "";
  chips = round.players.map((p, i) => {
    const li = document.createElement("li");
    li.className = "chip" + (i === ME ? " me" : "");
    const swatch = document.createElement("i");
    swatch.style.background = COLOURS[p.kind];
    const name = document.createElement("span");
    name.textContent = i === ME ? "You" : HOUSE[i - 1].short;
    const count = document.createElement("b");
    count.textContent = "0";
    li.append(swatch, name);
    if (p.bot) {
      const tag = document.createElement("small");
      tag.textContent = "bot";
      li.append(tag);
    }
    li.append(count);
    list.append(li);
    return { li, count, n: -1, lead: false };
  });
}

function updateHud() {
  let top = 0;
  for (const p of round.players) top = Math.max(top, p.hats.length);
  round.players.forEach((p, i) => {
    const c = chips[i];
    const n = p.hats.length;
    if (c.n !== n) {
      c.n = n;
      c.count.textContent = String(n);
    }
    const lead = n > 0 && n === top;
    if (c.lead !== lead) {
      c.lead = lead;
      c.li.classList.toggle("lead", lead);
    }
  });
  const secs = Math.ceil(round.time);
  const text = Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  const clock = $("clock");
  if (clock.textContent !== text) clock.textContent = text;
  clock.classList.toggle("storm", round.time <= STORM_SECONDS);
}

function handleEvents() {
  for (const e of round.events) {
    renderer.event(e, round, ME);
    if (e.type === "catch" && e.p === ME) sfx.catch(round.players[ME].hats.length);
    else if (e.type === "jump" && e.p === ME) sfx.jump();
    else if (e.type === "spill" && e.p === ME) sfx.spill();
    else if (e.type === "knock" && e.a === ME) sfx.hit();
    else if (e.type === "knock" && e.v === ME) sfx.ouch();
    else if (e.type === "storm") {
      sfx.storm();
      say("Hat storm!", 1.6);
    } else if (e.type === "power" && e.p === ME) {
      sfx.power();
      say(POWER_SAY[e.power], 1.2);
      tip(POWER_TIP[e.power]);
    } else if (e.type === "blast") sfx.blast();
    else if (e.type === "clang" && (e.a === ME || e.v === ME)) sfx.clang();
  }
  round.events.length = 0;
  const fuse = Math.ceil(round.players[ME].pw.keg);
  if (fuse !== fuseN) {
    fuseN = fuse;
    if (fuse > 0) sfx.fuse();
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (msgT > 0) {
    msgT -= dt;
    if (msgT <= 0) say("");
  }
  if (tipT > 0) {
    tipT -= dt;
    if (tipT <= 0) $("tip").hidden = true;
  }
  if (state === "countdown") {
    countT -= dt;
    const n = Math.ceil(countT / 0.8);
    if (n !== countN && n > 0) {
      countN = n;
      say(String(n));
      sfx.tick();
    }
    if (countT <= 0) {
      state = "playing";
      acc = 0;
      say("Go!", 0.6);
      sfx.go();
    }
  } else if (state === "playing") {
    acc += dt;
    let n = 0;
    while (acc >= DT && n < 5 && !round.over) {
      step(round, inputs);
      handleEvents();
      renderer.advance();
      acc -= DT;
      n++;
    }
    if (n === 5) acc = 0;
    updateHud();
    if (round.over) finish();
  }
  renderer.draw(round, ME);
  if (state === "countdown" || state === "playing") requestAnimationFrame(frame);
  else looping = false;
}

function run() {
  last = performance.now();
  if (looping) return;
  looping = true;
  requestAnimationFrame(frame);
}

function outfit() {
  return OUTFITS.find((o) => o.id === data.outfit) || OUTFITS[0];
}

function begin() {
  if (busy) return;
  if (roundsLeft() <= 0) {
    showMenu();
    return;
  }
  data.turns = { date: turnDate(), n: (data.turns.date === turnDate() ? data.turns.n : 0) + 1 };
  save();
  const o = outfit();
  setOutfit(o.coat, o.label);
  renderer = createRenderer($("arena"), { calm });
  day = today();
  roundRank = data.rank;
  fuseN = 0;
  tipT = 0;
  const me = { kind: "you", name: "You", startHats: lucky ? LUCKY_TYPES.slice(0, LUCKY_HATS()) : [] };
  lucky = false;
  round = createRound({ seed: seedFor(day), players: [me].concat(houseFor(roundRank)) });
  renderer.reset();
  clearKeys();
  buildChips();
  updateHud();
  $("menu").hidden = true;
  $("result").hidden = true;
  $("hud").hidden = false;
  $("pad").hidden = !coarse;
  $("tip").hidden = true;
  $("arena").focus({ preventScroll: true });
  state = "countdown";
  countT = 2.4;
  countN = 0;
  if (audio && audio.state === "suspended") audio.resume();
  fit();
  run();
}

function pause() {
  if (state !== "playing") return;
  state = "paused";
  clearKeys();
  say("Paused");
  $("resume").hidden = false;
}

function resume() {
  if (state !== "paused") return;
  state = "playing";
  say("");
  $("resume").hidden = true;
  $("arena").focus({ preventScroll: true });
  run();
}

// ---------------------------------------------------------------- the menu (Games Hub)

let noteT = 0;
function note(text) {
  const n = $("menuNote");
  n.textContent = text;
  n.hidden = false;
  clearTimeout(noteT);
  noteT = setTimeout(() => {
    n.hidden = true;
  }, 3500);
}

const outfitOpen = (i) => i <= data.rank;
const outfitTried = (o) => o.id === "red" || !HUB.on || data.tried[o.id] === 1;

function renderOutfits() {
  const row = $("outfits");
  row.textContent = "";
  OUTFITS.forEach((o, i) => {
    const b = document.createElement("button");
    b.type = "button";
    const open = outfitOpen(i);
    b.className = "coat" + (data.outfit === o.id ? " on" : "") + (open ? "" : " locked");
    b.style.background = o.coat;
    b.title = open ? o.name : o.name + ": reach " + RANKS[i] + " to unlock";
    b.setAttribute("aria-label", b.title);
    b.setAttribute("aria-pressed", data.outfit === o.id ? "true" : "false");
    if (!open) b.textContent = "🔒";
    else if (!outfitTried(o)) b.textContent = "✨";
    b.onclick = () => pickOutfit(o, i, b);
    row.append(b);
  });
  const next = OUTFITS.findIndex((_, i) => !outfitOpen(i));
  $("outfitNote").textContent = next < 0 ? "You have every coat!" : "Next coat at " + RANKS[next] + ".";
}

function pickOutfit(o, i, el) {
  if (busy) return;
  if (!outfitOpen(i)) {
    note("Reach " + RANKS[i] + " to unlock the " + o.name.toLowerCase() + ".");
    return;
  }
  const wear = () => {
    data.outfit = o.id;
    save();
    renderOutfits();
  };
  if (outfitTried(o)) {
    wear();
    return;
  }
  busy = true;
  el.disabled = true;
  ask("wear", { name: o.name }).then((ok) => {
    busy = false;
    el.disabled = false;
    if (!ok) {
      note("Not this time. Tap the " + o.name.toLowerCase() + " to try again.");
      return;
    }
    data.tried[o.id] = 1;
    sfx.power();
    wear();
    save(true);
  });
}

function showMenu() {
  state = "title";
  $("menu").hidden = false;
  $("result").hidden = true;
  $("hud").hidden = true;
  $("pad").hidden = true;
  $("rankLine").textContent = rankLine();
  $("daily").textContent = "Ballroom #" + day + ". The same hats fall in the same places all day.";
  $("best").textContent = data.rounds > 0 ? "Best: " + data.best + " hats. Wins: " + data.wins + "." : "";
  const left = roundsLeft();
  $("roundsLeft").hidden = left === Infinity;
  $("roundsLeft").textContent =
    left <= 0 ? "🌙 That's " + HUB.turns + " rounds today! Come back tomorrow for more." : "Rounds today: " + left + " of " + HUB.turns + " left";
  $("play").disabled = left <= 0;
  $("lucky").hidden = !HUB.on || lucky || left <= 0;
  $("luckyOn").hidden = !lucky;
  $("luckyOn").textContent = "🍀 Lucky start ready: " + LUCKY_HATS() + " hats on your head!";
  renderOutfits();
  $("play").focus({ preventScroll: true });
}

function tryLucky() {
  if (busy || lucky) return;
  busy = true;
  $("lucky").disabled = true;
  ask("lucky").then((ok) => {
    busy = false;
    $("lucky").disabled = false;
    if (ok) {
      lucky = true;
      sfx.power();
    } else note("Not this time. Try another question, or just play.");
    showMenu();
  });
}

// ---------------------------------------------------------------- results

const ORDINALS = ["", "1st", "2nd", "3rd", "4th"];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function outcome(me, rows) {
  if (me.hats === 0) return "none";
  if (me.place === 1) return rows.filter((r) => r.place === 1).length > 1 ? "joint" : "win";
  return me.place === rows[rows.length - 1].place ? "last" : "middle";
}

function verdict(kind, me, rows) {
  if (kind === "none") return ["Quimbleshawed!", "Not one hat. Even the teapot left."];
  if (kind === "joint") return ["Joint first", "A shared win, which is to say nobody is happy."];
  if (kind === "win") {
    return ["You win the ballroom!", pick(["Lord Quimbleshaw demands a recount.", "The bots are appalled. Well stacked!", "The Duchess has left without saying goodbye."])];
  }
  if (kind === "last") {
    return ["Quimbleshawed!", pick(["The Baron sends his regards and keeps your hat.", "Pride, then the floor. In that order.", "The house thanks you for the hats."])];
  }
  return [ORDINALS[me.place] + " of " + rows.length, pick(["Not bad. The Duchess has almost stopped laughing.", "Close enough to hear the winner gloat."])];
}

function cell(tr, text) {
  const td = document.createElement("td");
  td.textContent = text;
  tr.append(td);
}

function showAfter() {
  const lost = before && before.won < 0 && (before.rank !== data.rank || before.feathers !== data.feathers);
  const b = $("after");
  b.hidden = !HUB.on || afterDone || !before || (!lost && before.won <= 0);
  b.replaceChildren(lost ? "🪶 Keep your feathers!" : "🪶 Bonus feather!");
  const sub = document.createElement("small");
  sub.textContent = "Answer a maths question";
  b.append(sub);
  // (James 20 Dec 2026: the offer is big and glowing, skipping it is small)
  b.closest(".card").classList.toggle("offer-waiting", !b.hidden);
  b.dataset.what = lost ? "rescue" : "bonus";
}

// Games Hub: the bonus feather question opens by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere, open) {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

function tryAfter() {
  if (busy || afterDone || !before) return;
  const what = $("after").dataset.what;
  busy = true;
  $("after").disabled = true;
  ask(what).then((ok) => {
    busy = false;
    $("after").disabled = false;
    if (!ok && HUB.closed) return; // "Not now": the gold button stays
    afterDone = true;
    if (ok && what === "rescue") {
      data.rank = before.rank;
      data.feathers = before.feathers;
      $("result-rank").textContent = "You keep your feathers! " + rankLine();
      sfx.win();
    } else if (ok) {
      const [, text] = settle(1);
      $("result-rank").textContent = "Bonus feather! " + text;
      sfx.win();
    } else {
      $("result-rank").textContent += " Not this time.";
    }
    save(true);
    showAfter();
  });
}

function finish() {
  state = "over";
  clearKeys();
  sfx.bell();
  say("The bell!", 2);
  const rows = standings(round);
  const me = rows.find((r) => r.id === ME);
  const kind = outcome(me, rows);
  const [head, line] = verdict(kind, me, rows);

  if (data.day !== day) {
    data.streak = data.day === day - 1 ? data.streak + 1 : 1;
    data.day = day;
    data.dayBest = 0;
  }
  const record = me.hats > data.best && data.rounds > 0;
  data.rounds++;
  if (me.place === 1) data.wins++;
  data.best = Math.max(data.best, me.hats);
  data.knocked = (Number(data.knocked) || 0) + me.knocked; // Games Hub: leaderboard
  data.dayBest = Math.max(data.dayBest, me.hats);
  const won = me.hats === 0 ? PLACE_FEATHERS[4] : PLACE_FEATHERS[me.place];
  before = { rank: data.rank, feathers: data.feathers, won };
  afterDone = false;
  const [, rankText] = settle(won);
  save(true);

  $("result-rank").textContent = rankText;
  $("result-h").textContent = head;
  $("result-line").textContent = line;
  const body = $("result-rows");
  body.textContent = "";
  for (const r of rows) {
    const tr = document.createElement("tr");
    if (r.id === ME) tr.className = "me";
    cell(tr, ORDINALS[r.place]);
    cell(tr, r.id === ME ? "You" : r.name + " (bot)");
    cell(tr, String(r.hats));
    cell(tr, String(r.knocked));
    body.append(tr);
  }
  $("result-best").textContent = (record ? "A new best! " : "") + "Best today: " + data.dayBest + ". Best ever: " + data.best + ".";
  showAfter();
  $("pad").hidden = true;
  $("hud").hidden = true;
  setTimeout(() => {
    if (state !== "over") return;
    $("result").hidden = false;
    $("again").focus({ preventScroll: true });
    // Only the bonus feather after a win opens by itself; keeping feathers after a loss waits for a tap.
    const won = before;
    const offered = () => before === won && state === "over" && !$("result").hidden && !$("after").hidden && $("after").dataset.what === "bonus" && !busy && !afterDone;
    if (offered()) autoOffer(offered, tryAfter);
  }, 1200);
}

// ---------------------------------------------------------------- input

window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === "KeyP" || e.code === "Escape") {
    if (state === "playing") pause();
    else if (state === "paused" && e.code === "KeyP") resume();
    return;
  }
  const k = CODES[e.code];
  if (!k || (state !== "playing" && state !== "countdown")) return;
  keys[k] = true;
  e.preventDefault();
});

window.addEventListener("keyup", (e) => {
  const k = CODES[e.code];
  if (k) keys[k] = false;
});

window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

// The left pad is one sliding control (left or right half); the right pad is drop and jump.
function bindPad() {
  const pad = $("pad");
  const move = pad.querySelector("[data-pad=move]");
  const set = (e) => {
    const r = move.getBoundingClientRect();
    const left = e.clientX < r.left + r.width / 2;
    keys.left = left;
    keys.right = !left;
    move.dataset.on = left ? "left" : "right";
  };
  const stop = () => {
    keys.left = keys.right = false;
    move.dataset.on = "";
  };
  move.addEventListener("pointerdown", (e) => {
    move.setPointerCapture(e.pointerId);
    set(e);
    e.preventDefault();
  });
  move.addEventListener("pointermove", (e) => {
    if (move.hasPointerCapture(e.pointerId)) set(e);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) move.addEventListener(type, stop);
  for (const b of pad.querySelectorAll("[data-key]")) {
    const k = b.dataset.key;
    b.addEventListener("pointerdown", (e) => {
      b.setPointerCapture(e.pointerId);
      keys[k] = true;
      b.classList.add("on");
      e.preventDefault();
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      b.addEventListener(type, () => {
        keys[k] = false;
        b.classList.remove("on");
      });
    }
  }
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
}

// The picture keeps its 350 by 196 shape and fills as much of the window as it can.
function fit() {
  const stage = $("stage");
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const cw = Math.max(1, Math.min(w, h * (350 / 196)));
  const a = $("arena");
  a.style.width = Math.floor(cw) + "px";
  a.style.height = Math.floor(cw * (196 / 350)) + "px";
}

function start() {
  readSave();
  bindPad();
  $("play").addEventListener("click", begin);
  $("lucky").addEventListener("click", tryLucky);
  $("again").addEventListener("click", begin);
  $("toMenu").addEventListener("click", showMenu);
  $("after").addEventListener("click", tryAfter);
  $("resume").addEventListener("click", resume);
  $("pauseBtn").addEventListener("click", () => (state === "paused" ? resume() : pause()));
  window.addEventListener("resize", fit);
  // A still ballroom behind the menu.
  const o = outfit();
  setOutfit(o.coat, o.label);
  renderer = createRenderer($("arena"), { calm });
  round = createRound({ seed: seedFor(day), players: [{ kind: "you", name: "You" }].concat(houseFor(data.rank)) });
  renderer.reset();
  fit();
  renderer.draw(round, ME);
  showMenu();
}

ready(start);
