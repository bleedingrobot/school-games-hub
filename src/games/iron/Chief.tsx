/**
 * Chief, the yard's pit boss, and the guided first go on Test Yard (docs/IRON-PLAN.md, section 11). One step at a time:
 * launch, powerslide, nitro, a crate's question and firing. Each step moves on when the race shows you've done it.
 * Chief is painted (paintings.ts) and Bella reads his lines (voiceLines.ts); the drawn face stays as the fallback if the
 * painting can't load.
 */
import { useEffect, useState } from 'react';
import { CHIEF } from './paintings';
import type { RaceEvent } from '../../../shared/iron/physics';

export type GuideStep = 'launch' | 'slide' | 'nitro' | 'crate' | 'fire' | 'finish';
export const GUIDE_STEPS: readonly GuideStep[] = ['launch', 'slide', 'nitro', 'crate', 'fire', 'finish'];

/** What Chief says at each step, for keys and for touch. */
export const SAYS: Record<GuideStep, { title: string; keys: string; touch: string }> = {
  launch: { title: 'Launch', keys: 'Wait for GREEN, then hold ↑. Too early and you stall!', touch: 'Wait for GREEN. Your car goes by itself!' },
  slide: { title: 'Powerslide', keys: 'In a bend, hold Shift while you steer. Let go when the sparks turn blue: BOOST!', touch: 'In a bend, hold SLIDE while you steer. Let go when the sparks turn blue: BOOST!' },
  nitro: { title: 'Nitro', keys: 'Purple cans fill your nitro. Press E on a straight!', touch: 'Purple cans fill your nitro. Press NITRO on a straight!' },
  crate: { title: 'Weapon crate', keys: 'Smash a yellow ? crate and answer the question. Quick answers give THREE weapons!', touch: 'Smash a yellow ? crate and answer the question. Quick answers give THREE weapons!' },
  fire: { title: 'Fire!', keys: 'Press Q to fire at the car ahead!', touch: 'Press FIRE to hit the car ahead!' },
  finish: { title: 'Race!', keys: 'That’s everything, driver. Now get to the line first!', touch: 'That’s everything, driver. Now get to the line first!' },
};

/** The step after this one, if your car's events show it's done (`started` = steps since GO). */
export function guideNext(at: GuideStep, events: readonly RaceEvent[], you: number, sinceGo: number): GuideStep {
  const mine = (...kinds: RaceEvent['kind'][]) => events.some((e) => e.car === you && kinds.includes(e.kind));
  const next = GUIDE_STEPS[GUIDE_STEPS.indexOf(at) + 1] ?? at;
  if (at === 'launch' && (mine('launch-big', 'launch-small', 'stall') || sinceGo > 60)) return next;
  if (at === 'slide' && mine('boost-blue', 'boost-orange')) return next;
  if (at === 'nitro' && mine('nitro')) return next;
  if (at === 'crate' && mine('arm')) return next;
  if (at === 'fire' && mine('fire')) return next;
  return at;
}

/** Chief's welcome on the first visit. */
export const WELCOME = 'Welcome to the yard, rookie! Before you race for real, take one practice go with me. I’ll show you launches, slides, nitro and weapons. It doesn’t use one of your races.';

/** Chief's painted portrait; the drawing below if the painting can't load. */
export function ChiefFace({ size = 72 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    return <img className="ir-chief__face ir-chief__art" src={CHIEF} width={Math.round(size * 0.76)} height={size} alt="" onError={() => setFailed(true)} />;
  }
  return <ChiefDrawn size={size} />;
}

/** Chief drawn (hard hat, goggles, big moustache, wrench): the stand-in from before the painting. */
function ChiefDrawn({ size }: { size: number }) {
  return (
    <svg className="ir-chief__face" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="ir-chief-bg" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#a3200b" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#ir-chief-bg)" stroke="#ffe08a" strokeWidth="4" />
      <ellipse cx="50" cy="60" rx="25" ry="27" fill="#e8a27a" />
      <path d="M22 44 Q50 6 78 44 Z" fill="#ffd43b" stroke="#6b3f00" strokeWidth="3" />
      <rect x="18" y="41" width="64" height="7" rx="3" fill="#f2b705" stroke="#6b3f00" strokeWidth="2" />
      <rect x="30" y="50" width="16" height="11" rx="5" fill="#9fe3ff" stroke="#333" strokeWidth="3" />
      <rect x="54" y="50" width="16" height="11" rx="5" fill="#9fe3ff" stroke="#333" strokeWidth="3" />
      <path d="M46 55 H54" stroke="#333" strokeWidth="3" />
      <path d="M28 72 Q40 64 50 70 Q60 64 72 72 Q62 80 50 74 Q38 80 28 72 Z" fill="#5c3a1e" />
      <path d="M42 82 Q50 86 58 82" stroke="#7a2a10" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g transform="translate(74 70) rotate(35)">
        <rect x="-4" y="0" width="8" height="26" rx="3" fill="#ced4da" stroke="#495057" strokeWidth="2" />
        <path d="M-10 0 a10 10 0 1 1 20 0 l-5 0 l0 -6 l-10 0 l0 6 Z" fill="#ced4da" stroke="#495057" strokeWidth="2" />
      </g>
    </svg>
  );
}

/** Chief's tip during the guided race. */
export function ChiefTip({ at, touch }: { at: GuideStep; touch: boolean }) {
  const say = SAYS[at];
  const n = GUIDE_STEPS.indexOf(at);
  return (
    <div className="ir-chief ir-chief--tip" key={at} role="status">
      <ChiefFace size={60} />
      <div className="ir-chief__bubble">
        <b>
          {say.title} <small>{Math.min(n + 1, 5)} / 5</small>
        </b>
        <span>{touch ? say.touch : say.keys}</span>
      </div>
    </div>
  );
}

/** Chief's welcome on the first visit: take the guided go, or skip it. */
export function ChiefWelcome({ onGo, onSkip, busy }: { onGo(): void; onSkip(): void; busy: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' && !busy) {
        e.preventDefault();
        onGo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onGo, busy]);
  return (
    <div className="ir-chief-welcome" role="dialog" aria-label="Chief's first lesson">
      <div className="ir-chief ir-chief--big">
        <ChiefFace size={110} />
        <div className="ir-chief__bubble">
          <b>Chief</b>
          <span>{WELCOME}</span>
        </div>
      </div>
      <div className="ir-chief-welcome__btns">
        <button type="button" className="ir-bigbtn" onClick={onGo} disabled={busy}>
          {busy ? 'Starting…' : 'Let’s go, Chief!'} <small>2 laps · 4 cars · Enter</small>
        </button>
        <button type="button" className="ir-glass" onClick={onSkip} disabled={busy}>Skip: I know how to drive</button>
      </div>
    </div>
  );
}
