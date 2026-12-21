import { PROPS } from "./game/props.js";
import { PROP_ART } from "./props-art.js";
import { SWEAT_CYCLE_MS, drawSweat } from "./sweat.js";
/** Sprites are 16 by 16 art pixels, drawn at a whole number of device pixels per art pixel. */
export const SPRITE_PX = 16;
export const PALETTE = {
    k: "#2b1b3a", // outline, plum ink
    e: "#2b1b3a", // eyes
    g: "#d9d3e6", // mouse fur
    G: "#a99fc0", // mouse shade
    p: "#ff9fb2", // pink: ears, nose, tail
    w: "#f4f1fa", // white: highlight, cat belly
    c: "#474158", // cat fur, black with a plum tint so the outline still shows
    u: "#6c6584", // cat fur sheen
    i: "#2f2a3c", // cat fur shade
    C: "#6d7697", // cat stripes and shade
    r: "#ff9fb2", // cat ear and nose
    y: "#c9f27a", // cat eyes
    Y: "#e0a92a", // cheese shade
    o: "#d18f17", // cheese holes
    q: "#ffd45c", // cheese
    h: "#f2c27a", // crate highlight
    H: "#d99a55", // crate plank
    d: "#a8692f", // crate gap
    D: "#7d4a22", // crate shade
    n: "#5a3a1e", // crate nail
    s: "#7486b8", // wall highlight
    S: "#4a5a8c", // wall stone
    m: "#33406a", // wall mortar
    f: "#f6ead0", // cream: fridge, radio cloth, plates
    F: "#d6c39e", // cream shade
    j: "#9fd8e6", // glass and screens
    J: "#5f93ad", // glass shade
    b: "#4fb3a9", // teal upholstery and pots
    B: "#2f7f7a", // teal shade
    v: "#f48ca3", // pink sofa
    V: "#c95f7c", // pink shade
    z: "#e3e9f0", // chrome
    Z: "#8d9bb0", // chrome shade
    l: "#6dbb5e", // leaves
    L: "#3f8048", // leaf shade
    x: "#e2554f", // red
    X: "#a8323a", // red shade
    "~": "rgb(43 27 58 / 0.22)", // soft shadow on the floor
};
export const ART = {
    mouse: [
        "................",
        "....kkk..kkk....",
        "...kgppk.kgppk..",
        "...kgppk.kgppk..",
        "....kggggggggk..",
        "...kggggggggggk.",
        "...kgggggwegggk.",
        "..kggggggeeggggk",
        ".kgggggggggggggp",
        ".kggggggggggggk.",
        ".kgggggggggggk..",
        "pkGgggggggggGk..",
        "p.kGGGGGGGGGk...",
        "p..kpk...kpk....",
        ".pp.............",
        "................",
    ],
    cat: [
        "................",
        "........k.....k.",
        ".kk....krk...krk",
        "kkc....kuccwccuk",
        "kc.....kcyywyyck",
        "kc.....kcyeweyck",
        "kc.....kcwwrwwck",
        "kc......kwwwwwk.",
        "kckkkkkkkwwwwwk.",
        "kckuuuuuuwwwwwck",
        ".kkcccccccwwwcck",
        "..kccccccccwccck",
        "..kiiiiiiiiiiiik",
        ".kck.kck.kck.kck",
        ".kwk.kwk.kwk.kwk",
        "................",
    ],
    /** The cat mid-stride, shown halfway through each step. */
    catStep: [
        "................",
        "........k.....k.",
        ".kk....krk...krk",
        "kkc....kuccwccuk",
        "kc.....kcyywyyck",
        "kc.....kcyeweyck",
        "kc.....kcwwrwwck",
        "kc......kwwwwwk.",
        "kckkkkkkkwwwwwk.",
        "kckuuuuuuwwwwwck",
        ".kkcccccccwwwcck",
        "..kccccccccwccck",
        "..kiiiiiiiiiiiik",
        "...kckck.kckck..",
        "...kwkwk.kwkwk..",
        "................",
    ],
    catAsleep: [
        "................",
        "................",
        "................",
        "................",
        ".........k...k..",
        "........kck.kck.",
        "....kkkkcrckcrck",
        "..kkcCcCCccccckk",
        ".kccCcccccccccck",
        "kcccccccceeceeck",
        "kCcCcccccccrccck",
        "kCCccccccccccck.",
        "kCkkkkkkkkkkkk..",
        "kCcCCcCCcCCwwk..",
        ".kkkkkkkkkkkk...",
        "................",
    ],
    cheese: [
        "................",
        "................",
        "................",
        "................",
        "............kk..",
        "..........kkqqk.",
        "........kkqqqqk.",
        "......kkqqqoqqk.",
        "....kkqqqqqqqqk.",
        "..kkqqqqqqqqqqk.",
        ".kqqqqqoqqqqqqk.",
        ".kqqqqqqqqqoqqk.",
        ".kqqoqqqqqqqqqk.",
        ".kYYYYYYYoYYYYk.",
        "..kkkkkkkkkkkk..",
        "................",
    ],
    block: [
        ".kkkkkkkkkkkkkk.",
        "khhhhhhhhhhhhhhk",
        "khnHHHHHHHHHHndk",
        "khHHHHHHHHHHHHdk",
        "kdddddddddddddDk",
        "khHHHHHHHHHHHHdk",
        "khHHHHHHHHHHHHdk",
        "khHHHHHHHHHHHHdk",
        "kdddddddddddddDk",
        "khHHHHHHHHHHHHdk",
        "khHHHHHHHHHHHHdk",
        "khHHHHHHHHHHHHdk",
        "kdddddddddddddDk",
        "khnHHHHHHHHHHndk",
        "kDDDDDDDDDDDDDDk",
        ".kkkkkkkkkkkkkk.",
    ],
    wall: [
        "sssssssmsssssssm",
        "SSSSSSSmSSSSSSSm",
        "SSSSSSSmSSSSSSSm",
        "SSSSSSSmSSSSSSSm",
        "SSSSSSSmSSSSSSSm",
        "SSSSSSSmSSSSSSSm",
        "SSSSSSSmSSSSSSSm",
        "mmmmmmmmmmmmmmmm",
        "sssmsssssssmssss",
        "SSSmSSSSSSSmSSSS",
        "SSSmSSSSSSSmSSSS",
        "SSSmSSSSSSSmSSSS",
        "SSSmSSSSSSSmSSSS",
        "SSSmSSSSSSSmSSSS",
        "SSSmSSSSSSSmSSSS",
        "mmmmmmmmmmmmmmmm",
    ],
};
const cache = new Map();
/** A sprite as a canvas, drawn once. `colours` replaces palette entries, for the walls of each theme. */
function sprite(name, colours = {}, key = name) {
    let c = cache.get(key);
    if (c)
        return c;
    const rows = ART[name] ?? PROP_ART[name];
    c = document.createElement("canvas");
    c.width = rows[0].length;
    c.height = rows.length;
    const ctx = c.getContext("2d");
    rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
            if (ch === ".")
                return;
            ctx.fillStyle = colours[ch] ?? PALETTE[ch];
            ctx.fillRect(x, y, 1, 1);
        });
    });
    cache.set(key, c);
    return c;
}
/** The theme's floor, the same for a cell every frame: checks, or a basketweave of short boards. */
export function drawFloor(ctx, x, y, cell, gx, gy, theme) {
    const u = cell / SPRITE_PX;
    const odd = (gx + gy) % 2 === 1;
    ctx.fillStyle = odd ? theme.floorB : theme.floorA;
    ctx.fillRect(x, y, cell, cell);
    if (theme.pattern === "weave") {
        // Three boards a tile, running across on even tiles and down on odd ones.
        ctx.fillStyle = theme.seam;
        for (const at of [5, 10]) {
            if (odd)
                ctx.fillRect(x + at * u, y, u, cell);
            else
                ctx.fillRect(x, y + at * u, cell, u);
        }
        ctx.fillRect(x, y + cell - u, cell, u);
        ctx.fillRect(x + cell - u, y, u, cell);
    }
    ctx.fillStyle = theme.fleck;
    let h = (gx * 73856093) ^ (gy * 19349663);
    for (let i = 0; i < 3; i++) {
        h = (h * 1103515245 + 12345) & 0x7fffffff;
        const fx = h % 14;
        const fy = (h >> 8) % 14;
        ctx.fillRect(x + (fx + 1) * u, y + (fy + 1) * u, u, u);
    }
}
export function drawWall(ctx, x, y, cell, theme) {
    ctx.drawImage(sprite("wall", theme.wall, `wall:${theme.name}`), x, y, cell, cell);
}
/** Furniture fills its cells exactly; `cell` is the size of one cell. */
export function drawProp(ctx, p, cell) {
    const { w, h } = PROPS[p.kind];
    ctx.drawImage(sprite(p.kind), p.x * cell, p.y * cell, w * cell, h * cell);
}
export function drawBlock(ctx, x, y, cell) {
    ctx.drawImage(sprite("block"), x, y, cell, cell);
}
function drawScaled(ctx, img, x, y, cell, sx, sy, flip = false) {
    ctx.save();
    // Scale about the bottom centre, so things grow up from the floor.
    ctx.translate(x + cell / 2, y + cell);
    ctx.scale(flip ? -sx : sx, sy);
    ctx.drawImage(img, -cell / 2, -cell, cell, cell);
    ctx.restore();
}
export function drawCheese(ctx, x, y, cell, scale) {
    drawScaled(ctx, sprite("cheese"), x, y, cell, scale, scale);
}
/**
 * The two cats' coats, alternating by cat: a black cat, and a black-and-white tuxedo. Both share the same
 * art; the black cat's white patches (`w`) are fur-coloured.
 */
