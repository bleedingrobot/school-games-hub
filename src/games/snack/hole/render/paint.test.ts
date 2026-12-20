import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { BUILDERS } from './props';
import { facadeAttributes, groundKind, propMaterialOf } from './paint';

const kind = (map: Parameters<typeof groundKind>[0], hex: string) => groundKind(map, new THREE.Color(hex));

describe('painted detail rules', () => {
  it('sorts each map’s ground colours into its texture slots', () => {
    // Suburb: 1 grass, 2 road, 3 pavement; water and road markings stay plain.
    expect([kind('suburb', '#8ed36b'), kind('suburb', '#5d626b'), kind('suburb', '#dcd6c8'), kind('suburb', '#5cb8e6'), kind('suburb', '#f6f1dc')]).toEqual([1, 2, 3, 0, 0]);
    // Farm: 1 grass, 2 wheat, 3 dirt.
    expect([kind('farm', '#9cd46c'), kind('farm', '#e8cf6a'), kind('farm', '#8b6b45'), kind('farm', '#b8925f'), kind('farm', '#d9c79a'), kind('farm', '#5cb8e6')]).toEqual([1, 2, 3, 3, 3, 0]);
    // Downtown: 1 grass, 2 road, 3 plaza.
    expect([kind('downtown', '#7fcf60'), kind('downtown', '#555a63'), kind('downtown', '#e4dfd2'), kind('downtown', '#bdb9ae'), kind('downtown', '#f2d24b')]).toEqual([1, 2, 3, 3, 0]);
    // Harbor: 1 road, 2 dock, 3 piers; water and the yellow quay edge stay plain.
    expect([kind('harbor', '#575c64'), kind('harbor', '#d2ccbd'), kind('harbor', '#a8743f'), kind('harbor', '#4aa0d8'), kind('harbor', '#f5c542')]).toEqual([1, 2, 3, 0, 0]);
    // Airport: 1 grass, 2 road and runway, 3 apron.
    expect([kind('airport', '#9fd06e'), kind('airport', '#4b4f57'), kind('airport', '#bfc3c8'), kind('airport', '#e2ddd1'), kind('airport', '#f4f4f4')]).toEqual([1, 2, 3, 3, 0]);
    // Spaceport: 1 grass, 2 sand, 3 concrete; the sea stays plain.
    expect([kind('spaceport', '#a9c97a'), kind('spaceport', '#e8d7a2'), kind('spaceport', '#d6ccb4'), kind('spaceport', '#c9c8c2'), kind('spaceport', '#55585e'), kind('spaceport', '#3d8ed6')]).toEqual([1, 2, 2, 3, 3, 0]);
    // Moon: 1 plates, 2 dust; the yellow pad rings stay plain.
    expect([kind('moon', '#c9cbd2'), kind('moon', '#6e6f76'), kind('moon', '#a5a6ac'), kind('moon', '#8f9097'), kind('moon', '#f5c542')]).toEqual([1, 1, 2, 2, 0]);
  });

  const slots = (type: string) => {
    const g = BUILDERS[type]();
    facadeAttributes(g, type);
    const f = g.getAttribute('facade');
    const out = new Set<number>();
    for (let i = 0; i < f.count; i++) out.add(f.getX(i));
    return [...out].sort();
  };

  it('finds walls and roofs on the painted buildings', () => {
    for (const t of ['house', 'house2', 'barn', 'farmhouse', 'apartment', 'office', 'skyscraper', 'megatower', 'warehouse', 'container', 'terminal', 'hangar', 'rockethall', 'missioncontrol', 'moonbase']) {
      expect(slots(t), t).toEqual([0, 1, 2]);
    }
    expect(slots('controltower')).toEqual([0, 1]);
    // Not a building: nothing marked.
    expect(slots('tree')).toEqual([0]);
  });

  it('gives prop parts their shared materials', () => {
    expect(propMaterialOf('tree', 0x5cbf4a, false, 4)).toBe(1);
    expect(propMaterialOf('tree', 0x8a5a33, false, 2)).toBe(2);
    expect(propMaterialOf('bench', 0xa8703f, false, 0.5)).toBe(3);
    expect(propMaterialOf('bench', 0x3a3f47, false, 0.5)).toBe(0);
    expect(propMaterialOf('car', 0xe8e8e8, true, 1)).toBe(4);
    expect(propMaterialOf('car', 0x7ec8f0, false, 1.5)).toBe(0);
    expect(propMaterialOf('car', 0x22252b, false, 0.7)).toBe(0);
    expect(propMaterialOf('statue', 0xd6d0c4, false, 1.2)).toBe(5);
    expect(propMaterialOf('statue', 0x6aa38a, false, 3)).toBe(0);
    expect(propMaterialOf('person', 0x2a3f6e, false, 0.82)).toBe(6);
    expect(propMaterialOf('person', 0xf2c49b, false, 1.72)).toBe(0);
    expect(propMaterialOf('pilot', 0x2a3f6e, false, 1.82)).toBe(0);
    expect(propMaterialOf('dog', 0xffffff, true, 0.5)).toBe(0);
  });
});
