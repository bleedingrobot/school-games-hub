/** The Sets tab: each collection set with a progress bar and its reward. */
import { SETS, SET_PEARLS, setDone } from '../../../shared/reel/extras';
import type { PublicProgress } from './api';

export function SetsTab({ progress }: { progress: PublicProgress }) {
  return (
    <ul className="rb-sets">
      {SETS.map((s) => {
        const have = s.shinies ? Math.min(progress.shinies, s.shinies) : s.ids.filter((id) => progress.log[id]).length;
        const need = s.shinies ?? s.ids.length;
        const done = progress.sets.includes(s.id);
        const ready = !done && setDone(s, progress.log, progress.shinies);
        return (
          <li key={s.id} className="rb-set" data-done={done || undefined}>
            <h3 className="rb-set__name">{s.name} {done && <span className="rb-set__done">Done</span>}</h3>
            <p className="rb-set__what">{s.shinies ? `Catch ${s.shinies} shiny fish.` : `Catch all ${need} kinds.`} {have} of {need}.</p>
            <div className="rb-bar" role="progressbar" aria-valuemin={0} aria-valuemax={need} aria-valuenow={have} aria-label={`${s.name}: ${have} of ${need}`}>
              <span style={{ width: `${Math.round((have / need) * 100)}%` }} />
            </div>
            <p className="rb-set__reward">Reward: {s.coins} coins and {SET_PEARLS} pearl{SET_PEARLS === 1 ? '' : 's'}</p>
            {ready && <p className="rb-set__what">Finished! Your reward comes on your next trip.</p>}
          </li>
        );
      })}
    </ul>
  );
}
