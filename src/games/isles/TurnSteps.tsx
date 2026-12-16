/**
 * A turn, one step at a time (docs/ISLES-COSY-PLAN.md, section 3): the same 4 steps in the same order every turn, one
 * choice on each screen. A choice that can't be made is still shown, greyed out, with the reason, so a pupil always
 * knows where they are. Every price and every "why not" comes from the rules (problemWith), worked out on the island
 * as it will be after the choices so far.
 */
import type { CSSProperties, ReactNode, Ref } from 'react';
import type { DecorationId } from '../../../shared/isles/config';
import { decoration, themeOf, type Action, type Island } from '../../../shared/isles/engine';
import { THEME } from '../../../shared/isles/themes';
import { buildChoices, upgradeChoice } from './canDo';
import { Choice } from './Choice';
import { PlacePicker, Shelf } from './Decorations';
import { spotName } from './Island';
import { SpotChoices } from './Spot';
import { costOf, n, plural } from './words';

export const STEP_NAMES = ["The sky pilot's question", 'Collect', 'Build', 'Race or rest'] as const;
export const STEPS = STEP_NAMES.length;
/** Each step's number (1 to 4). */
export const Step = { Question: 1, Collect: 2, Build: 3, Rest: 4 } as const;
export type Step = (typeof Step)[keyof typeof Step];

/** What Pip says on each step (when his next step isn't about this step). */
export const STEP_PIP: Record<number, string> = {
  [Step.Question]: 'Get it right for a fair wind: more coins this turn!',
  [Step.Collect]: 'This is what your island made this turn.',
  [Step.Build]: 'Choose something to build, or press Done building.',
  [Step.Rest]: 'Race the Gull Riders if you like, then end your turn.',
};
/** Pip on the last step when there's no race to be had (races used up, raced this turn, or switched off). */
/** Pip on the Build step once nothing more can be built this turn. */
export const BUILD_ALL_DONE = "That's all you can build for now. Press Done building.";
export const REST_NO_RACE = 'All done! Press End turn to finish your turn.';

/** What the question step says once it's answered (or when there's none). */
export const QUESTION_WORDS = {
  none: "There's no question this turn.",
  right: 'You got it right: a fair wind is blowing this turn!',
  wrong: "Not this time. You haven't lost anything.",
} as const;

/** The step that holds the button a `data-pip` name means (null: it's on My island, between turns). */
export function stepOf(target: string | undefined | null): Step | null {
  if (!target) return null;
  if (target.startsWith('spot-') || target.startsWith('decorate') || target === 'upgrade' || target.startsWith('place-') || target === 'drift' || target === 'lighthouse') return Step.Build;
  if (target === 'race' || target === 'end-turn') return Step.Rest;
  return null;
}

/** Steps 3 and 4 have a way out: back to My island without playing (the turn isn't used). */
export const canStop = (step: Step) => step >= Step.Build;

/** The strip at the top of a turn: "Step 3 of 4: Build", with a dot for each step. */
export function StepStrip({ step }: { step: number }) {
  const label = `Step ${step} of ${STEPS}: ${STEP_NAMES[step - 1]}`;
  return (
    <div className="si-steps" role="img" aria-label={label}>
      <span className="si-steps__dots" aria-hidden="true">
        {STEP_NAMES.map((name, i) => <span key={name} className={i + 1 < step ? 'si-steps__done' : i + 1 === step ? 'si-steps__now' : ''} />)}
      </span>
      <span className="si-steps__words" aria-hidden="true">{label}</span>
    </div>
  );
}

/**
 * What the Build step is showing: the island, one spot (from "Upgrade a building": just its upgrade), picking a
 * building to upgrade, the decoration shelf, or where a decoration goes.
 */
export type BuildView =
  | { kind: 'island' }
  | { kind: 'spot'; spot: number; upgrade?: boolean }
  | { kind: 'upgrade' }
  | { kind: 'shelf' }
  | { kind: 'place'; id: DecorationId }
  | { kind: 'move'; decoration: number };

export interface StepProps {
  step: Step;
  /** The island as it will be after the choices so far. */
  island: Island;
  /** Every choice this turn, in words. */
  lines: string[];
  /** New building spots anchored so far this turn (glowing on the island). */
  newLand?: number;
  /** A choice was just made: ask "another?". */
  again: boolean;
  build: BuildView;
  lit: string | null;
  busy: boolean;
  problem: string | null;
  headingRef: Ref<HTMLHeadingElement>;
  collectLines: string[];
  /** Seconds the collect's coins take to pop, one building at a time: the sum appears after them. */
  countFor: number;
  windy: boolean;
  question: { answered: { right: boolean } | null } | null;
  /** Why a Sky Race can't start now (null: it can). */
  raceWhy: string | null;
  /** The Build step had something to do this turn (so the last step can go back to it). */
  canBuild: boolean;
  onNext: () => void;
  onBack: () => void;
  onChoose: (a: Action) => void;
  onBuild: (view: BuildView) => void;
  onAnother: () => void;
  onUndo: () => void;
  onRace: () => void;
  onEnd: () => void;
}

