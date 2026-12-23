/** Dungeon Scoundrel's panels on the map: heroes, the hideout, the charm book, getting ready for a go, and the welcome guide. */
import { useState } from 'react';
import { CHARMS, HEROES, HIDEOUT, hideoutCost, type Activity } from '../../../shared/scoundrel/config';
import { speak } from '../../speech';
import { Pic } from './Cards';
import { calmFocus } from './Goals';
import type { ScoundrelSave } from './save';
import { GUIDE, GUIDE_DONE, VOICE_FOLDER } from './words';

type Ask = (a: Activity) => Promise<boolean | null>;
type Put = (f: (s: ScoundrelSave) => ScoundrelSave) => void;

const joined = (save: ScoundrelSave, i: number) => save.heroes.includes(i);
export const heroWaiting = (save: ScoundrelSave, level: number) => HEROES.findIndex((h, i) => !joined(save, i) && h.after <= level);

export function Heroes({ save, level, ask, put, onClose }: { save: ScoundrelSave; level: number; ask: Ask; put: Put; onClose: () => void }) {
  const win = async (i: number) => {
    if (await ask('hero')) put((s) => ({ ...s, heroes: [...new Set([...s.heroes, i])].sort((a, b) => a - b), hero: i }));
  };
  return (
    <div className="scn-cover" onClick={onClose}>
      <section className="scn-panel scn-panel--wide" role="dialog" aria-modal="true" aria-labelledby="scn-heroes" onClick={(e) => e.stopPropagation()}>
        <h2 id="scn-heroes">Heroes</h2>
        <ul className="scn-heroes">
          {HEROES.map((h, i) => {
            const mine = joined(save, i);
            const open = h.after <= level;
            return (
              <li key={h.id} className={`${mine ? '' : 'scn-heroes__shut'}${save.hero === i ? ' scn-heroes__on' : ''}`}>
                <Pic folder="heroes" id={h.id} emoji={h.emoji} className="scn-pic--round" />
                <div><b>{h.name}</b>{h.perks.map((p) => <span key={p}>{p}</span>)}{h.power && <span>{h.power.emoji} <strong>{h.power.name}:</strong> {h.power.about}</span>}</div>
                {mine ? <button type="button" className="scn-btn" aria-pressed={save.hero === i} disabled={save.hero === i} onClick={() => put((s) => ({ ...s, hero: i }))}>{save.hero === i ? 'Ready!' : 'Pick'}</button>
                  : open ? <button type="button" className="scn-btn scn-btn--gold" onClick={() => void win(i)}>✨ Join up!</button> : <small>🔒 Clear floor {h.after}</small>}
              </li>
            );
          })}
        </ul>
        <div className="scn-btns"><button type="button" className="scn-btn scn-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

export function Hideout({ save, ask, put, onClose }: { save: ScoundrelSave; ask: Ask; put: Put; onClose: () => void }) {
  const buy = async (i: number) => {
    if (!await ask('upgrade')) return;
    put((s) => {
      const cost = hideoutCost(i, s.home[i]);
      return s.home[i] >= HIDEOUT[i].most || s.coins < cost ? s : { ...s, coins: s.coins - cost, home: s.home.map((n, at) => (at === i ? n + 1 : n)) };
    });
  };
  return (
    <div className="scn-cover" onClick={onClose}>
      <section className="scn-panel scn-panel--wide" role="dialog" aria-modal="true" aria-labelledby="scn-hideout" onClick={(e) => e.stopPropagation()}>
        <h2 id="scn-hideout">Your hideout</h2>
        <p>These help on every trip, for good. You have <b>🪙 {save.coins}</b></p>
        <div className="scn-choices scn-choices--two">
          {HIDEOUT.map((h, i) => {
            const have = save.home[i];
            const full = have >= h.most;
            const cost = hideoutCost(i, have);
            return (
              <button key={h.id} type="button" className="scn-choice" disabled={full || save.coins < cost} onClick={() => void buy(i)}>
                <span aria-hidden="true">{h.emoji}</span>
                <span className="scn-choice__words"><b>{h.name} <span className="scn-pips scn-pips--dark" role="img" aria-label={`${have} of ${h.most}`}>{Array.from({ length: h.most }, (_, n) => <i key={n} className={n < have ? 'on' : undefined} />)}</span></b><small>{h.about}</small></span>
                <strong>{full ? '✓' : `🪙 ${cost}`}</strong>
              </button>
            );
          })}
        </div>
        <div className="scn-btns"><button type="button" className="scn-btn scn-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

export function CharmBook({ found, onClose }: { found: readonly number[]; onClose: () => void }) {
  return (
    <div className="scn-cover" onClick={onClose}>
      <section className="scn-panel scn-panel--wide" role="dialog" aria-modal="true" aria-labelledby="scn-book" onClick={(e) => e.stopPropagation()}>
        <h2 id="scn-book">Charm book</h2>
        <p>{found.length} of {CHARMS.length} found. A charm goes in the book when you finish a trip with it.</p>
        <ul className="scn-book">{CHARMS.map((c, i) => (found.includes(i) ? <li key={c.id}><span aria-hidden="true">{c.emoji}</span><b>{c.name}</b><small>{c.about}</small></li> : <li key={c.id} className="scn-book__shut"><span aria-hidden="true">❔</span><small>Not found yet</small></li>))}</ul>
        <div className="scn-btns"><button type="button" className="scn-btn scn-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

/** Before a go: which hero? */
export function Ready({ title, about, save, put, half, onGo, onClose }: { title: string; about: string; save: ScoundrelSave; put: Put; half: boolean; onGo: () => void; onClose: () => void }) {
  const h = HEROES[save.hero];
  return (
    <div className="scn-cover" onClick={onClose}>
      <section className="scn-panel" role="dialog" aria-modal="true" aria-labelledby="scn-ready" onClick={(e) => e.stopPropagation()}>
        <h2 id="scn-ready">{title}</h2>
        <p>{about}</p>
        {save.heroes.length > 1 && (
          <>
            <div className="scn-crew">{save.heroes.map((i) => <button key={i} type="button" aria-pressed={save.hero === i} aria-label={HEROES[i].name} onClick={() => put((s) => ({ ...s, hero: i }))}><Pic folder="heroes" id={HEROES[i].id} emoji={HEROES[i].emoji} className="scn-pic--round" /></button>)}</div>
            <p><b>{h.name}.</b> {h.perks.join('. ')}.{h.power ? ` ${h.power.name}: ${h.power.about}` : ''}</p>
          </>
        )}
        {half && <p className="scn-said">Your other trip isn’t finished. Starting this one ends it.</p>}
        <div className="scn-btns">
          <button type="button" className="scn-btn" onClick={onClose}>Not yet</button>
          <button type="button" className="scn-btn scn-btn--main" onClick={onGo} ref={calmFocus}>Sneak in ▶</button>
        </div>
      </section>
    </div>
  );
}

export function Guide({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = GUIDE[n];
  const last = n === GUIDE.length - 1;
  return (
    <div className="scn-cover">
      <section className="scn-panel" role="dialog" aria-modal="true" aria-labelledby="scn-guide">
        <span className="scn-panel__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="scn-guide">{card.title}</h2>
        <p>{card.say}</p>
        <p className="scn-dots" aria-hidden="true">{GUIDE.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>
        <div className="scn-btns">
          <button type="button" className="scn-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="scn-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="scn-btn scn-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
