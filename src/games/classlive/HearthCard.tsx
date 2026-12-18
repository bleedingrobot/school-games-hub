/**
 * Hearthlight on the Class Live page (docs/HEARTH-PLAN.md): the teacher's picker card, the lobby head, How to play and
 * Bella's lines. The game is Hearthlight (MIT © the Hearthlight authors, github.com/Hearthlight/hearthlight.github.io).
 */
import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { BOON_WORDS, BOONS, DRIVE_MINUTES } from '../../../shared/classlive/hearth';
import { HEARTH_HOWTO } from './hearthLines';
import { painted } from './paintedArt';
import './corners.css';
import './hearth.css';

const CARD_PIC = () => painted('pick', 'hearth', true);

/** The credit Hearthlight's MIT licence asks for (public/hearthlight/LICENSE). */
export function HearthCredit() {
  return <p className="cl-card__note">Hearthlight is made by the Hearthlight authors and shared under the MIT licence (github.com/Hearthlight). Thank you!</p>;
}

/** The teacher's card on the Class Live picker. */
export function HearthPickCard({ busy, hostOk, onOpen, timer, art }: {
  busy: boolean; hostOk: boolean;
  onOpen: (body: Record<string, unknown>) => void;
  timer: (length: number, setLength: (m: number) => void) => ReactNode;
  art: (pic: string | null) => ReactNode;
}) {
  const [length, setLength] = useState(15);
  const [help, setHelp] = useState(false);
  return (
    <section className="cl-card cl-card--active cl-card--hearth" aria-label="Hearthlight">
      {art(CARD_PIC())}
      <h2 className="cl-card__name">🏮 Hearthlight</h2>
      <p className="cl-card__blurb">A cozy pixel adventure on the big screen. Crews share a hero: one steers, the rest answer maths to send it help!</p>
      <button type="button" className="cl-btn cl-btn--small fc-guide-btn fc-guide-btn--card" onClick={() => setHelp(true)}>🏮 How it works</button>
      {help && <HearthHelp onClose={() => setHelp(false)} />}
      {timer(length, setLength)}
      <p className="cl-card__note">Crews of 3 or 4 are made for you (up to 8 crews). Use the big screen's keyboard: Esc opens the game's menu. Your class's adventure is saved on this computer.</p>
      <HearthCredit />
      <button type="button" className="cl-btn cl-btn--go" disabled={busy || !hostOk} onClick={() => onOpen({ length })}>{busy ? 'Opening…' : 'Open the room'}</button>
    </section>
  );
}

export function HearthLobbyHead() {
  const [help, setHelp] = useState(false);
  return (
    <>
      {help && <HearthHelp onClose={() => setHelp(false)} />}
      <h1 className="cl-lobby__title">Hearthlight</h1>
      <div className="cl-lobby__fact">Crews of 3 or 4</div>
      <div className="tr-lobby-birds" aria-hidden="true"><i>🏮</i><i>🗺️</i><i>🏮</i></div>
      <p className="cl-lobby__ask">Share a hero with your crew. Take turns to steer, and answer questions to send your hero help!</p>
      <button type="button" className="cl-btn fc-guide-btn" onClick={() => setHelp(true)}>🏮 How it works</button>
    </>
  );
}

/** The How to play sheet (HowTo.tsx). */
export function hearthSheet() {
  const H = HEARTH_HOWTO;
  return {
    title: 'How to play Hearthlight', mode: `Steering swaps every ${DRIVE_MINUTES} minutes`, modeSay: null, art: CARD_PIC(),
    steps: [
      { icon: '🏮', text: 'Your class is split into crews. Each crew shares one hero.', say: H[0] },
      { icon: '🎮', text: `One of you steers on your device. Every ${DRIVE_MINUTES} minutes the next crewmate takes over.`, say: H[1] },
      { icon: '✨', text: 'Not steering? Answer questions. Each right answer is a spark.', say: H[2] },
      { icon: '❤️', text: 'Spend sparks on help for your hero: heal, shield, power up, lantern blast or stardust.', say: H[3] },
      { icon: '🗺️', text: 'Explore, fight the gloom and play the festival games together!', say: H[4] },
    ],
  };
}

/** Every boon and what it does. */
export function HearthHelp({ onClose }: { onClose: () => void }) {
  return createPortal(
    <div className="fc-guide" role="dialog" aria-modal="true" aria-label="How Hearthlight works">
      <div className="fc-guide__card">
        <header className="fc-guide__head">
          <h2>How Hearthlight works</h2>
          <button type="button" className="cl-btn cl-btn--small" onClick={onClose}>Close ✕</button>
        </header>
        <p className="fc-guide__note">The game runs on the big screen. The class is dealt into crews of 3 or 4, up to 8 crews, and each crew shares one hero. One crewmate steers with Hearthlight's own controller on their device; every {DRIVE_MINUTES} minutes the next crewmate takes over. Everyone else answers maths questions: each right answer is a spark.</p>
        <h3 className="fc-guide__title">✨ Help for your hero</h3>
        <ul className="fc-guide__grid">
          {BOONS.map((k) => <li key={k}><span className="tr-fx-icon tr-fx-icon--emoji tr-fx-icon--big" aria-hidden="true">{BOON_WORDS[k].emoji}</span><b>{BOON_WORDS[k].name} <small>{BOON_WORDS[k].cost} ✨</small></b><span>{BOON_WORDS[k].how}</span></li>)}
        </ul>
        <p className="fc-guide__note">In the Starfall Festival's games, every boon is a point for the crew instead. The crews vote on their devices for what to play: the adventure, the festival games or the Festival Ring.</p>
        <HearthCredit />
      </div>
    </div>,
    document.body,
  );
}
