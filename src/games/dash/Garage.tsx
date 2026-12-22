/** The cars, paints and roof toppers a pupil has won, to choose from. */
import { CAR_NAMES, CARS, PAINTS, PAINT_IDS, RIVALS, TOPS, TOP_NAMES, type Look } from '../../../shared/dash/config';
import { carsWon, paintsWon, topsWon, type DashSave } from '../../../shared/dash/league';
import { CarPicture } from './CarPicture';

/** What beating a rival gives, in words. */
export function giftName(rival: number): string {
  const { gift } = RIVALS[rival];
  return 'car' in gift ? CAR_NAMES[gift.car] : 'top' in gift ? TOP_NAMES[gift.top] : `${gift.paint[0].toUpperCase()}${gift.paint.slice(1)} paint`;
}

/** `small`: only what has been won, without the roof toppers, for the card before a race. */
export function Garage({ save, onLook, small = false }: { save: DashSave; onLook: (look: Look) => void; small?: boolean }) {
  const { look } = save;
  const cars = carsWon(save);
  const paints = paintsWon(save);
  const tops = topsWon(save);
  return (
    <div className="dd-garage">
      <div className="dd-hats" role="radiogroup" aria-label="Car">
        {CARS.filter((c) => !small || cars.includes(c)).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={look.car === c} className={look.car === c ? 'dd-hat dd-hat--on' : 'dd-hat'} disabled={!cars.includes(c)} onClick={() => onLook({ ...look, car: c })}>
            <CarPicture look={{ car: c, paint: look.paint, top: 'none' }} size={small ? 70 : 88} dark={!cars.includes(c)} />
            <span>{cars.includes(c) ? CAR_NAMES[c] : '?'}</span>
          </button>
        ))}
      </div>
      {!small && <h3>Paint</h3>}
      <div className="dd-swatches" role="radiogroup" aria-label="Paint">
        {PAINT_IDS.filter((p) => !small || paints.includes(p)).map((p) => (
          <button key={p} type="button" role="radio" aria-checked={look.paint === p} className={look.paint === p ? 'dd-swatch dd-swatch--on' : 'dd-swatch'} disabled={!paints.includes(p)}
            aria-label={paints.includes(p) ? p : `${p}, not won yet`} style={{ background: PAINTS[p] }} onClick={() => onLook({ ...look, paint: p })}>{paints.includes(p) ? '' : '🔒'}</button>
        ))}
      </div>
      {!small && (
        <>
          <h3>On the roof</h3>
          <div className="dd-hats" role="radiogroup" aria-label="On the roof">
            {TOPS.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={look.top === t} className={look.top === t ? 'dd-hat dd-hat--on' : 'dd-hat'} disabled={!tops.includes(t)} onClick={() => onLook({ ...look, top: t })}>
                <CarPicture look={{ ...look, top: t }} size={80} dark={!tops.includes(t)} />
                <span>{tops.includes(t) ? TOP_NAMES[t] : '?'}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
