// Games Hub: the original's menu, rounds and results in English, plus the maths moments (docs/FRUIT-PLAN.md). The hub
// bridge (hub.js) loads this module once the hub has sent the save; opened on its own it plays as the original did.
import { SoundBoard } from "./audio.js";
import { FruitGameCanvas } from "./game-canvas.js";
import {
  DIFFICULTIES,
  SPEEDS,
  LEVELS_PER_SPEED,
  OPENS_NEXT_SPEED,
  levelOpen,
  nextLevel,
  FRUIT_TYPES,
  createRound,
  sliceTarget,
  updateRound,
  reviveRound,
} from "./game-rules.js";

const modeList = document.querySelector("#mode-list");
const scoreList = document.querySelector("#score-list");
const app = document.querySelector("#app");
const canvas = document.querySelector("#game-canvas");
const hud = document.querySelector("#hud");
const scoreValue = document.querySelector("#score-value");
const targetValue = document.querySelector("#target-value");
const timerValue = document.querySelector("#timer-value");
const menuScreen = document.querySelector("#menu-screen");
const countdownScreen = document.querySelector("#countdown-screen");
const countdownValue = document.querySelector("#countdown-value");
const pauseScreen = document.querySelector("#pause-screen");
const resultScreen = document.querySelector("#result-screen");
const resultIcon = document.querySelector("#result-icon");
const resultKicker = document.querySelector("#result-kicker");
const resultTitle = document.querySelector("#result-title");
const resultScore = document.querySelector("#result-score");
const resultMessage = document.querySelector("#result-message");
const pauseButton = document.querySelector("#pause-button");
const resumeButton = document.querySelector("#resume-button");
const retryButton = document.querySelector("#retry-button");
const pauseHomeButton = document.querySelector("#pause-home-button");
const resultHomeButton = document.querySelector("#result-home-button");
const soundButton = document.querySelector("#sound-button");
const announcer = document.querySelector("#announcer");

const fruitSymbols = {
  pear: "🍐",
  apple: "🍎",
  peach: "🍑",
  watermelon: "🍉",
  pineapple: "🍍",
  strawberry: "🍓",
  kiwi: "🥝",
  banana: "🍌",
  dragonfruit: "🐉",
};

// ---------------------------------------------------------------- Games Hub: the maths moments and the save

const HUB = window.HUB || { on: false };
const store = window.HubStore || window.localStorage;
const ask = window.hubAsk || (() => Promise.resolve(true));
/** Seconds a right answer adds when the clock runs out, and how long a juice boost lasts (shared/fruit/config.ts). */
const EXTRA_SECONDS = 20;
const BOOST_SECONDS = 20;
/** Levels won that open each blade (shared/fruit/config.ts BLADE_LEVELS). */
const BLADES = [
  { id: "classic", name: "Classic", levels: 0, colour: "rgba(255, 255, 255, 0.94)" },
  { id: "melon", name: "Melon", levels: 2, colour: "#ff5d73" },
  { id: "lime", name: "Lime", levels: 5, colour: "#8be03a" },
  { id: "ocean", name: "Ocean", levels: 9, colour: "#3ab7ff" },
  { id: "sunny", name: "Sunny", levels: 14, colour: "#ffd23f" },
  { id: "grape", name: "Grape", levels: 20, colour: "#a66bff" },
  { id: "rainbow", name: "Rainbow", levels: 28, colour: "rainbow" },
];

function readJson(key, fallback) {
  try {
    const value = JSON.parse(store.getItem(key) || "null");
    return value && typeof value === "object" ? value : fallback;
  } catch {
    return fallback;
  }
}
const best = readJson("fsp-best", {});
const blades = readJson("fsp-blades", { tried: ["classic"], blade: "classic" });
if (!Array.isArray(blades.tried)) blades.tried = ["classic"];
if (!blades.tried.includes("classic")) blades.tried.push("classic");
const levels = readJson("fsp-levels", { won: [] });
if (!Array.isArray(levels.won)) levels.won = [];
levels.won = levels.won.filter((id) => typeof id === "string" && DIFFICULTIES[id]);
const keepBest = () => store.setItem("fsp-best", JSON.stringify(best));
// Games Hub: every fruit ever sliced, for the leaderboard.
const totals = readJson("fsp-totals", { sliced: 0 });
let roundSliced = 0;
const keepLevels = () => store.setItem("fsp-levels", JSON.stringify(levels));

