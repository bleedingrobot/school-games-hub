/** Milliseconds between cat moves for each speed. */
export const CAT_INTERVAL = { slow: 900, normal: 650, fast: 420 };
const SETTINGS_KEY = "whisker-trap.settings";
const PROGRESS_KEY = "whisker-trap.progress";
const DEFAULT_SETTINGS = { speed: "slow", dpad: true, swipe: true, dpadSide: "right", sound: true };
const DEFAULT_PROGRESS = { level: 0, best: 0 };
function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw)
            return { ...fallback };
        const parsed = JSON.parse(raw);
        return { ...fallback, ...parsed };
    }
    catch {
        return { ...fallback };
    }
}
function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        // Storage can be full or blocked (private browsing); the game still plays, it just won't remember.
    }
}
export const loadSettings = () => load(SETTINGS_KEY, DEFAULT_SETTINGS);
export const saveSettings = (s) => save(SETTINGS_KEY, s);
export const loadProgress = () => load(PROGRESS_KEY, DEFAULT_PROGRESS);
export const saveProgress = (p) => save(PROGRESS_KEY, p);
