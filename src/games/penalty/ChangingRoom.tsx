/** Penalty Shootout's changing room: animals, shirts, balls and dances. Fans open them; one right answer wins each. */
import { useState } from 'react';
import { ANIMALS, BALLS, DANCES, LOOK_KINDS, SHIRTS, type LookKind } from '../../../shared/penalty/config';
import { isWon, lookOf, nextLook, type PenaltySave } from '../../../shared/penalty/save';
import { DuoQuestion } from '../../duo/DuoQuestion';
import type { DuoMatchState } from '../../duo/useDuoMatch';
import { LookPicture } from './Bits';

const TITLES: Record<LookKind, string> = { animal: 'Animals', shirt: 'Shirts', ball: 'Balls', dance: 'Dances' };
const NAMES: Record<LookKind, readonly string[]> = { animal: ANIMALS.map((a) => a[0].toUpperCase() + a.slice(1)), shirt: SHIRTS, ball: BALLS, dance: DANCES };

export function ChangingRoom({ save, duo, onSave, onWon, onEarn, onClose }: {
  save: PenaltySave;
  duo: DuoMatchState;
  onSave: (s: PenaltySave) => void;
  onWon: (id: string) => void;
  onEarn: () => void;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<LookKind>('animal');
  const [asking, setAsking] = useState<{ id: string; name: string; go: number } | null>(null);
  const [said, setSaid] = useState('');
  const coming = nextLook(save);
  const waiting = (k: LookKind) => NAMES[k].some((_, i) => !isWon(save, k, i) && (lookOf(k, i)?.fans ?? 0) <= save.fans);
  return (
    <div className="pen-cover">
      <section className="pen-card pen-card--wide" role="dialog" aria-modal="true" aria-labelledby="pen-room-title">
        <header className="pen-card__head"><h2 id="pen-room-title">Changing room</h2><span>📣 {save.fans.toLocaleString('en-NZ')} fans</span><button type="button" className="pen-btn" onClick={onClose}>Back</button></header>
        <div className="pen-tabs" role="tablist">
          {LOOK_KINDS.map((k) => <button key={k} type="button" role="tab" aria-selected={kind === k} className={`pen-btn${kind === k ? ' pen-btn--main' : ''}`} onClick={() => setKind(k)}>{TITLES[k]}{waiting(k) && <span className="pen-dot"><span className="pen-hide">new</span></span>}</button>)}
        </div>
        <p role="status" className="pen-room__say">{said || (coming ? `Next: the ${coming.name.toLowerCase()} ${coming.kind}, at ${coming.fans.toLocaleString('en-NZ')} fans.` : 'Everything is open!')}</p>
        <ul className="pen-looks">
          {NAMES[kind].map((name, i) => {
            const won = isWon(save, kind, i);
            const look = lookOf(kind, i);
            const open = won || (look?.fans ?? 0) <= save.fans;
            const on = save.wear[kind] === i;
            return (
              <li key={name}>
                <button
                  type="button" disabled={!open} aria-pressed={on} className={`pen-look${on ? ' pen-look--on' : ''}${open && !won ? ' pen-look--new' : ''}`}
                  onClick={() => (won ? (onSave({ ...save, wear: { ...save.wear, [kind]: i } }), setSaid('')) : look && setAsking({ id: look.id, name, go: Date.now() }))}
                >
                  <span className={open ? undefined : 'pen-look__dark'}><LookPicture kind={kind} n={i} wear={save.wear} /></span>
                  <b>{name}</b>
                  <small>{on ? 'Wearing' : won ? 'Wear' : open ? 'Win it!' : `${look?.fans.toLocaleString('en-NZ')} fans`}</small>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {asking && (
        <DuoQuestion
          key={asking.go} duo={duo} game="penalty" activity="look" title="Win it!" note={`One right answer wins this: ${asking.name}.`} reward="It’s yours!"
          onDone={(r) => {
            if (r?.correct) { onWon(asking.id); setSaid(`${asking.name} is yours!`); } else setSaid('Not this time. Tap it to try again.');
            onEarn();
            setAsking(null);
          }}
        />
      )}
    </div>
  );
}
