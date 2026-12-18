/**
 * Crab races: pick a crab from your catch book and race it against three rivals. With maths on, one question comes first (the
 * same pop-up as the tackle shed). The server picks the finishing order; the screen only shows it.
 */
import { useEffect, useRef, useState } from 'react';
import { CRAB_SPEED, RACE_COINS, RACES_A_DAY, RACE_RIVALS } from '../../../shared/reel/extras';
import { FISH, type FishId } from '../../../shared/reel/fish';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import type { PublicProgress, ReelBackend, ShopReply } from './api';
import { artUrl } from './art';
import { factText } from './FishingScreen';
import { FishPic } from './FishPic';

type Race = NonNullable<ShopReply['race']>;
const PLACE = ['1st', '2nd', '3rd', '4th'];

export function CrabRace({ progress, backend, today, onProgress, onClose }: {
  progress: PublicProgress;
  backend: ReelBackend;
  today: string;
  onProgress: (p: PublicProgress) => void;
  onClose: () => void;
}) {
  const crabs = (Object.keys(CRAB_SPEED) as FishId[]).filter((id) => progress.log[id] !== undefined);
  const [crab, setCrab] = useState<FishId | null>(crabs[0] ?? null);
  const [asked, setAsked] = useState<{ crab: FishId; q: PublicQuestion } | null>(null);
  const [race, setRace] = useState<Race | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef<Race | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  const left = Math.max(0, RACES_A_DAY - (progress.races.day === today ? progress.races.n : 0));
  const reduce = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const show = (r: Race) => {
    setRace(r);
    setFinished(false);
    setRunning(false);
    // One frame at the start line, then the crabs run.
    requestAnimationFrame(() => requestAnimationFrame(() => setRunning(true)));
  };
  const slowest = race ? Math.max(...race.times) : 0;
  const secs = (t: number) => (reduce ? 0.01 : Math.max(2, t * 0.55));
  useEffect(() => {
    if (!race) return;
    const id = setTimeout(() => setFinished(true), reduce ? 50 : secs(slowest) * 1000 + 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [race]);

  const fail = (e: unknown) => setMsg(e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.');

  const go = async () => {
    if (!crab) return;
    setBusy(true);
    setMsg(null);
    setRace(null);
    try {
      const r = await backend.raceAsk(crab);
      if (r.ask) setAsked({ crab, q: r.ask });
      else if (r.race) {
        onProgress(r.progress);
        show(r.race);
      }
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };

  const track = artUrl('race-track');
  const names = (who: string) => (who === 'you' ? (race ? FISH[race.crab].name : 'You') : who);

  return (
    <div className="rb-pop" role="dialog" aria-modal="true" aria-labelledby="rb-race-h" onKeyDown={(e) => { if (e.key === 'Escape' && !asked) onClose(); }}>
      <div className="rb-pop__card rb-racecard">
        <h3 id="rb-race-h" className="rb-pop__h">Crab races</h3>
        <p className="rb-dim rb-pop__sub">
          Races left that pay today: <strong>{left}</strong> of {RACES_A_DAY}. Prizes: {RACE_COINS.map((c, i) => `${PLACE[i]} ${c}`).join(', ')} coins.
        </p>
        {crabs.length === 0 ? (
          <p>You need a crab in your catch book first. Try the Rock Pools or the crab pot!</p>
        ) : (
          <div className="rb-crabpick" role="group" aria-label="Pick your crab">
            {crabs.map((id) => (
              <button key={id} type="button" className="rb-crab" aria-pressed={crab === id} disabled={busy || (running && !finished)} onClick={() => { setCrab(id); setRace(null); }}>
                <FishPic id={id} width={72} height={46} />
                <strong>{FISH[id].name}</strong>
                <small aria-label={`Speed ${CRAB_SPEED[id]} of 5`}>{'⚡'.repeat(CRAB_SPEED[id] ?? 1)}</small>
              </button>
            ))}
          </div>
        )}
        {msg && <p className="rb-shed__msg rb-shed__msg--bad" role="status">{msg}</p>}

        {race && (
          <div className="rb-track" style={track ? { backgroundImage: `url(${track})` } : undefined} data-running={running}>
            {race.order.map((who, i) => (
              <div key={who} className="rb-lane" data-you={who === 'you'}>
                <span className="rb-lane__name">{names(who)}</span>
                <span className="rb-runner" style={{ transitionDuration: `${secs(race.times[i])}s`, left: running ? 'calc(100% - 44px)' : '0%' }} aria-hidden="true">🦀</span>
                <span className="rb-flag" aria-hidden="true">🏁</span>
              </div>
            ))}
          </div>
        )}
        {race && finished && (
          <p className="rb-raceresult" role="status">
            {race.place === 0 ? 'You won! ' : `You came ${PLACE[race.place]}. `}
            {race.coins > 0 ? `You won ${race.coins} coins.` : 'No coins this time. Only the first races of the day pay.'}
            {race.boosted ? ' Your crab had a boost.' : ''}
          </p>
        )}
        <p className="rb-dim rb-pop__sub">Rivals today: {RACE_RIVALS.join(', ')}.</p>
        <div className="rb-row">
          <button type="button" className="rb-btn rb-btn--play" data-key="enter" disabled={!crab || busy || (running && !finished)} onClick={() => void go()}>
            {busy ? '…' : race ? 'Race again' : 'Race!'}
          </button>
          <button ref={closeRef} type="button" className="rb-btn rb-btn--ghost" data-key="esc" onClick={onClose}>Back to the dock</button>
        </div>
      </div>

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title="Ready to race?"
          note="Answer the question and your crab runs."
          spot="reel"
          closeLabel="Not now"
          onClose={() => { setAsked(null); setMsg('No problem. Your crab can race later.'); }}
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: ShopReply | null = null;
            try {
              r = await backend.shopAnswer(value, ms);
            } catch (e) {
              fail(e);
            }
            if (r?.progress) onProgress(r.progress);
            if (r?.race) pending.current = r.race;
            const answer = r?.answer ?? NaN;
            return { correct: r?.correct === true || !!r?.race, fact: factText(asked.q.parts, answer), boxBefore: 0, boxAfter: 0, answer, ...(r?.race ? { reward: 'Go!' } : {}) };
          }}
          onDone={() => {
            setAsked(null);
            const r = pending.current;
            pending.current = null;
            if (r) show(r);
            else setMsg('Not quite. Try again and your crab can still race.');
          }}
        />
      )}
    </div>
  );
}
