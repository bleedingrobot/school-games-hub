import { describe, expect, it } from 'vitest';
import { JUMP, RIGHT } from '../../../shared/neonjump/config';
import { encodeInputs, newRun } from '../../../shared/neonjump/engine';
import { buildCourse, LEVELS } from '../../../shared/neonjump/levels';
import { BOT_RUNS } from '../../../shared/neonjump/medals';
import { unpackInputs } from '../../../shared/neonjump/bot';
import { memoryServices } from '../../../shared/neonjump/memoryServices';
import { handleNeonJump, type FinishReply, type StartReply } from '../../../shared/neonjump/server';
import { advance, Pad } from './PlayScreen';

describe('Neon Jump play loop', () => {
  it('records every step so the server replays the same run, and a held jump waits for a fresh press after a question', async () => {
    let clock = Date.UTC(2026, 11, 1, 0, 0);
    const services = memoryServices({ now: () => clock });
    const start = (await handleNeonJump(services, 'pupil', { type: 'start', level: '1', gentle: false })).body as unknown as StartReply;
    const course = buildCourse(LEVELS[0]);
    const state = newRun(course);
    const masks: number[] = [];
    const ctx = { maths: start.maths, bossRight: [] as boolean[], bossSlots: start.bossCount };
    let right = 0;
    for (const mask of unpackInputs(BOT_RUNS['1'].normal) ?? []) {
      for (const ev of advance(course, state, mask, masks, ctx)) {
        if (ev.type !== 'dock') continue;
        // The pupil answers the station's question (right for the first, wrong for the rest).
        const q = services.data.runs[0].run.questions[ev.slot as number];
        const value = right === 0 ? q.answer : q.answer + 1;
        const r = await handleNeonJump(services, 'pupil', { type: 'answer', seed: start.seed, slot: ev.slot, value, ms: 4000 });
        if (r.body.correct) right++;
      }
      clock += 1000 / 60;
    }
    expect(state.outcome).toBe('finished');
    expect(right).toBe(1);

    const reply = await handleNeonJump(services, 'pupil', { type: 'finish', seed: start.seed, inputs: encodeInputs(masks) });
    expect(reply.status).toBe(200);
    const done = reply.body as unknown as FinishReply;
    expect(done.score.running).toBe(state.t);
    expect(done.stations.filter(Boolean)).toHaveLength(1);
    expect(done.items.bits).toBe(state.bits);
    expect(done.progress.levels['1'].finishes).toBe(1);

    // After a question closes, a jump still held from before doesn't undock: it must be let go and pressed again.
    const pad = new Pad();
    pad.held = RIGHT | JUMP;
    pad.gate = true;
    expect(pad.mask()).toBe(RIGHT);
    pad.held = RIGHT;
    expect(pad.mask()).toBe(RIGHT);
    pad.held = RIGHT | JUMP;
    expect(pad.mask()).toBe(RIGHT | JUMP);
  });
});
