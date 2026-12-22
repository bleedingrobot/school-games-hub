import { LEVELS } from "./game/levels.js";
import { LEVEL_BONUS, START_LIVES, createGame, finishLevel, heat, move, cheeseCats, revive, tick, transpose } from "./game/rules.js";
import { Input } from "./input.js";
import { Renderer } from "./render.js";
import { Renderer3D, canUse3D } from "./render3d.js";
import { FURS, SPRITE_PX, setFur } from "./sprites.js";
import { CAT_INTERVAL, loadSettings, saveSettings } from "./settings.js";
import { Sound } from "./sound.js";
import { themeFor } from "./themes.js";
// Games Hub: the original's Google Tag Manager analytics and offline install (service worker) are taken out. The pupil's
// progress lives in the hub's save (hub.js), and four maths moments ask the hub for a question.
import { HUB, ask, load, ready, store } from "./hub.js";
const $ = (id) => document.getElementById(id);
const app = $("app");
const boardArea = $("board-area");
const canvas = $("board");
const overlay = $("overlay");
const overlayTitle = $("overlay-title");
const overlayText = $("overlay-text");
const overlayActions = $("overlay-actions");
const hudLevel = $("hud-level");
const hudScore = $("hud-score");
const hudLives = $("hud-lives");
const finishBtn = $("finish-btn");
const cheeseBtn = $("cheese-btn");
const settings = loadSettings();
/** Games Hub: progress (levels reached, best score, levels cleared, mouse colours) is kept in the hub's save. */
const PROGRESS_KEY = "whisker-progress";
let progress = { level: 0, best: 0, cleared: 0, tried: ["grey"], fur: "grey", finished: false, day: { date: "", n: 0 }, rooms: LEVELS.length };
function readProgress() {
    try {
        const o = JSON.parse(load(PROGRESS_KEY) || "null");
        if (o && typeof o === "object") {
            const num = (v, max) => (Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);
            const tried = Array.isArray(o.tried) ? o.tried.filter((f) => typeof f === "string" && f in FURS) : [];
            progress = {
                level: num(o.level, LEVELS.length - 1),
                best: num(o.best, 1e9),
                cleared: num(o.cleared, 1e6),
                tried: [...new Set(["grey", ...tried])],
                fur: typeof o.fur === "string" && tried.includes(o.fur) ? o.fur : "grey",
                // A "finished" from the 5-level game doesn't count: there are new rooms to clear now.
                finished: o.finished === true && o.rooms === LEVELS.length,
                day: o.day && typeof o.day.date === "string" ? { date: o.day.date, n: num(o.day.n, 1e3) } : { date: "", n: 0 },
                rooms: LEVELS.length,
            };
            // Games Hub (21 Dec 2026, 5 -> 15 levels): a save from the 5-level game with level 0 and levels cleared had
            // cleared level 5 (clearing any other level moves `level` on), so carry on at the first new room, level 6.
            if (o.rooms === undefined && progress.level === 0 && progress.cleared > 0)
                progress.level = Math.min(5, LEVELS.length - 1);
        }
    }
    catch {
        // A broken save: start fresh.
    }
    setFur(progress.fur);
}
function saveProgress(now) {
    store(PROGRESS_KEY, JSON.stringify(progress), now);
}
/** Games Hub (James, 21 Dec 2026): new levels a NZ day; replays of levels already cleared are free. The school's server sends
 *  today's allowance (doubled on a Double Turns Day, null on an Unlimited today day) and today's date; the count is kept in the save. */
const today = () => (HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10));
const newADay = () => (HUB.on && typeof HUB.newLevels === "number" ? HUB.newLevels : null);
const newLeft = () => (newADay() === null ? Infinity : Math.max(0, newADay() - (progress.day.date === today() ? progress.day.n : 0)));
/** A level the pupil hasn't cleared yet (levels open in order, so these are the one at progress.level and after it). */
const isNewLevel = (i) => !progress.finished && i >= progress.level;
const blockedToday = (i) => isNewLevel(i) && newLeft() <= 0;
const todayLine = () => newADay() === null ? "" : newLeft() === 0
    ? `🌙 That's ${newADay()} new level${newADay() === 1 ? "" : "s"} today! Replay a level you've cleared, or come back tomorrow for more.`
    : `New levels today: ${newLeft()} of ${newADay()} left.`;
