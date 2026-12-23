/** My cards (docs/RUMBLE-PLAN.md): every card there is, which are won, and the 20 each crew plays with. */
import { useState } from 'react';
import { CARDS, CREWS, type CrewId } from '../../../shared/rumble/cards';
import { DECK_COPIES, DECK_SIZE, goodDeck, RIVALS, starterDeck } from '../../../shared/rumble/config';
import { CardFace, cardSaid, Face, Picture, Words } from './Cards';
import { cardFrom, cardsOwned, crewFrom, deckOf, hasCrew, owns, type RumbleSave } from './save';
import type { Cue } from './sound';

const byCost = (a: number, b: number) => CARDS[a].cost - CARDS[b].cost || a - b;

/** The ready-made cards again for whatever is missing, so a deck is always full. */
function filled(deck: readonly number[], crew: CrewId): number[] {
  const next = [...deck];
  for (const n of starterDeck(crew)) if (next.length < DECK_SIZE && next.filter((x) => x === n).length < DECK_COPIES) next.push(n);
  return next;
}

export function Deck({ save, onSave, onClose, cue }: { save: RumbleSave; onSave: (crew: CrewId, deck: number[]) => void; onClose: () => void; cue: (c: Cue) => void }) {
  const [crew, setCrew] = useState<CrewId>(save.crew);
  const [deck, setDeck] = useState<number[]>(deckOf(save, save.crew));
  const [look, setLook] = useState<number | null>(null);
  const mine = hasCrew(save, crew);
  const all = CARDS.flatMap((c, n) => (!c.token && (c.crew === crew || c.crew === null) ? [n] : [])).sort((a, b) => Number(CARDS[a].crew === null) - Number(CARDS[b].crew === null) || byCost(a, b));
  const count = (n: number) => deck.filter((x) => x === n).length;
  const keep = (next: number[]) => { setDeck(next); if (goodDeck(next, crew)) onSave(crew, next); };
  const change = (n: number, by: 1 | -1) => {
    if (by > 0 && (deck.length >= DECK_SIZE || count(n) >= DECK_COPIES)) { cue('no'); return; }
    cue(by > 0 ? 'card' : 'pick');
    const next = [...deck];
    if (by > 0) next.push(n); else next.splice(next.indexOf(n), 1);
    keep(next);
  };
  const open = (c: CrewId) => { if (mine && deck.length < DECK_SIZE) onSave(crew, filled(deck, crew)); setCrew(c); setDeck(deckOf(save, c)); setLook(null); cue('pick'); };
  const close = () => { if (mine && deck.length < DECK_SIZE) onSave(crew, filled(deck, crew)); onClose(); };
  const seen = look === null ? null : CARDS[look];
  const from = look === null ? -1 : cardFrom(look);
  return (
    <div className="rmb-window rmb-deck">
      <header className="rmb-menu__top">
        <button type="button" className="rmb-chip" onClick={close}>← Back</button>
        <h1>My cards</h1>
        <span className="rmb-chip rmb-chip--flat">{cardsOwned(save)} of {CARDS.filter((c) => !c.token).length}</span>
      </header>
      <nav className="rmb-crews" aria-label="Crews">
        {CREWS.map((c, i) => (
          <button key={c.id} type="button" className="rmb-crew" aria-pressed={i === crew} style={{ '--crew': c.colour, '--crew-dark': c.dark } as React.CSSProperties} onClick={() => open(i as CrewId)}>
            <Face crew={i} size={48} /><b>{c.name}</b>{!hasCrew(save, i) && <small>🔒 Beat {RIVALS[crewFrom(i)].name}</small>}
          </button>
        ))}
      </nav>
      <p className="rmb-deck__about">{CREWS[crew].about} <b>{CREWS[crew].power.emoji} {CREWS[crew].power.name}:</b> {CREWS[crew].power.words}</p>
      {mine && (
        <div className="rmb-deck__bar" role="status">
          <b className={deck.length === DECK_SIZE ? 'rmb-deck__full' : 'rmb-deck__short'}>{deck.length} of {DECK_SIZE} cards</b>
          <span>{deck.length === DECK_SIZE ? 'Ready to play! To add a card, take one out first.' : `Add ${DECK_SIZE - deck.length} more.`}</span>
          {deck.length < DECK_SIZE && <button type="button" className="rmb-btn rmb-btn--small" onClick={() => { cue('card'); keep(filled(deck, crew)); }}>Fill it for me</button>}
        </div>
      )}
      <div className="rmb-deck__grid">
        {all.map((n) => {
          const got = owns(save, n);
          const c = CARDS[n];
          return (
            <div key={c.id} className={`rmb-slot${got ? '' : ' rmb-slot--locked'}${count(n) ? ' rmb-slot--in' : ''}`}>
              <button type="button" className="rmb-slot__card" onClick={() => { cue('pick'); setLook(n); }} aria-label={`${cardSaid(n)}${got ? '' : ' Not won yet.'}`}><CardFace card={n} /></button>
              {got && mine ? (
                <span className="rmb-slot__count">
                  <button type="button" disabled={!count(n)} aria-label={`Take out ${c.name}`} onClick={() => change(n, -1)}>−</button>
                  <b aria-label={`${count(n)} in your cards`}>{count(n)}</b>
                  <button type="button" disabled={count(n) >= DECK_COPIES || deck.length >= DECK_SIZE} aria-label={`Add ${c.name}`} onClick={() => change(n, 1)}>+</button>
                </span>
              ) : <small className="rmb-slot__count">{got ? 'Yours' : `Beat ${RIVALS[cardFrom(n)].name}`}</small>}
            </div>
          );
        })}
      </div>
      {seen && look !== null && (
        <div className="rmb-cover" onClick={() => setLook(null)}>
          <section className="rmb-panel" role="dialog" aria-modal="true" aria-labelledby="rmb-look" onClick={(e) => e.stopPropagation()}>
            <span className="rmb-panel__art"><Picture card={look} /></span>
            <h2 id="rmb-look">{seen.name}</h2>
            <p>✨ {seen.cost} {seen.cost === 1 ? 'spark' : 'sparks'}{seen.kind === 'critter' && <> · 💥 {seen.power} power · ❤️ {seen.hearts} hearts</>}</p>
            <p className="rmb-panel__words"><Words card={look} full /></p>
            {!owns(save, look) && from >= 0 && <p>🔒 Beat <b>{RIVALS[from].name}</b> to win it.</p>}
            <div className="rmb-row"><button type="button" className="rmb-btn rmb-btn--main" autoFocus onClick={() => setLook(null)}>OK</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