/** This turn's choices so far, with Undo. */
function SoFar({ lines, onUndo }: { lines: string[]; onUndo: () => void }) {
  if (!lines.length) return null;
  return (
    <div className="si-sofar">
      <p className="si-note">This turn:</p>
      <ol className="si-step__check">{lines.map((line, i) => <li key={i}>{line}</li>)}</ol>
      <button type="button" className="button button--light" data-key="undo" aria-keyshortcuts="Z" onClick={onUndo}>Undo last</button>
    </div>
  );
}

export function TurnStep(p: StepProps) {
  const { step, island } = p;
  let title: string = STEP_NAMES[step - 1];
  let body: ReactNode = null;
  /** The main buttons, right of Back. */
  let main: ReactNode = null;
  // Enter presses Next (keys.ts); on Collect, B does too when it leads to building.
  const next = (label = 'Next') => (
    <button type="button" className={`button button--primary si-step__main${p.lit === 'next' ? ' si-lit' : ''}`} data-pip="next" data-key={step === Step.Collect && p.canBuild ? 'b' : undefined} aria-keyshortcuts="Enter" onClick={p.onNext}>{label}</button>
  );
  const doneBuilding = next('Done building');
  const toIsland = (
    <button type="button" className={`button button--light${p.lit === 'back-to-island' ? ' si-lit' : ''}`} data-pip="back-to-island" data-key="b esc" aria-keyshortcuts="B Escape" onClick={() => p.onBuild({ kind: 'island' })}>
      Back to the island
    </button>
  );

  switch (step) {
    case Step.Question: {
      const a = p.question?.answered;
      body = !p.question ? <p>{QUESTION_WORDS.none}</p>
        : !a ? <p>The sky pilot is asking…</p>
        : a.right ? <p className="si-wind">{QUESTION_WORDS.right}</p>
        : <p>{QUESTION_WORDS.wrong}</p>;
      if (!p.question || a) main = next();
      break;
    }

    case Step.Collect:
      title = `Collect${p.windy ? ': fair wind!' : ''}`;
      body = (
        <>
          {p.windy && <p className="si-wind">The fair wind is blowing: your coins grow this turn.</p>}
          {/* While the coins pop off the buildings, a "counting" line holds the place; the sums take its place after. */}
          <div className="si-count" style={{ '--si-after': `${p.countFor}s` } as CSSProperties}>
            {p.countFor > 0 && <p className="si-counting" aria-hidden="true">Counting your coins<span className="si-counting__dots"><span>.</span><span>.</span><span>.</span></span></p>}
            <div className="si-after">
              <ul className="si-sums">{p.collectLines.map((line) => <li key={line}>{line}</li>)}</ul>
              <p><strong>Coins to spend: {n(island.coins)}</strong></p>
            </div>
          </div>
        </>
      );
      main = next();
      break;

    case Step.Build: {
      const b = p.build;
      if (p.again) {
        title = 'Build more?';
        body = (
          <>
            <p>Done: {p.lines[p.lines.length - 1]}.</p>
            {p.newLand ? <p className="si-newland-words">✨ Your island grew! {p.newLand === 1 ? 'The new spot is' : `${p.newLand} new spots are`} sparkling on your island, ready for a building.</p> : null}
            <p>You have {plural(island.coins, 'coin')} left.</p>
          </>
        );
        // Only ask "build more?" when there's something more that can be built.
        main = buildChoices(island).any ? (
          <>
            <button type="button" className="button button--light si-step__main" data-key="b" aria-keyshortcuts="B" onClick={p.onAnother}>Yes, build more</button>
            {doneBuilding}
          </>
        ) : doneBuilding;
      } else if (b.kind === 'spot' && island.spots[b.spot]) {
        const here = island.spots[b.spot];
        title = `Spot ${b.spot + 1}: ${spotName(here.kind, here.level)}`;
        body = <SpotChoices island={island} spot={b.spot} onChoose={p.onChoose} lit={p.lit} upgradeOnly={b.upgrade} />;
        main = b.upgrade ? (
          <button type="button" className="button button--light" data-key="esc" aria-keyshortcuts="Escape" onClick={() => p.onBuild({ kind: 'upgrade' })}>Pick another building</button>
        ) : toIsland;
      } else if (b.kind === 'upgrade') {
        title = 'Upgrade a building';
        body = (
          <p className="si-upgrade-pick">
            <span className="si-upgrade-pick__arrow" aria-hidden="true">⬆</span> Tap a glowing building to upgrade it. Upgraded buildings make more!
          </p>
        );
        main = toIsland;
      } else if (b.kind === 'shelf') {
        title = 'Decorate';
        body = <Shelf island={island} lit={p.lit} onBuy={(id) => p.onBuild({ kind: 'place', id })} onMove={(i) => p.onBuild({ kind: 'move', decoration: i })} />;
        main = toIsland;
      } else if (b.kind === 'place' || b.kind === 'move') {
        const id = b.kind === 'place' ? b.id : island.decorations[b.decoration]?.id;
        const name = (id && decoration(id)?.name.toLowerCase()) || 'decoration';
        title = b.kind === 'place' ? `Where should it go?` : `Move the ${name}`;
        body = (
          <PlacePicker
            island={island}
            name={name}
            moving={b.kind === 'move'}
            onPlace={(place) => {
              if (b.kind === 'place' && place !== null) p.onChoose({ kind: 'decorate', id: b.id, place });
              else if (b.kind === 'move') p.onChoose({ kind: 'move', decoration: b.decoration, place });
            }}
            onCancel={() => p.onBuild({ kind: 'shelf' })}
          />
        );
      } else {
        const anchor: Action = { kind: 'anchor' };
        const light: Action = { kind: 'lighthouse' };
        // Only what can be done now is shown (James, 16 Nov 2026).
        const can = buildChoices(island);
        // Upgrading is always shown, greyed out with the reason when nothing can be upgraded (James, 18 Nov 2026).
        const up = upgradeChoice(island);
        body = (
          <>
            {can.spots.length > 0 && <p>Tap a spot on your island to build, change or upgrade a building.</p>}
            <div className="si-actions">
              <div className="si-choice">
                <button
                  type="button"
                  className={`button button--light si-choice__button si-upgrade${p.lit === 'upgrade' ? ' si-lit' : ''}`}
                  data-pip="upgrade"
                  disabled={up.why !== null}
                  aria-describedby={up.why ? 'si-upgrade-why' : undefined}
                  onClick={() => p.onBuild({ kind: 'upgrade' })}
                >
                  <span className="si-build__name"><span aria-hidden="true">⬆ </span>Upgrade a building</span>
                  <span className="si-build__job">Level up a building so it makes more</span>
                </button>
                {up.why && <span id="si-upgrade-why" className="si-choice__why">{up.why}</span>}
              </div>
              {can.anchor && (
                <Choice island={island} action={anchor} onChoose={p.onChoose} pip="drift" lit={p.lit} kind="button--light">
                  <span className="si-build__name">Anchor a chunk of land: {costOf(island, anchor)}</span>
                  <span className="si-build__job">{plural(island.driftLeft, 'chunk')} drifting by. Each one is a new building spot.</span>
                </Choice>
              )}
              {can.decorate && (
                <button type="button" className={`button button--light si-choice__button${p.lit === 'decorate' ? ' si-lit' : ''}`} data-pip="decorate" onClick={() => p.onBuild({ kind: 'shelf' })}>
                  <span className="si-build__name">Decorate</span>
                  <span className="si-build__job">Pretty things for your island</span>
                </button>
              )}
              {can.lighthouse && (
                <Choice island={island} action={light} onChoose={p.onChoose} pip="lighthouse" lit={p.lit} kind="button--light">
                  <span className="si-build__name">{THEME[themeOf(island)].landmark} stage {island.lighthouse + 1}</span>
                  <span className="si-build__job">{costOf(island, light)}</span>
                </Choice>
              )}
            </div>
            {!can.any && <p>That's all you can build for now. You have {plural(island.coins, 'coin')} left.</p>}
            <SoFar lines={p.lines} onUndo={p.onUndo} />
          </>
        );
        main = doneBuilding;
      }
      break;
    }

    case Step.Rest:
      if (p.raceWhy !== null) title = 'End your turn';
      body = (
        <>
          {p.lines.length ? <ol className="si-step__check">{p.lines.map((line, i) => <li key={i}>{line}</li>)}</ol> : <p>No building this turn. Your coins are saved.</p>}
          <p><strong>Coins left: {n(island.coins)}</strong></p>
          {/* The race button only shows when a race can start (James, 16 Nov 2026). */}
          {p.raceWhy === null && (
            <div className="si-choice">
              <button
                type="button"
                className={`button button--light si-step__main${p.lit === 'race' ? ' si-lit' : ''}`}
                data-pip="race"
                disabled={p.busy}
                onClick={p.onRace}
              >
                Sky Race
              </button>
            </div>
          )}
          {p.problem && <p className="si-problem" role="alert">{p.problem}</p>}
        </>
      );
      main = (
        <button type="button" className={`button button--primary si-step__main si-end${p.lit === 'end-turn' ? ' si-lit' : ''}`} data-pip="end-turn" aria-keyshortcuts="Enter" onClick={p.onEnd} disabled={p.busy}>
          {p.busy ? 'Ending the turn…' : 'End turn'}
        </button>
      );
      break;
  }

  return (
    <section className="si-panel si-step" aria-label={STEP_NAMES[step - 1]}>
      <div className="si-step__body">
        <h3 ref={p.headingRef} tabIndex={-1}>{title}</h3>
        {body}
      </div>
      <div className="si-row si-step__nav">
        {/* Back from the last step to change what's built (the header's Stop button is the way out). */}
        {step === Step.Rest && p.canBuild && <button type="button" className="button button--light" data-key="b" aria-keyshortcuts="B" onClick={p.onBack}>Back to building</button>}
        {main}
      </div>
    </section>
  );
}