/** Mouse colours: levels cleared (replays count) to unlock each. */
const FUR_UNLOCK = { grey: 0, brown: 1, white: 2, gold: 3, pink: 5, blue: 7, mint: 10, black: 15 };
const FUR_NAME = { grey: "Grey", brown: "Brown", white: "White", gold: "Gold", pink: "Pink", blue: "Blue", mint: "Mint", black: "Midnight" };
/** Games Hub maths moments: the numbers come from the hub (shared/whisker/config.ts). */
const NAP_MS = () => (Number(HUB.config.napSeconds) || 20) * 1000;
const BONUS = () => Number(HUB.config.bonusPoints) || 300;
/** Milliseconds of sleepy start left (the cats move at half speed), the life asked for this level, the bonus taken. */
let napLeft = 0;
let lifeAsked = false;
let bonusTaken = false;
/** Games Hub: the cheese spell turns trapped (asleep) cats into cheese for a right maths answer, and is the only way
 *  trapped cats become cheese (James, 20 Dec 2026). It pops up in the middle of the screen, with the cats waiting, each
 *  time another cat is trapped (James, 22 Dec 2026). "Not yet" puts it away as the button beside the board. */
const anyTrapped = () => state.cats.some((c) => c.asleep);
const canSpell = () => anyTrapped() && (state.phase === "playing" || state.phase === "overheated");
/** The trapped cats the player said "Not yet" to, and how long until the pop-up opens (null: none due). */
let spellLater = new Set();
let spellWait = null;
/** A moment to see the cat get trapped first; longer after a wrong answer, so the player can look round. */
const SPELL_WAIT_MS = 450;
const SPELL_RETRY_MS = 3000;
const catInterval = () => CAT_INTERVAL[settings.speed] * (napLeft > 0 ? 2 : 1);
// Games Hub: the 3D board when WebGL works (?flat=1 or no WebGL keeps the original 2D board).
const renderer = canUse3D() && !new URLSearchParams(location.search).has("flat") ? new Renderer3D(canvas) : new Renderer(canvas);
const sound = new Sound();
sound.enabled = settings.sound && !HUB.muted;
const reducedMotionQuery = matchMedia("(prefers-reduced-motion: reduce)");
renderer.reducedMotion = reducedMotionQuery.matches;
reducedMotionQuery.addEventListener("change", () => (renderer.reducedMotion = reducedMotionQuery.matches));
let screen = "title";
/** Whether the board is shown mirrored across its diagonal, to suit a tall screen. */
let transposed = false;
let state = newGame(progress.level, 0);
let facing = "right";
/** Whether the level is being ended with Finish level, not by eating the last cheese. */
let finishing = false;
function newGame(levelIndex, score) {
    renderer.theme = themeFor(levelIndex);
    const s = createGame(LEVELS[levelIndex], levelIndex, {
        catInterval: catInterval(),
        lives: START_LIVES,
        score,
    });
    return transposed ? transpose(s) : s;
}
// ---- Layout ----
function layout() {
    const portrait = window.innerHeight > window.innerWidth * 1.05;
    app.dataset.layout = portrait ? "portrait" : "landscape";
    app.dataset.dpadSide = settings.dpadSide;
    app.dataset.controlsDpad = settings.dpad ? "on" : "off";
    const dpr = window.devicePixelRatio || 1;
    const w = boardArea.clientWidth * dpr;
    const h = boardArea.clientHeight * dpr;
    // The board as stored, and mirrored. Whichever gives bigger cells wins.
    const cellFor = (cols, rows) => {
        const fit = Math.min(w / cols, h / rows);
        return fit >= SPRITE_PX * 2 ? Math.floor(fit / SPRITE_PX) * SPRITE_PX : Math.max(SPRITE_PX / 2, Math.floor(fit));
    };
    // Games Hub: the 3D board fills the whole area and turns upright whenever that makes it bigger (phones).
    if (renderer.fillsArea) {
        const cw = boardArea.clientWidth, ch = boardArea.clientHeight;
        const asIs3 = renderer.fitScale(state.width, state.height, cw, ch);
        const flipped3 = renderer.fitScale(state.height, state.width, cw, ch);
        if (flipped3 > asIs3 * 1.04) {
            state = transpose(state);
            transposed = !transposed;
        }
        renderer.resize(state, 0, dpr, cw, ch);
        return;
    }
    const asIs = cellFor(state.width, state.height);
    const flipped = cellFor(state.height, state.width);
    if (flipped > asIs) {
        state = transpose(state);
        transposed = !transposed;
    }
    renderer.resize(state, Math.max(asIs, flipped), dpr);
}
new ResizeObserver(layout).observe(boardArea);
window.addEventListener("resize", layout);
// ---- HUD ----
const HEART = `<svg viewBox="0 0 16 13" shape-rendering="crispEdges" aria-hidden="true"><path fill="#8f0a32" d="M2 0h4v1H2zM10 0h4v1H10zM1 1h1v1H1zM6 1h1v1H6zM0 2h1v1H0zM7 2h2v1H7zM0 3h1v1H0zM0 4h1v1H0zM0 5h1v1H0zM1 6h1v1H1zM2 7h1v1H2zM3 8h1v1H3zM4 9h1v1H4zM5 10h1v1H5zM6 11h1v1H6zM7 12h1v1H7z"/><path fill="#5c0628" d="M9 1h1v1H9zM14 1h1v1H14zM15 2h1v1H15zM15 3h1v1H15zM15 4h1v1H15zM15 5h1v1H15zM14 6h1v1H14zM13 7h1v1H13zM12 8h1v1H12zM11 9h1v1H11zM10 10h1v1H10zM9 11h1v1H9zM8 12h1v1H8z"/><path fill="#c80530" d="M13 1h1v1H13zM13 2h2v1H13zM13 3h2v1H13zM13 4h2v1H13zM12 5h3v1H12zM12 6h2v1H12zM11 7h2v1H11zM10 8h2v1H10zM9 9h2v1H9zM8 10h2v1H8zM7 11h2v1H7z"/><path fill="#ef0a33" d="M4 1h2v1H4zM10 1h3v1H10zM3 2h4v1H3zM9 2h4v1H9zM2 3h11v1H2zM2 4h11v1H2zM1 5h11v1H1zM2 6h10v1H2zM3 7h8v1H3zM4 8h6v1H4zM5 9h4v1H5zM6 10h2v1H6z"/><path fill="#ff5276" d="M3 1h1v1H3zM2 2h1v1H2zM1 3h1v1H1zM1 4h1v1H1z"/><path fill="#ff9ab0" d="M2 1h1v1H2zM1 2h1v1H1z"/></svg>`;
const HEART_EMPTY = `<svg viewBox="0 0 16 13" shape-rendering="crispEdges" aria-hidden="true" opacity="0.35"><path fill="#57406f" d="M2 0h4v1H2zM10 0h4v1H10zM1 1h6v1H1zM9 1h6v1H9zM0 2h16v1H0zM0 3h16v1H0zM0 4h16v1H0zM0 5h16v1H0zM1 6h14v1H1zM2 7h12v1H2zM3 8h10v1H3zM4 9h8v1H4zM5 10h6v1H5zM6 11h4v1H6zM7 12h2v1H7z"/></svg>`;
let hudKey = "";
function updateHud() {
    // Once the last wave is cheese, the player can stop hunting for pieces they can't reach.
    const canFinish = state.lastWaveTrapped && state.phase !== "level-clear";
    const showSpell = canSpell() && !spellDue();
    const key = `${state.levelIndex}|${state.score}|${state.lives}|${canFinish}|${napLeft > 0}|${showSpell}`;
    if (key === hudKey)
        return;
    hudKey = key;
    finishBtn.hidden = !canFinish;
    cheeseBtn.hidden = !showSpell;
    hudLevel.textContent = `Level ${state.levelIndex + 1}${napLeft > 0 ? " 😴" : ""}`;
    hudScore.textContent = String(state.score);
    hudLives.innerHTML = Array.from({ length: START_LIVES }, (_, i) => (i < state.lives ? HEART : HEART_EMPTY)).join("");
    hudLives.setAttribute("aria-label", `${state.lives} ${state.lives === 1 ? "life" : "lives"} left`);
}
function showOverlay(opts) {
    overlayTitle.textContent = opts.title;
    overlayTitle.classList.toggle("is-logo", !!opts.logo);
    overlayText.textContent = opts.text ?? "";
    overlay.classList.toggle("is-spell", !!opts.spell);
    overlayActions.replaceChildren();
    overlayActions.classList.toggle("offer-waiting", opts.actions.some((a) => a.offer));
    if (opts.body)
        overlayActions.append(opts.body);
    for (const a of opts.actions) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = a.offer ? "btn btn-bonus" : a.primary ? "btn btn-primary" : a.maths ? "btn btn-maths" : "btn";
        if (a.offer) {
            // (James 20 Dec 2026: the offer is big and glowing, skipping it is small)
            b.append(a.label);
            const sub = document.createElement("small");
            sub.textContent = "Answer a maths question";
            b.append(sub);
        }
        else
            b.textContent = a.label;
        b.dataset.track = a.track;
        b.addEventListener("click", () => {
            sound.unlock();
            sound.play("click");
            a.onClick();
        });
        overlayActions.append(b);
    }
    overlay.hidden = false;
    setBehindInert(true);
    (overlayActions.querySelector(".btn-bonus") ?? overlayActions.querySelector(".btn-primary") ?? overlayActions.querySelector(".btn"))?.focus({ preventScroll: true });
}
function hideOverlay() {
    overlay.hidden = true;
    setBehindInert(false);
}
/** While a menu is open, the board and controls behind it can't be reached by touch, keyboard or screen reader. */
function setBehindInert(inert) {
    boardArea.inert = inert;
    $("panel").inert = inert;
}
function showTitle() {
    screen = "title";
    const actions = [];
    if (progress.level > 0 && blockedToday(progress.level))
        actions.push({ label: "Start from level 1", track: "start_from_level_1", primary: true, onClick: () => startLevel(0, 0, "from_start") });
    else if (progress.level > 0) {
        actions.push({ label: `Keep playing level ${progress.level + 1}`, track: "continue", primary: true, onClick: () => startLevel(progress.level, 0, "continue") });
        actions.push({ label: `😴 Level ${progress.level + 1} with a sleepy start`, track: "nap", maths: true, onClick: () => napStart(progress.level, 0) });
        actions.push({ label: "Start from level 1", track: "start_from_level_1", onClick: () => startLevel(0, 0, "from_start") });
    }
    else {
        actions.push({ label: "Play", track: "play", primary: true, onClick: () => startLevel(0, 0, "play") });
        actions.push({ label: "😴 Play with a sleepy start", track: "nap", maths: true, onClick: () => napStart(0, 0) });
    }
    actions.push({ label: "Settings", track: "settings", onClick: () => showSettings(showTitle) });
    showOverlay({
        title: "Whisker Trap",
        logo: true,
        text: (progress.best > 0
            ? `Push the crates to box in the cats. Best score: ${progress.best}. Levels cleared: ${progress.cleared}.`
            : "Push the crates to box in the cats. When a cat is trapped, tap Cheese spell to turn it into cheese.") + (todayLine() ? ` ${todayLine()}` : ""),
        actions,
        body: furPicker(),
    });
}
/** Games Hub: mouse colours. A new one needs a right maths answer the first time; locked ones say how to unlock them. */
function furPicker() {
    const box = document.createElement("div");
    box.className = "furs";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Mouse colour");
    for (const name of Object.keys(FURS)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "fur" + (progress.fur === name ? " on" : "");
        const f = FURS[name];
        b.style.background = f ? f[0] : "#d9d3e6";
        b.style.borderColor = progress.fur === name ? "" : f ? f[1] : "#a99fc0";
        const open = progress.cleared >= FUR_UNLOCK[name];
        const tried = progress.tried.includes(name);
        b.disabled = !open;
        b.textContent = open ? (tried ? "" : "✨") : "🔒";
        b.title = open ? FUR_NAME[name] : `${FUR_NAME[name]}: clear ${FUR_UNLOCK[name]} levels`;
        b.setAttribute("aria-label", b.title + (open && !tried ? " (new: answer a maths question to try it)" : ""));
        b.setAttribute("aria-pressed", String(progress.fur === name));
        b.addEventListener("click", () => {
            sound.unlock();
            sound.play("click");
            const pick = () => {
                progress.fur = name;
                setFur(name);
                saveProgress(false);
                showTitle();
            };
            if (tried)
                return pick();
            b.disabled = true;
            void ask("wear", { name: FUR_NAME[name] }).then((ok) => {
                if (ok) {
                    progress.tried = [...new Set([...progress.tried, name])];
                    pick();
                }
                else
                    showTitle();
            });
        });
        box.append(b);
    }
    return box;
}
/** Games Hub: a sleepy start (a right maths answer): the cats move at half speed for the first seconds. */
function napStart(levelIndex, score) {
    if (blockedToday(levelIndex))
        return showLockedToday();
    void ask("nap").then((ok) => startLevel(levelIndex, score, "nap", ok));
}
function startLevel(levelIndex, score, source, nap = false) {
    if (blockedToday(levelIndex)) {
        showLockedToday();
        return;
    }
    napLeft = nap ? NAP_MS() : 0;
    lifeAsked = false;
    bonusTaken = false;
    spellLater = new Set();
    spellWait = null;
    state = newGame(levelIndex, score);
    finishing = false;
    layout();
    renderer.play(state.events, performance.now(), state.catInterval);
    hudKey = "";
    updateHud();
    hideOverlay();
    screen = "playing";
    sound.play("meow");
}
/** The day's new levels are used up: say so, and offer a replay or the title. */
function showLockedToday() {
    screen = "locked";
    input.releaseAll();
    showOverlay({
        title: "Come back tomorrow",
        text: todayLine(),
        actions: [
            { label: "Replay level 1", track: "replay_level_1", primary: true, onClick: () => startLevel(0, 0, "replay") },
            { label: "Back to title", track: "back_to_title", onClick: showTitle },
        ],
    });
}
function pause() {
    if (screen !== "playing")
        return;
    screen = "paused";
    input.releaseAll();
    showOverlay({
        title: "Paused",
        actions: [
            { label: "Keep playing", track: "keep_playing", primary: true, onClick: resume },
            { label: "Start this level again", track: "restart_level", onClick: () => startLevel(state.levelIndex, state.score, "restart") },
            { label: "Settings", track: "settings", onClick: () => showSettings(pauseAgain) },
            {
                label: "Back to title",
                track: "back_to_title",
                onClick: () => {
                    showTitle();
                },
            },
        ],
    });
}
function pauseAgain() {
    screen = "playing";
    pause();
}
function resume() {
    hideOverlay();
    screen = "playing";
    last = performance.now();
}
/** Is there a trapped cat the pop-up hasn't been put away for? A cat that gets out is forgotten, so trapping it again counts. */
function spellDue() {
    const asleep = state.cats.filter((c) => c.asleep).map((c) => c.id);
    spellLater = new Set(asleep.filter((id) => spellLater.has(id)));
    return canSpell() && asleep.some((id) => !spellLater.has(id));
}
/** The cheese spell, big in the middle of the screen. The game waits while it's open. */
function showSpellCard() {
    const count = state.cats.filter((c) => c.asleep).length;
    screen = "spell";
    spellWait = null;
    input.releaseAll();
    showOverlay({
        title: count === 1 ? "Cat trapped!" : `${count} cats trapped!`,
        spell: true,
        actions: [
            { label: "🧀 Cheese spell", track: "cheese_spell", offer: true, onClick: castSpell },
            { label: "Not yet", track: "spell_later", onClick: spellNotYet },
        ],
    });
}
function spellNotYet() {
    spellLater = new Set(state.cats.filter((c) => c.asleep).map((c) => c.id));
    resume();
    updateHud();
}
function castSpell() {
    // The cats wait while the question is open.
    hideOverlay();
    screen = "asking";
    input.releaseAll();
    void ask("cheese").then((ok) => {
        if (screen !== "asking")
            return;
        screen = "playing";
        last = performance.now();
        spellLater = new Set();
        spellWait = ok ? null : SPELL_RETRY_MS;
        if (ok)
            apply(cheeseCats(state), last);
    });
}
function showSettings(back) {
    const body = document.createElement("div");
    body.className = "settings";
    const group = (label, key, options, get, set) => {
        const row = document.createElement("div");
        row.className = "setting";
        row.setAttribute("role", "group");
        const name = document.createElement("p");
        name.className = "setting-name";
        name.textContent = label;
        name.id = `setting-${label.toLowerCase().replaceAll(" ", "-")}`;
        row.setAttribute("aria-labelledby", name.id);
        row.append(name);
        const choices = document.createElement("div");
        choices.className = "choices";
        for (const [value, text] of options) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "choice";
            b.textContent = text;
            const sync = () => b.setAttribute("aria-pressed", String(get() === value));
            sync();
            b.addEventListener("click", () => {
                set(value);
                saveSettings(settings);
                applySettings();
                choices.querySelectorAll(".choice").forEach((c) => c.dispatchEvent(new Event("sync")));
                sound.unlock();
                sound.play("click");
            });
            b.addEventListener("sync", sync);
            choices.append(b);
        }
        row.append(choices);
        body.append(row);
    };
    group("Cat speed", "cat_speed", [["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"]], () => settings.speed, (v) => (settings.speed = v));
    group("Arrow buttons", "arrow_buttons", [[true, "On"], [false, "Off"]], () => settings.dpad, (v) => (settings.dpad = v));
    group("Swipe to move", "swipe", [[true, "On"], [false, "Off"]], () => settings.swipe, (v) => (settings.swipe = v));
    group("Buttons on the", "buttons_side", [["left", "Left"], ["right", "Right"]], () => settings.dpadSide, (v) => (settings.dpadSide = v));
    group("Sound", "sound", [[true, "On"], [false, "Off"]], () => settings.sound, (v) => (settings.sound = v));
    showOverlay({ title: "Settings", body, actions: [{ label: "Done", track: "settings_done", primary: true, onClick: back }] });
}
/** A setting's value as reported: on or off for switches, its own name otherwise. */
function settingValue(value) {
    if (value === true)
        return "on";
    if (value === false)
        return "off";
    return value;
}
function applySettings() {
    input.dpadEnabled = settings.dpad;
    input.swipeEnabled = settings.swipe;
    sound.enabled = settings.sound && !HUB.muted;
    state = { ...state, catInterval: catInterval() };
    layout();
}
// ---- Play ----
function apply(next, now) {
    state = next;
    if (next.events.length > 0) {
        renderer.play(next.events, now, next.catInterval);
        for (const e of next.events)
            playSound(e);
    }
    updateHud();
    if (screen !== "playing")
        return;
    if (state.phase === "level-clear") {
        screen = "level-clear";
        input.releaseAll();
        napLeft = 0;
        const levelIndex = state.levelIndex;
        const isLast = levelIndex === LEVELS.length - 1;
        if (isNewLevel(levelIndex)) {
            progress.day = { date: today(), n: (progress.day.date === today() ? progress.day.n : 0) + 1 };
        }
        if (isLast)
            progress.finished = true;
        progress.level = isLast ? 0 : Math.max(progress.level, levelIndex + 1);
        progress.best = Math.max(progress.best, state.score);
        progress.cleared += 1;
        saveProgress(true);
        window.setTimeout(showCleared, 1800);
    }
    else if (state.phase === "game-over") {
        if (!lifeAsked) {
            // Games Hub: one extra life a level for a right maths answer.
            lifeAsked = true;
            screen = "asking";
            input.releaseAll();
            void ask("life").then((ok) => {
                if (screen !== "asking")
                    return;
                if (ok) {
                    screen = "playing";
                    last = performance.now();
                    apply(revive(state), last);
                }
                else {
                    screen = "playing";
                    apply(state, performance.now());
                }
            });
            return;
        }
        screen = "game-over";
        input.releaseAll();
        napLeft = 0;
        progress.best = Math.max(progress.best, state.score);
        saveProgress(true);
        showOverlay({
            title: "Out of lives",
            text: `The cats won this time. Level ${state.levelIndex + 1} starts again with three lives.`,
            actions: [
                { label: "Try again", track: "try_again", primary: true, onClick: () => startLevel(state.levelIndex, 0, "retry") },
                { label: "😴 Try again with a sleepy start", track: "nap", maths: true, onClick: () => napStart(state.levelIndex, 0) },
                { label: "Back to title", track: "back_to_title", onClick: showTitle },
            ],
        });
    }
}
/** The level-cleared card, with the cheese bonus (a right maths answer, once a level) until it's taken. */
function showCleared() {
    if (screen !== "level-clear")
        return;
    const levelIndex = state.levelIndex;
    const score = state.score;
    const breakdown = `Level bonus: ${LEVEL_BONUS}.${bonusTaken ? ` Cheese bonus: ${BONUS()}.` : ""}`;
    const isLast = levelIndex === LEVELS.length - 1;
    const bonus = bonusTaken ? [] : [{
            label: `🧀 Cheese bonus: +${BONUS()} points!`, track: "bonus", maths: true, offer: true,
            onClick: () => {
                bonusTaken = true;
                void ask("bonus").then((ok) => {
                    if (ok) {
                        state = { ...state, score: state.score + BONUS(), events: [] };
                        progress.best = Math.max(progress.best, state.score);
                        saveProgress(true);
                        updateHud();
                    }
                    showCleared();
                });
            },
        }];
    showOverlay(isLast
        ? {
            title: "You cleared every level!",
            text: `${breakdown} Final score: ${score}. Best so far: ${progress.best}.`,
            actions: [...bonus, { label: "Play again from level 1", track: "play_again", primary: true, onClick: () => startLevel(0, 0, "replay") }],
        }
        : {
            title: `Level ${levelIndex + 1} cleared`,
            text: `${breakdown} Score: ${score}.${blockedToday(levelIndex + 1) ? ` ${todayLine()}` : ""}`,
            actions: blockedToday(levelIndex + 1) ? [...bonus, { label: "Back to title", track: "back_to_title", primary: true, onClick: showTitle }] : [
                ...bonus,
                { label: `Play level ${levelIndex + 2}`, track: "next_level", primary: true, onClick: () => startLevel(levelIndex + 1, state.score, "next") },
                { label: `😴 Level ${levelIndex + 2} with a sleepy start`, track: "nap", maths: true, onClick: () => napStart(levelIndex + 1, state.score) },
            ],
        });
}
function playSound(e) {
    switch (e.type) {
        case "step":
            sound.play("step");
            break;
        case "push":
            sound.play("push");
            break;
        case "bump": {
            sound.play("bump");
            const h = heat(state);
            if (h > 0)
                sound.play("strain", 1 + h * 1.2);
            break;
        }
        case "cat-asleep":
            sound.play("asleep");
            break;
        case "cheese":
            sound.play("cheese");
            break;
        case "eat":
            sound.play("eat");
            break;
        case "caught":
            sound.play("caught");
            break;
        case "overheat":
            sound.play("overheat");
            break;
        case "wave":
            sound.play("meow");
            break;
        case "level-clear":
            sound.play("clear");
            break;
        case "game-over":
            sound.play("over");
            break;
        default:
            break;
    }
}
const input = new Input({
    onMove(dir) {
        if (screen !== "playing")
            return;
        facing = dir;
        sound.unlock();
        apply(move(state, dir), performance.now());
    },
    onPause() {
        if (screen === "playing")
            pause();
        else if (screen === "paused")
            resume();
        else if (screen === "spell")
            spellNotYet();
    },
}, $("dpad"), boardArea);
input.dpadEnabled = settings.dpad;
input.swipeEnabled = settings.swipe;
cheeseBtn.addEventListener("click", () => {
    if (screen !== "playing" || !anyTrapped())
        return;
    sound.unlock();
    sound.play("click");
    castSpell();
});
finishBtn.addEventListener("click", () => {
    if (screen !== "playing")
        return;
    finishing = true;
    apply(finishLevel(state), performance.now());
});
$("pause-btn").addEventListener("click", () => {
    sound.unlock();
    pause();
});
document.addEventListener("visibilitychange", () => {
    if (document.hidden)
        pause();
});
let last = performance.now();
function frame(now) {
    const dt = Math.min(100, now - last);
    last = now;
    if (screen === "playing") {
        if (napLeft > 0) {
            napLeft -= dt;
            if (napLeft <= 0)
                state = { ...state, catInterval: catInterval() };
        }
        apply(tick(state, dt), now);
        if (screen === "playing" && spellDue()) {
            spellWait = (spellWait ?? SPELL_WAIT_MS) - dt;
            if (spellWait <= 0)
                showSpellCard();
        }
        else
            spellWait = null;
    }
    renderer.draw(state, now, facing);
    requestAnimationFrame(frame);
}
// Games Hub: start once the hub has sent the pupil's save (straight away when opened on its own).
ready(() => {
    readProgress();
    HUB.onMute = () => (sound.enabled = settings.sound && !HUB.muted);
    sound.enabled = settings.sound && !HUB.muted;
    state = newGame(progress.level, 0);
    layout();
    updateHud();
    showTitle();
    requestAnimationFrame(frame);
});
// Games Hub: lets browser checks read and set the game (only with ?harness=1 in its or the hub page's address).
const harness = () => {
    try {
        return new URLSearchParams(location.search).has("harness") || new URLSearchParams(window.parent.location.search).has("harness");
    }
    catch {
        return false;
    }
};
if (harness()) {
    Object.assign(window, {
        __whisker: {
            get state() { return state; },
            set state(s) { state = s; },
            get screen() { return screen; },
            get progress() { return progress; },
        },
    });
}
