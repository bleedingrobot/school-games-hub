import { BATTLES, PAINTS, TANKS } from '../../../shared/boundshot/config';
import { won, type Stash } from '../../../shared/boundshot/road';
import { TankPicture } from './TankPicture';

/** Pick a tank and its paint. Locked ones say how to win them. */
export function TankPicker({ stash, onPick, small = false }: { stash: Stash; onPick: (p: { tank?: number; paint?: number }) => void; small?: boolean }) {
  const wins = won(stash);
  return (
    <>
      <ul className={small ? 'bsh-tanks bsh-tanks--small' : 'bsh-tanks'}>
        {TANKS.map((t, i) => {
          const open = wins >= t.after;
          return (
            <li key={t.id}>
              <button type="button" className={i === stash.tank ? 'bsh-tank bsh-tank--on' : 'bsh-tank'} aria-pressed={i === stash.tank} disabled={!open} onClick={() => onPick({ tank: i })}>
                <TankPicture tank={i} paint={open ? stash.paint : 0} size={small ? 62 : 92} locked={!open} />
                <b>{t.name}</b>
                <span>{open ? (small ? '' : t.about) : `🔒 Win ${t.after} battles`}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {!small && (
        <>
          <h3>Paint</h3>
          <ul className="bsh-paints">
            {PAINTS.map((p, i) => {
              const open = stash.total >= p.stars;
              return (
                <li key={p.name}>
                  <button type="button" className={i === stash.paint ? 'bsh-paint bsh-paint--on' : 'bsh-paint'} aria-pressed={i === stash.paint} disabled={!open} onClick={() => onPick({ paint: i })}>
                    <i style={{ background: p.colour ? `linear-gradient(135deg, ${p.colour} 60%, ${p.accent} 60%)` : `linear-gradient(135deg, ${TANKS[stash.tank].colour} 60%, ${TANKS[stash.tank].accent} 60%)` }} />
                    <b>{p.name}</b>
                    {!open && <span>🔒 {p.stars} ⭐</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}

export function Garage({ stash, onPick, onClose }: { stash: Stash; onPick: (p: { tank?: number; paint?: number }) => void; onClose: () => void }) {
  return (
    <div className="bsh-cover" onClick={onClose}>
      <section className="bsh-card bsh-card--wide" role="dialog" aria-modal="true" aria-labelledby="bsh-garage" onClick={(e) => e.stopPropagation()}>
        <header className="bsh-card__head">
          <h2 id="bsh-garage">Garage</h2>
          <span>⭐ {stash.total} of {BATTLES.length * 3}</span>
          <button type="button" className="bsh-btn bsh-btn--main" onClick={onClose} autoFocus>Done</button>
        </header>
        <TankPicker stash={stash} onPick={onPick} />
      </section>
    </div>
  );
}
