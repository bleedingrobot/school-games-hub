import { describe, expect, it } from 'vitest';
import { botDecide } from '../../../shared/falcon/bot';
import { makeMask, maskTarget, newFlight, resolveCrate, stepFlight, encodeInputs } from '../../../shared/falcon/engine';
import { memoryServices } from '../../../shared/falcon/memoryServices';
import { handleFalcon, type FinishReply, type StartReply } from '../../../shared/falcon/server';
import { buildCourse, waveById } from '../../../shared/falcon/waves';
import { fromServer } from './serverBackend';
import { FINGER_OFFSET, Hands, keyDirection } from './PlayScreen';

describe('Falcon Flight play loop', () => {
  it('turns touch, keys and the bomb button into the rules’ input, and a flight played step by step with crate questions is the one the server replays', async () => {
    // A finger lifts the plane above it, keys fly it at full speed, and a bomb press lasts a few steps.
    const hands = new Hands();
    hands.down = true;
    hands.x = 4;
    hands.y = 8;
    expect(maskTarget(hands.mask({ x: 1, y: 1 }))).toMatchObject({ x: 4, y: 8, touching: true, bomb: false });
    hands.down = false;
    expect(maskTarget(hands.mask({ x: 1, y: 1 })).touching).toBe(false);
    hands.keys.add(keyDirection({ key: 'ArrowLeft' }) as 'left');
    expect(maskTarget(hands.mask({ x: 4, y: 8 }))).toMatchObject({ touching: true, x: 2.75 });
    hands.keys.clear();
    hands.pressBomb();
    expect([hands.mask({ x: 1, y: 1 }), hands.mask({ x: 1, y: 1 }), hands.mask({ x: 1, y: 1 }), hands.mask({ x: 1, y: 1 })].map((m) => maskTarget(m).bomb)).toEqual([true, true, true, false]);
    expect(FINGER_OFFSET).toBeGreaterThan(1);

    // Play wave 1 as PlayScreen does: record each mask, stop at a crate, ask the server, resolve, go on.
    let clock = Date.UTC(2026, 11, 20, 0, 0);
    const services = memoryServices({ now: () => clock });
    const backend = fromServer((body) => handleFalcon(services, 'pupil', body));
    const start = (await handleFalcon(services, 'pupil', { type: 'start', wave: '1', gentle: false })).body as unknown as StartReply;
    const course = buildCourse(waveById('1')!, false);
    const s = newFlight(course, start.loadout, { firstFlight: start.firstFlight, maths: start.maths });
    const masks: number[] = [];
    const crateRight: Array<boolean | undefined> = [];
    for (let i = 0; i < 20000 && s.outcome === 'flying'; i++) {
      const d = botDecide(course, s);
      const mask = makeMask(d.x, d.y, d.bomb, true);
      masks.push(mask);
      stepFlight(course, s, mask, { maths: start.maths, crateRight });
      if (s.pendingCrate) {
        const slot = s.pendingCrate.index;
        // The first crate is answered with the server's own answer (right), the rest are left wrong.
        const q = services.data.runs[0].run.questions[slot];
        const right = slot === 0 ? (await backend.answer(start.seed, slot, q.answer, 3000)).correct : (await backend.answer(start.seed, slot, q.answer + 1, 3000)).correct;
        crateRight[slot] = right;
        resolveCrate(course, s, right);
      }
      clock += 1000 / 60;
    }
    expect(s.outcome).toBe('cleared');
    expect(crateRight[0]).toBe(true);
    expect(crateRight.slice(1).every((r) => r === false)).toBe(true);

    const done = (await backend.finish(start.seed, encodeInputs(masks))) as FinishReply;
    expect(done.outcome).toBe('cleared');
    expect(done.stars).toBe(s.starsGot);
    expect(done.popped).toBe(s.popped);
    expect(done.crates).toEqual(s.crates);
    expect(done.progress.waves['1'].clears).toBe(1);
  });
});
