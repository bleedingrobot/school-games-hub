import { describe, expect, it } from 'vitest';
import { BTN } from '../../../shared/brawl/config';
import { botMask } from '../../../shared/brawl/bot';
import { encodeInputs, newFight, resolveSuper, stepFight } from '../../../shared/brawl/engine';
import { memoryServices } from '../../../shared/brawl/memoryServices';
import { handleBrawl, type FinishReply, type StartReply } from '../../../shared/brawl/server';
import { fromServer } from './serverBackend';
import { backBlock, Hands, keyBit, TAP_STEPS } from './hands';
import { dpadBits } from './Pad';

describe('Bolt Brawlers fight loop', () => {
  it('turns keys, touch and quick taps into the rules’ input, and a fight played step by step with Super questions is the one the server replays', async () => {
    // Keys and fingers make the masks; a tap lasts a few steps even if it is let go at once; a held button stays on.
    expect(keyBit({ key: 'ArrowLeft' })).toBe(BTN.LEFT);
    expect(keyBit({ key: 'Z' })).toBe(BTN.PUNCH);
    expect(keyBit({ key: 'x' })).toBe(BTN.KICK);
    expect(keyBit({ key: 'c' })).toBe(BTN.SPECIAL);
    expect(keyBit({ key: ' ' })).toBe(BTN.SUPER);
    expect(keyBit({ key: 'q' })).toBe(0);
    // Holding back blocks only while the rival attacks.
    expect(backBlock(BTN.LEFT, 1, true)).toBe(BTN.LEFT | BTN.BLOCK);
    expect(backBlock(BTN.LEFT, 1, false)).toBe(BTN.LEFT);
    expect(backBlock(BTN.RIGHT, 1, true)).toBe(BTN.RIGHT);
    expect(backBlock(BTN.RIGHT, -1, true)).toBe(BTN.RIGHT | BTN.BLOCK);
    const hands = new Hands();
    hands.keyDown('j', BTN.PUNCH);
    hands.keyUp('j');
    const taps = Array.from({ length: TAP_STEPS + 1 }, () => hands.mask());
    expect(taps.slice(0, TAP_STEPS).every((m) => m === BTN.PUNCH)).toBe(true);
    expect(taps[TAP_STEPS]).toBe(0);
    hands.hold(1, BTN.RIGHT | BTN.UP);
    hands.hold(2, BTN.BLOCK);
    expect(hands.held).toBe(BTN.RIGHT | BTN.UP | BTN.BLOCK);
    hands.hold(1, 0);
    expect(hands.held).toBe(BTN.BLOCK);
    expect(dpadBits(0.9, -0.9)).toBe(BTN.RIGHT | BTN.UP);
    expect(dpadBits(0, 0)).toBe(0);

    // Play rival 1 as FightScreen does: record each mask, pause at a Super, ask the server, resolve, go on.
    let clock = Date.UTC(2026, 11, 20, 0, 0);
    const services = memoryServices({ now: () => clock });
    const backend = fromServer((body) => handleBrawl(services, 'pupil', body));
    const start = (await handleBrawl(services, 'pupil', { type: 'start', rival: '1', gentle: false })).body as unknown as StartReply;
    const s = newFight(1, start.loadout, { gentle: start.gentle, maths: start.maths, firstFight: start.firstFight, seed: start.seed });
    const masks: number[] = [];
    let prev = 0;
    for (let i = 0; i < 30000 && !s.finished; i++) {
      const mask = botMask(s, prev, 0);
      prev = mask;
      masks.push(mask);
      stepFight(s, mask);
      if (s.pendingSuper) {
        const slot = s.pendingSuper.index;
        // The first Super is answered with the server's own answer (right), the rest are left wrong.
        const q = services.data.runs[0].run.questions[slot];
        const right = (await backend.answer(start.seed, slot, slot === 0 ? q.answer : q.answer + 1, 3000)).correct;
        resolveSuper(s, right);
      }
      clock += 1000 / 60;
    }
    expect(s.outcome).toBe('won');
    const done = (await backend.finish(start.seed, encodeInputs(masks))) as FinishReply;
    expect(done.outcome).toBe('won');
    expect(done.roundsWon).toBe(s.roundsWon);
    expect(done.bolts).toBe(s.boltsGot);
    expect(done.progress.rivals['1'].wins).toBe(1);
  });
});
