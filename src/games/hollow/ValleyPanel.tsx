/** Fix the Valley (docs/HOLLOW-PLAN.md section 7): the run-down places, what each still needs, and handing things over. */
import { PLACES, itemName, type PlaceKind } from '../../../shared/hollow/config';
import { placeDone, placesDone, type Farm } from '../../../shared/hollow/engine';
import { ItemPic } from './ItemPic';
import { paintUrl } from './ground';

/** A few coins are kept back for seeds. */
const KEEP_COINS = 50;
const have = (farm: Farm, item: string) => (item === 'coins' ? Math.max(0, farm.coins - KEEP_COINS) : farm.barn[item] ?? 0);
const left = (farm: Farm, p: PlaceKind, item: string) => p.needs[item] - (farm.valley[p.id]?.[item] ?? 0);

/** Could something useful be handed over now? Coins alone count only when they finish the coins. */
export const canGive = (farm: Farm, p: PlaceKind): boolean =>
  p.level <= farm.level && Object.keys(p.needs).some((k) => {
    const n = left(farm, p, k);
    return n > 0 && (k === 'coins' ? have(farm, k) >= n : have(farm, k) > 0);
  });

export function ValleyPanel({ farm, onGive, onShow }: { farm: Farm; onGive: (place: string, item: string, n: number) => void; onShow: (id: string) => void }) {
  const done = placesDone(farm);
  const next = PLACES.find((p) => p.level > farm.level);
  const shown = [
    ...PLACES.filter((p) => p.level <= farm.level && !placeDone(farm, p.id)),
    ...PLACES.filter((p) => placeDone(farm, p.id)),
  ];
  const scene = paintUrl('extras/valley-800') ?? paintUrl('extras/valley');
  return (
    <div>
      {scene && <img className="hh-banner" src={scene} alt="" />}
      <h2 className="hh-h">🏘️ Fix the Valley <small>{done} of {PLACES.length} fixed</small></h2>
      <p className="hh-note">The valley round your farm needs fixing up. Hand over crops, goods and coins a bit at a time. Each place you finish helps your farm for good.</p>
      <div className="hh-places">
        {shown.map((p) => {
          const fixed = placeDone(farm, p.id);
          const pic = paintUrl(`valley/${p.id}-${fixed ? 'after' : 'before'}`);
          return (
            <section key={p.id} className={`hh-place${fixed ? ' hh-place--done' : ''}`}>
              <button type="button" className="hh-place__pic" onClick={() => onShow(p.id)} aria-label={`Show me the ${p.name.toLowerCase()}`}>
                {pic ? <img src={pic} alt="" /> : <span aria-hidden="true">{fixed ? p.emoji : '🏚️'}</span>}
              </button>
              <div className="hh-place__body">
                <h3 className="hh-h3">{p.name} {fixed && '✓'}</h3>
                {!fixed && <p className="hh-note">{p.before}</p>}
                <p className="hh-place__perk">{fixed ? '⭐' : '🎁 When it’s fixed:'} {p.perk}</p>
                {!fixed && (
                  <ul className="hh-list">
                    {Object.entries(p.needs).map(([item, need]) => {
                      const n = left(farm, p, item);
                      const give = Math.min(n, have(farm, item));
                      return (
                        <li key={item} className="hh-give">
                          <span className="hh-give__what"><ItemPic id={item} /> {itemName(item)}</span>
                          <span className="hh-bar"><span style={{ width: `${((need - n) / need) * 100}%` }} /></span>
                          <small>{(need - n).toLocaleString('en-NZ')} of {need.toLocaleString('en-NZ')}</small>
                          {n <= 0 ? <b className="hh-have">✓</b> : (
                            <button type="button" className="hh-btn" disabled={give < 1} onClick={() => onGive(p.id, item, give)}>Give {give.toLocaleString('en-NZ')}</button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          );
        })}
        {next && <p className="hh-order hh-order--wait">🔒 {next.name}: opens at farm level {next.level}.</p>}
      </div>
    </div>
  );
}