/** Games Hub (James, 21 Dec 2026): 3 new levels a NZ day; replays of levels already won are free. The school's server
 *  sends today's allowance (6 on a Double Turns Day, null on an Unlimited today day) and today's date. */
const TODAY = HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10);
const NEW_A_DAY = HUB.on && typeof HUB.newLevels === "number" ? HUB.newLevels : null;
let day = readJson("fsp-day", { date: TODAY, won: [] });
if (day.date !== TODAY || !Array.isArray(day.won)) day = { date: TODAY, won: [] };
const keepDay = () => store.setItem("fsp-day", JSON.stringify(day));
const newLeft = () => (NEW_A_DAY === null ? Infinity : Math.max(0, NEW_A_DAY - day.won.length));
/** Playable now: open by the level rules, and either won before or a new level is still allowed today. */
const canPlay = (id) => levelOpen(id, levels.won) && (levels.won.includes(id) || newLeft() > 0);
const keepBlades = () => store.setItem("fsp-blades", JSON.stringify(blades));
const levelsWon = () => levels.won.length;
const bladeOf = (id) => BLADES.find((b) => b.id === id) || BLADES[0];

let boostReady = false;
let boostTried = false;
let boostLeft = 0;
let bombSaveUsed = false;
let extraUsed = false;
let asking = false;

const boostButton = document.querySelector("#boost-button");
const bladeButton = document.querySelector("#blade-button");
const boostChip = document.querySelector("#boost-chip");
const boostValue = document.querySelector("#boost-value");
const hubToast = document.querySelector("#hub-toast");
if (HUB.on) document.documentElement.classList.add("in-hub");

function toast(text) {
  hubToast.textContent = text;
  hubToast.hidden = false;
  window.clearTimeout(toast.t);
  toast.t = window.setTimeout(() => { hubToast.hidden = true; }, 2600);
}

function paintHub() {
  boostButton.classList.toggle("is-ready", boostReady);
  // (James 20 Dec 2026: the offer is big and glowing, skipping it is small)
  boostButton.classList.toggle("is-offer", !boostReady && !boostTried);
  document.documentElement.classList.toggle("boost-offer", !boostReady && !boostTried);
  boostButton.querySelector("small").textContent = boostReady
    ? `Ready: double points for ${BOOST_SECONDS} seconds next round`
    : "Answer a question: double points to start";
  const blade = bladeOf(blades.blade);
  document.querySelector("#blade-name").textContent = blade.name;
  const swatch = bladeButton.querySelector(".blade-swatch");
  swatch.style.background = blade.colour === "rainbow"
    ? "linear-gradient(90deg,#ff5d73,#ffd23f,#8be03a,#3ab7ff,#a66bff)" : blade.colour;
  const won = levelsWon();
  const next = BLADES.find((b) => b.levels > won);
  const more = next ? next.levels - won : 0;
  document.querySelector("#blade-next").textContent = next
    ? `Win ${more} more ${more === 1 ? "level" : "levels"} for the ${next.name} blade` : "Tap to change blade";
  paintLevels();
}

// ---------------------------------------------------------------- Games Hub: the level picker

/** The speed shown: the furthest one that's open. */
let speedTab = SPEEDS.reduce((at, sp) => (levelOpen(`${sp.id}-1`, levels.won) ? sp.id : at), "easy");

