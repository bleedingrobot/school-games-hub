/**
 * One table for the screens (docs/BOOSTER-PLAN.md): at home the rules run in this page against computer players; in class they
 * run in the class's Cloudflare room (shared/booster/room.ts) over the two-player games' own connection, which finds its way
 * back after a drop. Both give the same pictures and take the same moves.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TABLE_MATCH, type RoomInfo, type TableEnd } from '../../../shared/booster/room';
import { boostTable, inputTable, startTable, tickTable, viewTable, type Opening, type Table, type TableView } from '../../../shared/booster/table';
import type { SetReply } from '../../../shared/duo/server';
import { DuoError, type AnswerReply, type DuoBackend } from '../../duo/backend';
import { openRoom, type DuoLink, type LinkHandlers } from '../../duo/link';
import type { DuoMatchState } from '../../duo/useDuoMatch';
import type { TableBackend } from './backend';

export type Asking = Pick<DuoMatchState, 'question' | 'answer' | 'show'>;
export interface TableState {
  view: TableView | null;
  /** When `view` came (performance.now()), for the clock. */
  at: number;
  /** The names round the table. */
  names: string[];
  /** Which seats the computer plays. */
  house: boolean[];
  seat: number | null;
  send: (move: Record<string, unknown>) => void;
  ask: Asking;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The pupil's own questions, one at a time, a set of five fetched ahead. `marked` hears each answer. */
export function useQuestions(duo: DuoBackend, match: number | undefined, marked: (a: { id: string; right: boolean; quick: boolean; note?: string }) => void): Asking & { warm: () => void } {
  const set = useRef<SetReply | null>(null);
  const loading = useRef<Promise<SetReply | null> | null>(null);
  const tell = useRef(marked);
  tell.current = marked;
  return useMemo(() => {
    const get = (): Promise<SetReply | null> => {
      const had = set.current;
      if (had && had.answered < had.questions.length) return Promise.resolve(had);
      loading.current ??= (async () => {
        for (const pause of [0, 800, 2500]) {
          await wait(pause);
          try {
            return (set.current = await duo.questions());
          } catch (e) {
            if (e instanceof DuoError && e.code === 'off') return null;
          }
        }
        return null;
      })().finally(() => { loading.current = null; });
      return loading.current;
    };
    return {
      show: duo.show,
      warm: () => void get(),
      question: async () => {
        const s = await get();
        return s ? { set: s.set, question: s.questions[s.answered] } : null;
      },
      answer: async (q) => {
        let reply: AnswerReply | null = null;
        for (const pause of [0, 700, 2000]) {
          await wait(pause);
          try {
            reply = await duo.answer({ ...q, ...(match ? { match } : {}) });
            break;
          } catch (e) {
            if (e instanceof DuoError && (e.code === 'ended' || e.code === 'order')) set.current = null;
            if ((e instanceof DuoError && e.code !== undefined && e.code !== 'busy') || pause === 2000) throw e;
          }
        }
        const r = reply as AnswerReply;
        const s = set.current;
        if (s && s.set === q.set) set.current = { ...s, answered: Math.max(s.answered, q.slot + 1) };
        tell.current({ id: `${q.set}:${q.slot}`, right: r.correct, quick: r.quick, note: r.note });
        void get();
        return r;
      },
    };
  }, [duo, match]);
}

