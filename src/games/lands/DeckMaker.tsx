/** My deck (docs/LANDS-PLAN.md): pick two lands, then up to two of each card. A deck saves itself once it has 24 cards. */
import { useState } from 'react';
import { CARDS, DECK_CARDS, DECK_SIZE, LANDS, MOST_OF_ONE, readyDeck, WIZARDS } from '../../../shared/lands/config';
import { speak } from '../../speech';
import { CardFace, cardLabel } from './Cards';
import { calmFocus } from './Goals';
import { deckKey, deckOf, owns, type LandsSave } from './save';
import { cardSay, VOICE_FOLDER } from './words';

export function DeckMaker({ save, change, onClose }: { save: LandsSave; change: (f: (s: LandsSave) => LandsSave) => void; onClose: () => void }) {
  const [lands, setLands] = useState<number[]>(save.lands);
  const [cards, setCards] = useState<number[]>(() => deckOf(save).cards);
  const [look, setLook] = useState<number | null>(null);
  const full = lands.length === 2;
  const left = DECK_SIZE - cards.length;

  const keep = (l: number[], c: number[], own: boolean) => {
    setLands(l);
    setCards(c);
    if (l.length !== 2 || c.length !== DECK_SIZE) return;
    const pair = [l[0], l[1]] as [number, number];
    change((s) => {
      const decks = { ...s.decks };
      if (own) decks[deckKey(pair)] = c;
      else delete decks[deckKey(pair)];
      return { ...s, lands: pair, decks };
    });
  };
  const pickLand = (l: number) => {
    if (lands.includes(l)) { if (lands.length === 2) { setLands(lands.filter((x) => x !== l)); setCards([]); } return; }
    // A third land takes the place of the older one.
    const pair = lands.length === 2 ? [lands[1], l] : [...lands, l];
    const kept = !!save.decks[deckKey(pair)];
    keep(pair, pair.length === 2 ? deckOf(save, pair as [number, number]).cards : [], kept);
  };
  const add = (n: number) => { if (left > 0 && cards.filter((c) => c === n).length < MOST_OF_ONE) keep(lands, [...cards, n], true); };
  const take = (n: number) => { const i = cards.indexOf(n); if (i >= 0) keep(lands, cards.filter((_, j) => j !== i), true); };

  return (
    <div className="lands-cover" onClick={onClose}>
      <section className="lands-panel lands-panel--deck" role="dialog" aria-modal="true" aria-labelledby="lands-deck" onClick={(e) => e.stopPropagation()}>
        <header className="lands-deck__top">
          <h2 id="lands-deck">My deck</h2>
          <div className="lands-deck__lands" role="group" aria-label="Pick two lands">
            {LANDS.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={lands.includes(i)} aria-label={`${l.name}. ${l.about}`} onClick={() => pickLand(i)} style={{ '--land': l.colour } as React.CSSProperties}>
                <span aria-hidden="true">{l.emoji}</span><b>{l.name.split(' ').pop()}</b>
              </button>
            ))}
          </div>
          <p role="status">{!full ? 'Pick another land.' : left > 0 ? `Pick ${left} more ${left === 1 ? 'card' : 'cards'}. Your old deck stays until then.` : lands.map((l) => LANDS[l].about).join(' ')}</p>
        </header>
        <div className="lands-deck__cards">
          {CARDS.slice(0, DECK_CARDS).map((k, n) => ({ k, n })).filter(({ k }) => lands.includes(k.land)).sort((a, b) => a.k.land - b.k.land || a.k.cost - b.k.cost).map(({ k, n }) => {
            const mine = owns(save, n);
            const have = cards.filter((c) => c === n).length;
            return (
              <div key={k.id} className={`lands-pickcard${have ? ' lands-pickcard--in' : ''}${mine ? '' : ' lands-pickcard--locked'}`}>
                <button type="button" onClick={() => setLook(n)} aria-label={cardLabel(n)}><CardFace card={n} /></button>
                {mine ? (
                  <span className="lands-count">
                    <button type="button" aria-label={`One less ${k.name}`} disabled={!have} onClick={() => take(n)}>−</button>
                    <b>{have}</b>
                    <button type="button" aria-label={`One more ${k.name}`} disabled={have >= MOST_OF_ONE || left <= 0} onClick={() => add(n)}>+</button>
                  </span>
                ) : <small>Beat {WIZARDS[k.win as number].name}</small>}
              </div>
            );
          })}
        </div>
        <footer className="lands-btns lands-deck__foot">
          <strong>{cards.length}/{DECK_SIZE}</strong>
          <button type="button" className="lands-btn" disabled={!full} onClick={() => keep(lands, readyDeck(lands[0], lands[1], (n) => owns(save, n)), false)}>Make it for me</button>
          <button type="button" className="lands-btn lands-btn--main" ref={calmFocus} onClick={onClose}>Done</button>
        </footer>
        {look !== null && (
          <div className="lands-cover" onClick={() => setLook(null)}>
            <div className="lands-look" role="dialog" aria-modal="true" aria-label={CARDS[look].name} onClick={(e) => e.stopPropagation()}>
              <CardFace card={look} words />
              <div className="lands-btns">
                <button type="button" className="lands-say" onClick={() => speak(cardSay(CARDS[look]), VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                <button type="button" className="lands-btn lands-btn--main" ref={calmFocus} onClick={() => setLook(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