function paintLevels() {
  const tabs = SPEEDS.map((sp, i) => {
    const open = levelOpen(`${sp.id}-1`, levels.won);
    const done = Array.from({ length: LEVELS_PER_SPEED }, (_, n) => `${sp.id}-${n + 1}`).filter((id) => levels.won.includes(id)).length;
    const lock = open ? `${done}/${LEVELS_PER_SPEED}` : `🔒 Win ${SPEEDS[i - 1].name} ${OPENS_NEXT_SPEED}`;
    return `<button type="button" class="level-tab level-tab--${sp.id}${sp.id === speedTab ? " is-on" : ""}" data-speed="${sp.id}" aria-pressed="${sp.id === speedTab}"${open ? "" : " disabled"}><strong>${sp.name}</strong><small>${lock}</small></button>`;
  }).join("");
  const speed = SPEEDS.find((sp) => sp.id === speedTab);
  const cells = Array.from({ length: LEVELS_PER_SPEED }, (_, n) => {
    const level = DIFFICULTIES[`${speedTab}-${n + 1}`];
    const won = levels.won.includes(level.id);
    const open = canPlay(level.id);
    const tomorrow = !open && levelOpen(level.id, levels.won);
    const b = best[level.id];
    const label = `Level ${level.number}: ${level.targetScore} points to win${won ? ", won" : open ? "" : tomorrow ? ", opens tomorrow" : ", locked"}`;
    return `<button type="button" class="level-cell level-cell--${speedTab}${won ? " is-won" : ""}${level.id === selectedDifficultyId ? " is-next" : ""}" data-difficulty="${level.id}" aria-label="${label}"${open ? "" : " disabled"}>
      <span class="level-cell__n">${open ? level.number : tomorrow ? "🌙" : "🔒"}</span>
      <span class="level-cell__goal">${level.targetScore}</span>
      <span class="level-cell__best">${won ? "★" : ""}${Number.isFinite(b) && b > 0 ? ` ${b}` : ""}</span>
    </button>`;
  }).join("");
  modeList.innerHTML = `<div class="level-tabs" role="group" aria-label="Speed">${tabs}</div>
    <p class="level-blurb">${speed.blurb} · about 3 minutes a level · tap a level to play</p>
    ${NEW_A_DAY === null ? "" : `<p class="level-today${newLeft() === 0 ? " is-done" : ""}">${newLeft() === 0
      ? `🌙 That's ${NEW_A_DAY} new levels today! Replay any level you've won, or come back tomorrow for more.`
      : `New levels today: ${newLeft()} of ${NEW_A_DAY} left`}</p>`}
    <div class="level-grid">${cells}</div>`;
}

/** The first level not yet won that's open (where the pupil is up to). */
function upToLevel() {
  for (const sp of SPEEDS) {
    for (let n = 1; n <= LEVELS_PER_SPEED; n += 1) {
      const id = `${sp.id}-${n}`;
      if (levelOpen(id, levels.won) && !levels.won.includes(id)) return id;
    }
  }
  return "easy-1";
}

function bladeColour(now) {
  const blade = bladeOf(blades.blade);
  return blade.colour === "rainbow" ? `hsl(${Math.round(now / 6) % 360}, 95%, 65%)` : blade.colour;
}

/** One maths moment: the hub shows the question over the game; true after a right answer. */
async function moment(what, name) {
  asking = true;
  try {
    return await ask(what, name ? { name } : null);
  } finally {
    asking = false;
  }
}

boostButton.addEventListener("click", async () => {
  if (asking || boostReady) return;
  await sound.unlock();
  const won = await moment("boost");
  boostTried = true;
  paintHub();
  if (won) {
    boostReady = true;
    paintHub();
    toast("Juice boost ready! Double points to start your next round.");
  }
});

bladeButton.addEventListener("click", async () => {
  if (asking) return;
  await sound.unlock();
  const open = BLADES.filter((b) => b.levels <= levelsWon());
  const next = open[(open.findIndex((b) => b.id === blades.blade) + 1) % open.length];
  if (!next || next.id === blades.blade) {
    toast("Win more levels for new blades");
    return;
  }
  if (!blades.tried.includes(next.id)) {
    if (!(await moment("blade", `${next.name} blade`))) return;
    blades.tried.push(next.id);
    toast(`The ${next.name} blade is yours!`);
  }
  blades.blade = next.id;
  keepBlades();
  paintHub();
});