/** A table at home. `kept`: one to go on with. `onRound` is told as each round starts (to keep it) and when the game is over. */
export function useHomeTable(duo: DuoBackend, opening: Opening, kept: Table | null, onRound: (t: Table) => void): TableState & { warm: () => void } {
  const table = useRef<Table | null>(null);
  if (!table.current) table.current = kept ? structuredClone(kept) : startTable(opening);
  const [shown, setShown] = useState(() => ({ view: viewTable(table.current as Table, 0), at: 0 }));
  const heard = useRef(onRound);
  heard.current = onRound;
  const run = useCallback((change: (t: Table) => void) => {
    const t = table.current as Table;
    const was = `${t.phase}:${t.round}`;
    change(t);
    for (let i = 0; i < 3; i++) tickTable(t, 1);
    if (`${t.phase}:${t.round}` !== was && (t.phase === 'draft' || t.phase === 'over')) heard.current(t);
    setShown({ view: viewTable(t, 0), at: performance.now() });
  }, []);
  const { question, answer, show, warm } = useQuestions(duo, undefined, (a) => run((t) => boostTable(t, 0, a.right)));
  const send = useCallback((m: Record<string, unknown>) => run((t) => inputTable(t, 0, m)), [run]);
  const t = table.current;
  return { ...shown, names: t.seats.map((s) => s.name), house: t.seats.map((s) => s.bot !== null), seat: 0, send, ask: useMemo(() => ({ question, answer, show }), [question, answer, show]), warm };
}

export interface ClassTableState extends TableState {
  state: 'joining' | 'live' | 'back' | 'failed';
  problem: string;
  info: RoomInfo | null;
  end: TableEnd | null;
  cheer: { name: string; n: number; key: number } | null;
  go: () => void;
  sendCheer: (n: number) => void;
  leave: () => void;
  warm: () => void;
}
export function useClassTable(backend: TableBackend, room: string, watch: boolean, onCounted: () => void): ClassTableState {
  const [state, setState] = useState<ClassTableState['state']>('joining');
  const [problem, setProblem] = useState('');
  const [info, setInfo] = useState<RoomInfo | null>(null);
  const [shown, setShown] = useState<{ view: TableView | null; at: number }>({ view: null, at: 0 });
  const [end, setEnd] = useState<TableEnd | null>(null);
  const [cheer, setCheer] = useState<ClassTableState['cheer']>(null);
  const link = useRef<DuoLink | null>(null);
  const counted = useRef(onCounted);
  counted.current = onCounted;
  useEffect(() => {
    let live = true;
    const done = new Set<string>();
    // The room speaks the same way as a friends' match, with its own pictures and results in it.
    const handlers = {
      onInfo: (i: unknown) => live && setInfo(i as RoomInfo),
      onView: (v: unknown) => live && setShown({ view: v as TableView, at: performance.now() }),
      onCheer: (name: unknown, n: number) => live && setCheer({ name: String(name), n, key: Date.now() }),
      onState: (s: 'joining' | 'live' | 'back') => live && setState(s),
      onFail: (words: string) => { if (live) { setState('failed'); setProblem(words); } },
      onEnd: (e: unknown, fin: string | null) => {
        const mine = e as TableEnd;
        if (!live || !fin || done.has(mine.key)) return;
        done.add(mine.key);
        setEnd(mine);
        void (async () => {
          for (const pause of [0, 2000, 6000]) {
            await wait(pause);
            try {
              if ((await backend.finish(fin)).counted && live) counted.current();
              return;
            } catch (err) {
              if (err instanceof DuoError && err.code !== undefined && err.code !== 'busy') return;
            }
          }
        })();
      },
    } as unknown as LinkHandlers;
    link.current = openRoom(TABLE_MATCH, () => backend.join(room, watch) as unknown as ReturnType<Parameters<typeof openRoom>[1]>, handlers);
    return () => {
      live = false;
      link.current?.close();
      link.current = null;
    };
  }, [backend, room, watch]);
  const { question, answer, show, warm } = useQuestions(backend.duo, TABLE_MATCH, (a) => link.current?.boost(a));
  const put = useMemo(() => ({
    send: (i: Record<string, unknown>) => link.current?.send({ i }), go: () => link.current?.send({ go: 1 }),
    sendCheer: (n: number) => link.current?.send({ ch: n }), leave: () => link.current?.close(true),
  }), []);
  return {
    state, problem, info, end, cheer, ...shown, ...put, names: info?.seats.map((s) => s[0]) ?? [], house: info?.seats.map((s) => !!s[1]) ?? [],
    seat: info?.me.seat ?? null, ask: useMemo(() => ({ question, answer, show }), [question, answer, show]), warm,
  };
}
