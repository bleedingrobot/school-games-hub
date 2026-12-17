import { describe, expect, it } from 'vitest';
import { botDecide, newMemo } from '../../../shared/deepglow/bot';
import { encodeInputs, makeTap, newRun, resolveQuestion, stepRun, tapTile } from '../../../shared/deepglow/engine';
import { SKILL_1 } from '../../../shared/deepglow/config';
import { memoryServices } from '../../../shared/deepglow/memoryServices';
import { handleDeepglow, type FinishReply, type StartReply } from '../../../shared/deepglow/server';
import { buildCourse, floorById } from '../../../shared/deepglow/floors';
import { fromServer } from './serverBackend';
import { Commands, factText, keyDirection, stepTile } from './PlayScreen';

describe('Deepglow play loop', () => {
  it('turns taps, keys and skill buttons into the rules’ commands, and a run played step by step with chest and door questions is the one the server replays', async () => {
    // A newer tap replaces one still waiting; skills queue behind; each command is recorded with its step.
    const cmds = new Commands();
    cmds.push(makeTap(2, 3));
    cmds.push(makeTap(4, 5));
    cmds.push(SKILL_1);
    expect(cmds.take(7)).toBe(makeTap(4, 5));
    expect(cmds.take(8)).toBe(SKILL_1);
    expect([cmds.take(9), cmds.waiting]).toEqual([0, false]);
    expect(cmds.list).toEqual([[7, makeTap(4, 5)], [8, SKILL_1]]);
    expect(tapTile(cmds.list[0][1])).toEqual({ tx: 4, ty: 5 });

    // Keys: arrows and WASD; one step on screen is a diagonal tile step, round a wall when the straight way is blocked.
    expect(['ArrowUp', 'w', 'ArrowLeft', 'd', 'Enter'].map((key) => keyDirection({ key }))).toEqual(['up', 'up', 'left', 'right', null]);
    expect(stepTile('up', 5, 5, () => true)).toEqual({ tx: 4, ty: 4 });
    expect(stepTile('up', 5, 5, (x, y) => !(x === 4 && y === 4))).toEqual({ tx: 4, ty: 5 });
    expect(stepTile('down', 5, 5, () => false)).toBeNull();
    expect(factText(['6 × 7 = ?'], 42)).toBe('6 × 7 = 42');

    // Play floor 1 as PlayScreen does: the bot taps, each command is recorded before the step, a chest or door stops the
    // game for a question, the server marks it, and the run carries on.
    let clock = Date.UTC(2026, 11, 20, 0, 0);
    const services = memoryServices({ now: () => clock });
    const backend = fromServer((body) => handleDeepglow(services, 'pupil', body));
    const start = (await handleDeepglow(services, 'pupil', { type: 'start', floor: '1', gentle: false })).body as unknown as StartReply;
    const course = buildCourse(floorById('1')!, false);
    const s = newRun(course, start.loadout, { seed: start.seed, firstRun: start.firstRun, maths: start.maths });
    const play = new Commands();
    const memo = newMemo();
    const marks: boolean[] = [];
    for (let i = 0; i < 40000 && s.outcome === 'playing'; i++) {
      if (s.step % 5 === 0) {
        const cmd = botDecide(course, s, memo);
        if (cmd) play.push(cmd);
      }
      stepRun(course, s, play.take(s.step));
      while (s.pending) {
        const slot = s.pending.slot;
        // The first question is answered with the server's own answer (right), the rest are left wrong.
        const q = services.data.runs[0].run.questions[slot];
        const right = (await backend.answer(start.seed, slot, marks.length === 0 ? q.answer : q.answer + 1, 3000)).correct;
        marks.push(right);
        resolveQuestion(course, s, right);
      }
      clock += 1000 / 30;
    }
    expect(s.outcome).toBe('cleared');
    expect(marks[0]).toBe(true);
    expect(marks.length).toBeGreaterThan(0);

    const done = (await backend.finish(start.seed, encodeInputs(play.list))) as FinishReply;
    expect(done.outcome).toBe('cleared');
    expect([done.gems, done.popped, done.poppable, done.hpLeft]).toEqual([s.gems, s.popped, s.poppable, s.hp]);
    expect(done.loot).toEqual(s.loot);
    expect(done.progress.floors['1'].clears).toBe(1);
  });
});