if (HUB.on) {
  HUB.onMute = (muted) => sound.setEnabled(!muted);
}

for (const fruit of FRUIT_TYPES) {
  const item = document.createElement("span");
  item.className = `score-item score-item--${fruit.id}`;
  item.innerHTML = `<i aria-hidden="true">${fruitSymbols[fruit.id]}</i>${fruit.name}<strong>${fruit.points}</strong>`;
  scoreList.append(item);
}

const sound = new SoundBoard();
if (HUB.muted) sound.enabled = false;
const game = new FruitGameCanvas(canvas, {
  onFruitSlice: handleFruitSlice,
  onBombSlice: handleBombSlice,
});

let round = null;
let selectedDifficultyId = upToLevel();
let phase = "menu";
let timerHandle = null;
let timerBaseline = 0;
let sessionToken = 0;
let resultTimeout = null;

modeList.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-speed]");
  if (tab && !tab.disabled) {
    speedTab = tab.dataset.speed;
    paintLevels();
    return;
  }
  const button = event.target.closest("[data-difficulty]");
  if (button && !button.disabled && canPlay(button.dataset.difficulty)) startRound(button.dataset.difficulty);
});

pauseButton.addEventListener("click", pauseRound);
resumeButton.addEventListener("click", resumeRound);
retryButton.addEventListener("click", () => startRound(retryButton.dataset.next || selectedDifficultyId));
pauseHomeButton.addEventListener("click", showMenu);
resultHomeButton.addEventListener("click", showMenu);

soundButton.addEventListener("click", async () => {
  const enabled = soundButton.getAttribute("aria-pressed") !== "true";
  const unlocked = await sound.setEnabled(enabled);
  soundButton.setAttribute("aria-pressed", String(enabled));
  soundButton.lastElementChild.textContent = enabled ? "Sound on" : "Sound off";
  if (unlocked) sound.tick(true);
});

window.addEventListener("keydown", (event) => {
  if ((event.key === "Escape" || event.key.toLowerCase() === "p") && phase === "playing") {
    pauseRound();
  } else if ((event.key === "Escape" || event.key.toLowerCase() === "p") && phase === "paused") {
    resumeRound();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "playing") pauseRound();
});

async function startRound(difficultyId) {
  const token = ++sessionToken;
  clearTimers();
  await sound.unlock();
  if (token !== sessionToken) return;
  selectedDifficultyId = difficultyId;
  round = createRound(difficultyId);
  roundSliced = 0;
  phase = "countdown";
  app.dataset.screen = "game";
  menuScreen.hidden = true;
  resultScreen.hidden = true;
  pauseScreen.hidden = true;
  hud.hidden = false;
  hud.inert = false;
  pauseButton.disabled = true;
  countdownScreen.hidden = false;
  game.prepare(DIFFICULTIES[difficultyId]);
  game.multiplier = 1;
  bombSaveUsed = false;
  extraUsed = false;
  boostLeft = boostReady ? BOOST_SECONDS : 0;
  boostReady = false;
  updateHud();

  for (const value of ["3", "2", "1", "Slice!"]) {
    if (token !== sessionToken) return;
    countdownValue.textContent = value;
    restartAnimation(countdownValue);
    sound.tick(value === "Slice!");
    await wait(value === "Slice!" ? 450 : 650);
  }

  if (token !== sessionToken) return;
  countdownScreen.hidden = true;
  phase = "playing";
  pauseButton.disabled = false;
  timerBaseline = performance.now();
  game.start();
  game.multiplier = boostLeft > 0 ? 2 : 1;
  timerHandle = window.setInterval(tickTimer, 100);
  announce(`${DIFFICULTIES[difficultyId].name} started`);
}

