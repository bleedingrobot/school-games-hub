import { chain, translation, scaling, rotationY, rotationZ } from "./matrix.js";
import { solid } from "./solid.js";

// The moon base's things (ours, for the hub): stars all round, craters in the dust, the dome the
// crew has tea at, and a flag.

export const MOON_PROPS = {
    stars() {
        const list = [];
        for (let i = 0; i < 70; i++) {
            const a = i * 2.399;
            const up = -4 + ((i * 7) % 23) * 0.75;
            list.push([Math.cos(a) * 30, up, Math.sin(a) * 30, 0.05 + (i % 4) * 0.03, i]);
        }
        return (p, s, time) => {
            for (const [x, y, z, r, i] of list)
                p.add(s.ball, chain(translation(x, y, z), scaling(r * (1 + Math.sin(time * 2 + i) * 0.3))), i % 5 ? "#fff7e6" : "#f2c14e", false);
            // home, a long way off
            p.add(s.ball, chain(translation(-14, 5.2, -24), scaling(2.1)), "#5d9cec", false);
            p.add(s.ball, chain(translation(-13.4, 5.6, -22.6), scaling(1.1, 0.8, 0.9)), "#6fae5a", false);
            p.add(s.ball, chain(translation(-14.6, 4.4, -22.5), scaling(0.8, 0.6, 0.7)), "#6fae5a", false);
        };
    },
    craters() {
        const list = [
            [-4.6, -1.9, 0.5],
            [1.4, -4.7, 0.62],
            [4.8, 0.2, 0.42],
            [-0.4, 5.0, 0.36],
        ];
        return (p, s) => {
            for (const [x, z, r] of list) {
                p.add(s.disc, chain(translation(x, -0.012, z), scaling(r, 0.05, r)), "#dcdeea", false);
                p.add(s.disc, chain(translation(x, -0.008, z), scaling(r * 0.78, 0.05, r * 0.78)), "#a3a6c0", false);
            }
        };
    },
    dome(world) {
        const x = 4.35;
        const z = 2.9;
        solid(world, [1.5, 0.9, 1.5], x, 0.45, z, 0.6);
        return (p, s) => {
            p.add(s.disc, chain(translation(x, 0.08, z), scaling(1.02, 0.18, 1.02)), "#8a93ad");
            p.add(s.dome, chain(translation(x, 0.14, z), scaling(0.95, 0.95, 0.95)), "#eef1ff");
            for (const a of [0, 1.2, 2.4, 3.6, 4.8])
                p.add(s.ball, chain(translation(x, 0.14, z), rotationY(a + 0.3), translation(0, 0.42, 0.84), scaling(0.15, 0.15, 0.08)), "#5d9cec", false);
            const door = chain(translation(x, 0, z), rotationY(-2.2));
            p.add(s.pill, chain(door, translation(0, 0.02, 0.8), scaling(0.5, 0.72, 0.5)), "#f2c14e");
        };
    },
    flag(world) {
        const x = -4.4;
        const z = 0.9;
        solid(world, [0.1, 1.1, 0.1], x, 0.55, z);
        return (p, s, time) => {
            const wave = Math.sin(time * 1.4) * 0.05;
            p.add(s.pill, chain(translation(x, 0, z), scaling(0.04, 1.2, 0.04)), "#fff7e6");
            p.add(s.cube, chain(translation(x + 0.27, 1.02, z), rotationZ(wave), scaling(0.5, 0.3, 0.02)), "#f78154");
            p.add(s.cube, chain(translation(x + 0.27, 1.02, z), rotationZ(wave), scaling(0.2, 0.12, 0.03)), "#f2c14e", false);
        };
    },
};
