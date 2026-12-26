/**
 * One live match for a game's screens (docs/game-guide/12-two-player-live.md): give it a friend's match number, or what to
 * play with the computer, and it keeps the connection, tells you what changes, asks the pupil's own questions and has each
 * round counted.
 *
 *   const duo = useDuoMatch({ backend, rules, match, solo: { rival: 'Pip', setup: { rival: 1 } }, onView });
 *   duo.info        who is here, the phase (wait, play, over), the round     duo.input(move)   a move for the rules
 *   duo.ready(pick) ready to start                                            duo.cheer(n)      a set cheer
 *   duo.end         the last round's result                                   duo.again()       another round
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation } from 'react-router';
import type { DuoEnd, DuoInfo, DuoRules, Seat } from '../../shared/duo/types';
import type { AnswerReply, DuoBackend, SetReply } from './backend';
import { DuoError } from './backend';
import { openLocal, openRoom, type DuoLink } from './link';

export interface DuoOptions {
  backend: DuoBackend;
  rules: DuoRules;
  /** A friend's match (from the address, `?match=`), or null to play the computer. */
  match: number | null;
  /** The match with the computer: its name, the pupil's own, and what it is about. Null: nothing yet. */
  solo: { rival: string; me: string; setup: unknown } | null;
  /** Each new picture from the rules' `view`, up to 20 a second. Draw from here, not from React state. */
  onView: (view: unknown) => void;
  /** A round was counted for achievements and quests (watch for new ones). */
  onCounted?: () => void;
}

export interface DuoMatchState {
  state: 'idle' | 'joining' | 'live' | 'back' | 'failed';
  /** Why it failed, in the pupil's words. */
  problem: string | null;
  info: DuoInfo | null;
  /** The newest finished round. */
  end: DuoEnd | null;
  /** The newest cheer from each seat (its number goes up each time). */
  cheers: { seat: Seat; cheer: number; key: number }[];
  /** A match with a friend (not the computer). */
  friends: boolean;
  lag: () => number;
  pick: (pick: unknown) => void;
  ready: (pick?: unknown) => void;
  input: (move: unknown) => void;
  cheer: (n: number) => void;
  again: () => void;
  leave: () => void;
  /** The pupil's next question (no answer in it), or null if it couldn't be fetched. Ask for it early: `warm()`. */
  question: () => Promise<{ set: string; question: SetReply['questions'][number] } | null>;
  warm: () => void;
  /** Show me on a literacy question: its answer and why. */
  show: DuoBackend['show'];
  /** Marks an answer on the server and hands it to the match. */
  answer: (q: { set: string; slot: number; value: number; ms: number; activity: string }) => Promise<AnswerReply>;
}

