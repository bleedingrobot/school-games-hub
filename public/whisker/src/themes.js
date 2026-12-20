export const LEVELS_PER_THEME = 2;
export const THEMES = [
    {
        name: "mint linoleum",
        floorA: "#a8d5ba",
        floorB: "#93c7a8",
        fleck: "#c4e6cf",
        seam: "#83b898",
        pattern: "checks",
        wall: { s: "#7486b8", S: "#4a5a8c", m: "#33406a" },
    },
    {
        name: "sky basketweave",
        floorA: "#c3e1f0",
        floorB: "#b0d5e9",
        fleck: "#dcf0f8",
        seam: "#93bdd6",
        pattern: "weave",
        wall: { s: "#c98a6b", S: "#a3604a", m: "#6b3a2e" },
    },
    {
        name: "diner checker",
        floorA: "#f6ead0",
        floorB: "#efb7b5",
        fleck: "#fff6e6",
        seam: "#dca3a2",
        pattern: "checks",
        wall: { s: "#7fd1c7", S: "#3f9e95", m: "#26655f" },
    },
];
export function themeFor(levelIndex) {
    return THEMES[Math.floor(levelIndex / LEVELS_PER_THEME) % THEMES.length];
}