const COATS = [
    { w: PALETTE.c, C: PALETTE.u },
    { C: PALETTE.u },
];
export function drawCat(ctx, x, y, cell, asleep, now, scale, id, still, facing = "right", stepping = false) {
    const u = cell / SPRITE_PX;
    const coat = id % COATS.length;
    if (asleep) {
        const breathe = still ? 1 : 1 + 0.04 * Math.sin(now / 500 + id);
        drawScaled(ctx, sprite("catAsleep", COATS[coat], `catAsleep:${coat}`), x, y, cell, scale, scale * breathe);
        const t = still ? 0.5 : ((now / 1400 + id * 0.37) % 1);
        ctx.globalAlpha = still ? 1 : Math.sin(t * Math.PI);
        ctx.font = `900 ${Math.round(cell * 0.42)}px ui-rounded, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = Math.max(2, u * 1.5);
        ctx.strokeStyle = "#2b1b3a";
        ctx.fillStyle = "#fff6e0";
        const zx = x + cell * (0.7 + t * 0.15);
        const zy = y + cell * (0.35 - t * 0.3);
        ctx.strokeText("z", zx, zy);
        ctx.fillText("z", zx, zy);
        ctx.globalAlpha = 1;
        return;
    }
    // Standing still, a one-art-pixel hop every so often, out of step between cats. The art leaves its
    // top row empty, so the hop stays inside the cell.
    const hop = still || stepping ? 0 : Math.sin(now / 160 + id * 2) > 0.6 ? u : 0;
    const name = stepping ? "catStep" : "cat";
    drawScaled(ctx, sprite(name, COATS[coat], `${name}:${coat}`), x, y - hop, cell, scale, scale, facing === "left");
}
let lastFacing = "right";
/** Heat is drawn in this many steps, so each step's sprite is made once. */
const HEAT_STEPS = 12;
const mix = (a, b, t) => {
    const ch = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return `#${[0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, "0")).join("")}`;
};
/** The mouse sprite flushed by `heat` (0 to 1): fur and shade turn red, and near the end the pink deepens. */
/** Games Hub: the mouse's fur colours (fur, shade), picked on the title card. Grey is the original. */
export const FURS = {
    grey: null,
    brown: ["#b08560", "#7f5a3c"],
    white: ["#f6f3ee", "#cfc6bb"],
    gold: ["#f2c14e", "#c48f1f"],
    pink: ["#f7a8c4", "#d0759a"],
    blue: ["#9cc7f2", "#5f8fc4"],
    mint: ["#a6e3c4", "#62ad8a"],
    black: ["#4a4458", "#2d2938"],
};
let fur = "grey";
/** Games Hub: the chosen fur's colours [fur, shade] (for the 3D board). */
export function furColours() {
    const f = FURS[fur];
    return f ? f : [PALETTE.g, PALETTE.G];
}
export function setFur(name) {
    fur = FURS[name] !== undefined ? name : "grey";
}
function mouseSprite(heat) {
    const step = Math.round(Math.min(1, Math.max(0, heat)) * HEAT_STEPS);
    const f = FURS[fur];
    const g = f ? f[0] : PALETTE.g, G = f ? f[1] : PALETTE.G;
    if (step === 0)
        return f ? sprite("mouse", { g, G }, `mouse:${fur}`) : sprite("mouse");
    const t = step / HEAT_STEPS;
    const colours = { g: mix(g, "#ff6a55", t), G: mix(G, "#c8323a", t), p: mix(PALETTE.p, "#ff4f6d", t * t) };
    return sprite("mouse", colours, `mouse:${fur}:heat${step}`);
}
/** Steam puffs over a straining mouse, in art pixels from its cell's top-left: more as it heats up. */
const STEAM = [[[6, -1]], [[5, -1], [10, -3]], [[4, -1], [9, -3], [12, 0]]];
/** Where the mouse's sweat drop starts, in art pixels: on the back of its head. */
const MOUSE_SWEAT = { x: 0, y: 2 };
/** Where a cat's starts: on the top of its head by the ear, from where it slides down past the cheek. */
export const CAT_SWEAT = { x: 13, y: -1 };
/** Steam rising off the mouse and a sweat drop beside its head, once it has started to turn red. */
function drawStrain(ctx, x, y, cell, heat, now, still) {
    if (heat < 0.3)
        return;
    const u = cell / SPRITE_PX;
    const flip = lastFacing === "left";
    const px = (ax, ay, w, h, colour) => {
        ctx.fillStyle = colour;
        ctx.fillRect(x + (flip ? SPRITE_PX - ax - w : ax) * u, y + ay * u, w * u, h * u);
    };
    const puffs = STEAM[heat < 0.6 ? 0 : heat < 0.9 ? 1 : 2];
    puffs.forEach(([ax, ay], i) => {
        // Each puff drifts up a pixel at a time, then starts again, out of step with the others.
        const rise = still ? 0 : Math.floor(now / 180 + i * 1.3) % 3;
        px(ax, ay - rise, 3, 3, PALETTE.k);
        px(ax, ay - rise, 2, 2, PALETTE.w);
    });
    drawSweat(ctx, x, y, cell, MOUSE_SWEAT.x, MOUSE_SWEAT.y, flip, now / SWEAT_CYCLE_MS, still);
}
/**
 * `stride` runs 0 to 1 to 0 over a step: the mouse hops and stretches. `heat` (0 to 1) is how red it has gone
 * from pushing against something that won't move.
 */
export function drawMouse(ctx, x, y, cell, facing, stride, heat = 0, now = 0, reducedMotion = true) {
    if (facing === "left" || facing === "right")
        lastFacing = facing;
    const lift = stride * cell * 0.14;
    drawScaled(ctx, mouseSprite(heat), x, y - lift, cell, 1 + stride * 0.06, 1 - stride * 0.04, lastFacing === "left");
    drawStrain(ctx, x, y - lift, cell, heat, now, reducedMotion);
}
/** The mouse turned by `angle` radians about its middle at (`cx`, `cy`), for the explosions. */
export function drawMouseSpinning(ctx, cx, cy, cell, angle, heat = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    if (lastFacing === "left")
        ctx.scale(-1, 1);
    ctx.drawImage(mouseSprite(heat), -cell / 2, -cell / 2, cell, cell);
    ctx.restore();
}