/** The match number in an address (`#/capy?match=12`), or null. */
export function matchInAddress(hash = window.location.hash): number | null {
  const id = Number(new URLSearchParams(hash.split('?')[1] ?? '').get('match'));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/** The match in the address now, following it as it changes (a Yes on the hub's banner while this game is already open). */
export function useMatchInAddress(): number | null {
  // Whether there is a router never changes for a page (previews have none), so this is one hook or none for its whole life.
  const search = useInRouterContext() ? `#?${useLocation().search.slice(1)}` : window.location.hash;
  return matchInAddress(search);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useDuoMatch({ backend, rules, match, solo, onView, onCounted }: DuoOptions): DuoMatchState {
  const [state, setState] = useState<DuoMatchState['state']>('idle');
  const [problem, setProblem] = useState<string | null>(null);
  const [info, setInfo] = useState<DuoInfo | null>(null);
  const [end, setEnd] = useState<DuoEnd | null>(null);
  const [cheers, setCheers] = useState<DuoMatchState['cheers']>([]);
  const link = useRef<DuoLink | null>(null);
  const viewRef = useRef(onView);
  viewRef.current = onView;
  const countedRef = useRef(onCounted);
  countedRef.current = onCounted;
  const set = useRef<SetReply | null>(null);
  const loading = useRef<Promise<SetReply | null> | null>(null);
  const soloKey = solo ? JSON.stringify(solo) : null;

  useEffect(() => {
    if (match === null && soloKey === null) return;
    let live = true;
    const counted = new Set<number>();
    setInfo(null);
    setEnd(null);
    setProblem(null);
    const handlers = {
      onInfo: (i: DuoInfo) => live && setInfo(i),
      onView: (v: unknown) => live && viewRef.current(v),
      onCheer: (seat: Seat, cheer: number) => live && setCheers((c) => [...c.filter((x) => x.seat !== seat), { seat, cheer, key: Date.now() + Math.random() }]),
      onState: (s: 'joining' | 'live' | 'back') => live && setState(s),
      onFail: (words: string) => {
        if (!live) return;
        setState('failed');
        setProblem(words);
      },
      onEnd: (e: DuoEnd, fin: string | null) => {
        if (!live || counted.has(e.n)) return;
        counted.add(e.n);
        setEnd(e);
        // Counted once however often it is sent, so a lost reply is simply tried again.
        void (async () => {
          for (const pause of [0, 2000, 6000]) {
            await wait(pause);
            try {
              if ((await backend.finish(fin ?? undefined)).counted && live) countedRef.current?.();
              return;
            } catch (err) {
              if (err instanceof DuoError && err.code !== undefined && err.code !== 'busy') return;
            }
          }
        })();
      },
    };
    const s = solo as NonNullable<typeof solo>;
    link.current = match !== null
      ? openRoom(match, () => backend.join(match), handlers)
      : openLocal(rules, { names: [s.me, s.rival], setup: s.setup }, handlers);
    return () => {
      live = false;
      link.current?.close();
      link.current = null;
    };
    // `soloKey` stands for `solo`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend, rules, match, soloKey]);

  const fetchSet = useCallback((): Promise<SetReply | null> => {
    const had = set.current;
    if (had && had.answered < had.questions.length) return Promise.resolve(had);
    loading.current ??= (async () => {
      for (const pause of [0, 800, 2500]) {
        await wait(pause);
        try {
          return (set.current = await backend.questions());
        } catch (e) {
          if (e instanceof DuoError && e.code === 'off') return null;
        }
      }
      return null;
    })().finally(() => {
      loading.current = null;
    });
    return loading.current;
  }, [backend]);

  const actions = useMemo(() => {
    const send = (m: Record<string, unknown>) => link.current?.send(m);
    return {
      lag: () => link.current?.lag() ?? 0,
      pick: (pick: unknown) => send({ pick }),
      ready: (pick?: unknown) => send(pick === undefined ? { rd: 1 } : { pick, rd: 1 }),
      input: (move: unknown) => send({ i: move }),
      cheer: (n: number) => send({ ch: n }),
      again: () => send({ again: 1 }),
      leave: () => link.current?.close(true),
    };
  }, []);

  return {
    state, problem, info, end, cheers, friends: match !== null, ...actions,
    warm: () => void fetchSet(),
    question: async () => {
      const s = await fetchSet();
      return s ? { set: s.set, question: s.questions[s.answered] } : null;
    },
    show: backend.show,
    answer: async (q) => {
      const l = link.current;
      let reply: AnswerReply | null = null;
      for (const pause of [0, 700, 2000]) {
        await wait(pause);
        try {
          reply = await backend.answer({ ...q, ...(l?.match ? { match: l.match } : {}) });
          break;
        } catch (e) {
          if (e instanceof DuoError && (e.code === 'ended' || e.code === 'order')) set.current = null;
          if ((e instanceof DuoError && e.code !== undefined && e.code !== 'busy') || pause === 2000) throw e;
        }
      }
      const marked = reply as AnswerReply;
      const s = set.current;
      if (s && s.set === q.set) set.current = { ...s, answered: Math.max(s.answered, q.slot + 1) };
      l?.boost({ id: `${q.set}:${q.slot}`, right: marked.correct, quick: marked.quick, note: marked.note });
      // The next set is fetched while the pupil plays, so the next question opens at once.
      void fetchSet();
      return marked;
    },
  };
}