function tickTimer() {
  if (phase !== "playing") return;
  const now = performance.now();
  const elapsed = (now - timerBaseline) / 1000;
  timerBaseline = now;
  round = updateRound(round, elapsed);
  if (boostLeft > 0) {
    boostLeft = Math.max(0, boostLeft - elapsed);
    if (boostLeft === 0) game.multiplier = 1;
  }
  updateHud();
  if (round.status === "lost") {
    if (!extraUsed) secondChance("extra");
    else completeRound(250);
  }
}

function handleFruitSlice(object) {
  if (phase !== "playing") return;
  round = sliceTarget(round, { kind: "fruit", fruitId: object.fruitId, points: object.points });
  roundSliced += 1;
  sound.slice(object.points);
  updateHud(true);
  if (navigator.vibrate) navigator.vibrate(12);
  if (round.status === "won") completeRound(600);
}

function handleBombSlice() {
  if (phase !== "playing") return;
  round = sliceTarget(round, { kind: "bomb" });
  sound.bomb();
  updateHud(true);
  if (!bombSaveUsed) secondChance("bomb");
  else completeRound(700);
}

/** Games Hub: once a round each, a right answer keeps the round going after a bomb, or adds time when it ran out. */
async function secondChance(what) {
  if (what === "bomb") bombSaveUsed = true;
  else extraUsed = true;
  phase = "asking";
  window.clearInterval(timerHandle);
  timerHandle = null;
  game.pause();
  pauseButton.disabled = true;
  const token = sessionToken;
  await wait(what === "bomb" ? 650 : 250);
  if (token !== sessionToken) return;
  const right = await moment(what);
  if (token !== sessionToken || phase !== "asking") return;
  if (right) {
    round = reviveRound(round, what === "extra" ? EXTRA_SECONDS : 0);
    phase = "playing";
    pauseButton.disabled = false;
    game.revive();
    timerBaseline = performance.now();
    timerHandle = window.setInterval(tickTimer, 100);
    updateHud(true);
    toast(what === "bomb" ? "Phew! Your score is safe. Keep slicing!" : `+${EXTRA_SECONDS} seconds! Keep slicing!`);
  } else {
    phase = "playing";
    completeRound(150);
  }
}

function completeRound(delay) {
  if (phase !== "playing") return;
  phase = "ending";
  window.clearInterval(timerHandle);
  timerHandle = null;
  game.end();
  pauseButton.disabled = true;
  updateHud();

  if (roundSliced > 0) {
    totals.sliced = (Number(totals.sliced) || 0) + roundSliced;
    roundSliced = 0;
    store.setItem("fsp-totals", JSON.stringify(totals));
  }

  if (round.status === "won" && !levels.won.includes(round.difficultyId)) {
    levels.won.push(round.difficultyId);
    keepLevels();
    day.won.push(round.difficultyId);
    keepDay();
    if (window.hubFlush) window.hubFlush();
  }
  const kept = best[round.difficultyId];
  if (round.score > 0 && (!Number.isFinite(kept) || round.score > kept)) {
    best[round.difficultyId] = round.score;
    keepBest();
    if (window.hubFlush) window.hubFlush();
  }
  boostLeft = 0;
  game.multiplier = 1;

  if (round.status === "won") sound.win();
  else if (round.endReason !== "bomb") sound.lose();

  resultTimeout = window.setTimeout(showResult, delay);
}

