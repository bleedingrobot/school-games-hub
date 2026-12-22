#!/usr/bin/env node
/**
 * Packs the 3D models Saucer Snatch keeps from Hover to Abduct (IsaacSuo, MIT; farm buildings by Quaternius, CC0) into
 * src/games/saucer/ship/models/. The Halloween kit's models are left out (docs/SAUCER-PLAN.md, "Where it comes from"). Only needed if the list below
 * changes: clone github.com/IsaacSuo/hover-to-abduct, then  node scripts/saucer-models.mjs <clone>/assets/world.glb
 *
 * models.json: { name: { q, box: [min, max], parts: [[material, first triangle, triangles]] } }; models.bin: every corner (3 int16 each, times q),
 * then one sRGB colour (3 bytes) a triangle.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEEP = ['barn', 'barn_big', 'barn_small', 'barn_open', 'silo', 'silo_house', 'coop', 'fence', 'fence_picket', 'well', 'windmill', 'windmill_tower', 'water_tower',
  'chicken', 'cow', 'pig', 'sheep', 'crow', 'scarecrow', 'hay', 'farmhouse_a', 'farmhouse_b', 'car_a', 'car_b', 'car_c', 'pickup_a', 'pickup_b',
  'ufo_body', 'ufo_lights', 'ufo_dome', 'ufo_cockpit', 'ufo_stick', 'ufo_duck'];

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/games/saucer/ship/models');
const glb = readFileSync(process.argv[2]);
const jsonLen = glb.readUInt32LE(12), doc = JSON.parse(glb.subarray(20, 20 + jsonLen)), bin = glb.subarray(28 + jsonLen);
const READ = { 5121: [1, 'readUInt8', 255], 5123: [2, 'readUInt16LE', 65535], 5125: [4, 'readUInt32LE', 1], 5126: [4, 'readFloatLE', 1] };
function values(n, scaled) {
  const a = doc.accessors[n], v = doc.bufferViews[a.bufferView], [size, fn, top] = READ[a.componentType], width = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
  const out = [], stride = v.byteStride ?? size * width, at = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  for (let i = 0; i < a.count; i++) out.push(Array.from({ length: width }, (_, k) => bin[fn](at + i * stride + k * size) / (scaled ? top : 1)));
  return out;
}
const srgb = (c) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)));

const list = {}, corners = [], colours = [];
for (const name of KEEP) {
  const mesh = doc.meshes[doc.nodes.find((n) => n.name === name).mesh], parts = [], tris = [];
  for (const p of mesh.primitives) {
    const pos = values(p.attributes.POSITION), col = values(p.attributes.COLOR_0, true), idx = values(p.indices).flat();
    parts.push([doc.materials[p.material].name.split('.')[0], tris.length, idx.length / 3]);
    for (let i = 0; i < idx.length; i += 3) tris.push([[0, 1, 2].map((k) => pos[idx[i + k]]), [0, 1, 2].map((k) => srgb((col[idx[i]][k] + col[idx[i + 1]][k] + col[idx[i + 2]][k]) / 3))]);
  }
  const all = tris.flatMap((t) => t[0]), box = [Math.min, Math.max].map((f) => [0, 1, 2].map((k) => Number(all.reduce((m, v) => f(m, v[k]), all[0][k]).toFixed(3))));
  const q = Math.max(...box.flat().map(Math.abs)) / 32767, first = colours.length / 3;
  for (const [abc, rgb] of tris) { for (const v of abc) corners.push(...v.map((x) => Math.max(-32767, Math.min(32767, Math.round(x / q))))); colours.push(...rgb); }
  list[name] = { q, box, parts: parts.map(([m, at, n]) => [m, first + at, n]) };
}
writeFileSync(join(OUT, 'models.bin'), Buffer.concat([Buffer.from(Int16Array.from(corners).buffer), Buffer.from(colours)]));
writeFileSync(join(OUT, 'models.json'), `{\n${Object.entries(list).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
console.log(`${colours.length / 3} triangles`);
