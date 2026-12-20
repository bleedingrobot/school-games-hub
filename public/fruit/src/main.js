// Games Hub: the original's menu, rounds and results in English, plus the maths moments (docs/FRUIT-PLAN.md). The hub
// bridge (hub.js) loads this module once the hub has sent the save; opened on its own it plays as the original did.
import { SoundBoard } from "./audio.js";
import { FruitGameCanvas } from "./game-canvas.js";
import {
  DIFFICULTIES,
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

const modeDescriptions = {
  easy: "Slow fruit · few bombs",
  medium: "Faster · more bombs",
  hard: "Fastest · most bombs",
};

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
/** Best score (any speed) that opens each blade (shared/fruit/config.ts BLADE_BEST). */
const BLADES = [
  { id: "classic", name: "Classic", best: 0, colour: "rgba(255, 255, 255, 0.94)" },
  { id: "melon", name: "Melon", best: 100, colour: "#ff5d73" },
  { id: "lime", name: "Lime", best: 250, colour: "#8be03a" },
  { id: "ocean", name: "Ocean", best: 500, colour: "#3ab7ff" },
  { id: "sunny", name: "Sunny", best: 900, colour: "#ffd23f" },
  { id: "grape", name: "Grape", best: 1400, colour: "#a66bff" },
  { id: "rainbow", name: "Rainbow", best: 2000, colour: "rainbow" },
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
const keepBest = () => store.setItem("fsp-best", JSON.stringify(best));
const keepBlades = () => store.setItem("fsp-blades", JSON.stringify(blades));
const topBest = () => Math.max(0, ...Object.values(best).filter(Number.isFinite));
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
  const top = topBest();
  const next = BLADES.find((b) => b.best > top);
  document.querySelector("#blade-next").textContent = next
    ? `Score ${next.best} for the ${next.name} blade` : "Tap to change blade";
  for (const button of modeList.querySelectorAll("[data-difficulty]")) {
    const b = best[button.dataset.difficulty];
    button.querySelector(".mode-button__best").textContent = Number.isFinite(b) && b > 0 ? `Best ${b}` : "";
  }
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
  const open = BLADES.filter((b) => b.best <= topBest());
  const next = open[(open.findIndex((b) => b.id === blades.blade) + 1) % open.length];
  if (!next || next.id === blades.blade) {
    toast("Score more points for new blades");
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

for (const difficulty of Object.values(DIFFICULTIES)) {
  const button = document.createElement("button");
  button.className = `mode-button mode-button--${difficulty.id}`;
  button.type = "button";
  button.dataset.difficulty = difficulty.id;
  button.innerHTML = `
    <span class="mode-button__top">
      <strong>${difficulty.name}</strong>
      <span>${Math.round(difficulty.seconds / 60)} min</span>
    </span>
    <span class="mode-button__goal">${difficulty.targetScore}<small>points to win</small></span>
    <span class="mode-button__meta">${modeDescriptions[difficulty.id]}</span>
    <span class="mode-button__best"></span>
  `;
  modeList.append(button);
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
let selectedDifficultyId = "easy";
let phase = "menu";
let timerHandle = null;
let timerBaseline = 0;
let sessionToken = 0;
let resultTimeout = null;

modeList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-difficulty]");
  if (button) startRound(button.dataset.difficulty);
});

pauseButton.addEventListener("click", pauseRound);
resumeButton.addEventListener("click", resumeRound);
retryButton.addEventListener("click", () => startRound(selectedDifficultyId));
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
  announce(`${DIFFICULTIES[difficultyId].name} round started`);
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
    resultMessage.textContent = `You beat the ${DIFFICULTIES[round.difficultyId].name} round!`;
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
  paintHub();
  announcer.textContent = "";
  document.querySelector(`[data-difficulty="${selectedDifficultyId}"]`)?.focus();
}

function updateHud(bump = false) {
  if (!round) return;
  scoreValue.textContent = String(round.score);
  targetValue.textContent = String(DIFFICULTIES[round.difficultyId].targetScore);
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
