/** The Catch Book tab: cards grouped into sections, each with "x of y". */
import { FISH, FISH_IDS, kindOf, type FishId } from '../../../shared/reel/fish';
import { VARIANTS } from '../../../shared/reel/extras';
import { speak } from '../../speech';
import type { PublicProgress } from './api';
import { FishPic } from './FishPic';
import { whereToFish } from './FishLog';
import { VOICE_FOLDER } from './words';

const SHARKS: FishId[] = ['rig', 'schoolshark', 'elephantfish', 'stingray', 'eagleray', 'mako'];
const DEEP: FishId[] = ['hapuku', 'bluenose', 'albacore', 'ling', 'gemfish', 'ribbonfish', 'sunfish', 'frostfish', 'roughy'];

export const SECTIONS: { name: string; ids: FishId[] }[] = [
  { name: 'Fish', ids: FISH_IDS.filter((id) => kindOf(id) === 'fish' && !SHARKS.includes(id) && !DEEP.includes(id)) },
  { name: 'Sharks and rays', ids: SHARKS },
  { name: 'Deep sea', ids: DEEP },
  { name: 'Rock pools', ids: FISH_IDS.filter((id) => kindOf(id) === 'crab' || kindOf(id) === 'critter') },
  { name: 'Junk and trash', ids: FISH_IDS.filter((id) => kindOf(id) === 'junk' || kindOf(id) === 'trash') },
  { name: 'Specials', ids: FISH_IDS.filter((id) => kindOf(id) === 'special') },
  { name: 'Legends', ids: FISH_IDS.filter((id) => kindOf(id) === 'legend') },
];

const kg = (g: number) => `${(g / 1000).toFixed(g < 1000 ? 2 : 1)} kg`;

export function CatchBook({ progress }: { progress: PublicProgress }) {
  return (
    <div className="rb-book">
      {SECTIONS.filter((s) => s.ids.length > 0).map((s) => {
        const got = s.ids.filter((id) => progress.log[id]).length;
        return (
          <section key={s.name} className="rb-booksec" aria-label={s.name}>
            <h3 className="rb-booksec__h">{s.name} <span>{got} of {s.ids.length}</span></h3>
            <ul className="rb-logcards rb-logcards--book">
              {s.ids.map((id) => {
                const e = progress.log[id];
                const f = FISH[id];
                const k = kindOf(id);
                const showSize = k !== 'junk' && k !== 'trash' && k !== 'special';
                const looks = [...new Set(e?.v ?? [])];
                return (
                  <li key={id} className="rb-logcard" data-seen={e ? true : undefined}>
                    <FishPic id={id} width={120} height={72} dark={!e} label={e ? f.name : undefined} />
                    <p className="rb-logcard__name">{e ? f.name : '?'}</p>
                    {e && f.reo && <p className="rb-logcard__reo">{f.reo}</p>}
                    <p className="rb-logcard__line">
                      {e ? (
                        <>
                          {e.n} caught
                          {showSize && <> · best {kg(e.bestG)} <span className={`rb-medal rb-medal--${e.medal}`}>{e.medal}</span></>}
                        </>
                      ) : <span className="rb-dim">Not caught yet</span>}
                    </p>
                    {looks.length > 0 && (
                      <p className="rb-variants">{looks.map((v) => <span key={v} className="rb-variant" data-rare={VARIANTS[v].rare || undefined}>{VARIANTS[v].name}</span>)}</p>
                    )}
                    {e && <p className="rb-logcard__fact">{f.fact}</p>}
                    {e && <button type="button" className="rb-btn rb-btn--ghost rb-btn--small rb-hear" onClick={() => speak(f.fact, VOICE_FOLDER)}>Hear it</button>}
                    {!e && <p className="rb-logcard__hint">{whereToFish(id)}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
