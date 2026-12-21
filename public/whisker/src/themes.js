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
    // Games Hub: more rooms for levels 7 to 15.
    {
        name: "lavender tile",
        floorA: "#d9cdef",
        floorB: "#c8b8e6",
        fleck: "#ece4f8",
        seam: "#b3a1d6",
        pattern: "checks",
        wall: { s: "#e0a96d", S: "#b9783f", m: "#7a4a26" },
    },
    {
        name: "honey planks",
        floorA: "#f2d49b",
        floorB: "#e6c283",
        fleck: "#fbe7bf",
        seam: "#d1a965",
        pattern: "weave",
        wall: { s: "#8c9bd0", S: "#5d6aa3", m: "#3b4473" },
    },
    {
        name: "seafoam checker",
        floorA: "#c6efe4",
        floorB: "#a9e1d3",
        fleck: "#e2f8f2",
        seam: "#8cccbd",
        pattern: "checks",
        wall: { s: "#e88fa3", S: "#bd5f78", m: "#803a50" },
    },
    {
        name: "peach weave",
        floorA: "#fbd7c4",
        floorB: "#f4c2a9",
        fleck: "#fde9de",
        seam: "#e1a68a",
        pattern: "weave",
        wall: { s: "#7fb3d8", S: "#4f86ad", m: "#30587a" },
    },
    {
        name: "lemon checker",
        floorA: "#fbf1b8",
        floorB: "#f1e08e",
        fleck: "#fff8d8",
        seam: "#d9c56c",
        pattern: "checks",
        wall: { s: "#9c86c9", S: "#6f5a9e", m: "#47396b" },
    },
];
export function themeFor(levelIndex) {
    return THEMES[Math.floor(levelIndex / LEVELS_PER_THEME) % THEMES.length];
}