function showResult() {
  phase = "result";
  hud.hidden = true;
  resultScreen.hidden = false;
  resultScreen.dataset.result = round.status;
  resultScore.textContent = String(round.score);

  if (round.status === "won") {
    resultIcon.textContent = "★";
    resultKicker.textContent = "Target reached";
    resultTitle.textContent = "Great job!";
    const next = nextLevel(round.difficultyId);
    resultMessage.textContent = next && !canPlay(next)
      ? `You beat level ${DIFFICULTIES[round.difficultyId].number}! Come back tomorrow for level ${DIFFICULTIES[next].number}.`
      : next
      ? `You beat level ${DIFFICULTIES[round.difficultyId].number}! Level ${DIFFICULTIES[next].number} is open.`
      : `You beat all ${LEVELS_PER_SPEED} ${SPEEDS.find((sp) => sp.id === DIFFICULTIES[round.difficultyId].speedId).name} levels!`;
  } else if (round.endReason === "bomb") {
    resultIcon.textContent = "！";
    resultKicker.textContent = "You sliced a bomb";
    resultTitle.textContent = "Boom! Try again";
    resultMessage.textContent = "Swipe around the black bombs next time.";
  } else {
    resultIcon.textContent = "⌛";
    resultKicker.textContent = "Out of time";
    resultTitle.textContent = "Time’s up";
    resultMessage.textContent = `Only ${Math.max(0, DIFFICULTIES[round.difficultyId].targetScore - round.score)} points to go!`;
  }

  const after = round.status === "won" ? nextLevel(round.difficultyId) : null;
  const following = after && canPlay(after) ? after : null;
  retryButton.textContent = following ? "Next level" : round.status === "won" ? "Play again" : "Try again";
  retryButton.dataset.next = following || "";
  resultHomeButton.textContent = "Pick a level";
  announce(`${resultTitle.textContent}. You scored ${round.score}.`);
  retryButton.focus();
}

function pauseRound() {
  if (phase !== "playing") return;
  phase = "paused";
  window.clearInterval(timerHandle);
  timerHandle = null;
  game.pause();
  hud.inert = true;
  pauseScreen.hidden = false;
  announce("Paused");
  resumeButton.focus();
}

function resumeRound() {
  if (phase !== "paused") return;
  phase = "playing";
  pauseScreen.hidden = true;
  hud.inert = false;
  timerBaseline = performance.now();
  game.resume();
  timerHandle = window.setInterval(tickTimer, 100);
  announce("Back to slicing");
  pauseButton.focus();
}

function showMenu() {
  sessionToken += 1;
  clearTimers();
  phase = "menu";
  round = null;
  app.dataset.screen = "menu";
  hud.hidden = true;
  hud.inert = false;
  pauseButton.disabled = false;
  countdownScreen.hidden = true;
  pauseScreen.hidden = true;
  resultScreen.hidden = true;
  menuScreen.hidden = false;
  game.showMenu();
  if (levels.won.includes(selectedDifficultyId)) selectedDifficultyId = nextLevel(selectedDifficultyId) || selectedDifficultyId;
  speedTab = DIFFICULTIES[selectedDifficultyId].speedId;
  paintHub();
  announcer.textContent = "";
  document.querySelector(`[data-difficulty="${selectedDifficultyId}"]`)?.focus();
}

function updateHud(bump = false) {
  if (!round) return;
  scoreValue.textContent = String(round.score);
  targetValue.textContent = String(DIFFICULTIES[round.difficultyId].targetScore);
  hud.querySelector(".hud__label").textContent = DIFFICULTIES[round.difficultyId].name;
  timerValue.textContent = formatTime(round.remainingSeconds);
  boostChip.hidden = boostLeft <= 0;
  boostValue.textContent = String(Math.ceil(boostLeft));
  if (bump) {
    const container = scoreValue.closest(".hud__stat");
    restartAnimation(container, "is-bump");
  }
}

function formatTime(seconds) {
  const rounded = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(rounded / 60);
  const remaining = rounded % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function restartAnimation(element, className = null) {
  if (className) element.classList.remove(className);
  else element.style.animation = "none";
  void element.offsetWidth;
  if (className) element.classList.add(className);
  else element.style.animation = "";
}

function clearTimers() {
  window.clearInterval(timerHandle);
  window.clearTimeout(resultTimeout);
  timerHandle = null;
  resultTimeout = null;
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function announce(message) {
  announcer.textContent = "";
  window.setTimeout(() => { announcer.textContent = message; }, 10);
}

// Games Hub: the chosen blade's colour (the rainbow one changes as it goes).
(function bladeLoop(now) {
  game.blade = bladeColour(now || 0);
  requestAnimationFrame(bladeLoop);
})();
paintHub();
