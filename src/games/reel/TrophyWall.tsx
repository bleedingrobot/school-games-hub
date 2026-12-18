/** The Trophy wall tab: a grid of plaques. */
import { LEGENDS } from '../../../shared/reel/extras';
import type { PublicProgress } from './api';

export function TrophyWall({ progress: p }: { progress: PublicProgress }) {
  const legendsCaught = LEGENDS.filter((id) => p.log[id]).length;
  const monsters = Object.values(p.log).filter((e) => e?.v?.includes('monster')).length;
  const plaques: { label: string; value: string; icon: string; on: boolean }[] = [
    { label: 'Gold medals', value: String(p.golds), icon: '🥇', on: p.golds > 0 },
    { label: 'Monster kinds', value: String(monsters), icon: '🦈', on: monsters > 0 },
    { label: 'Rare looks', value: String(p.rareLooks), icon: '🌈', on: p.rareLooks > 0 },
    { label: 'Legends caught', value: `${legendsCaught} of ${LEGENDS.length}`, icon: '👑', on: legendsCaught > 0 },
    { label: 'Shinies', value: String(p.shinies), icon: '✨', on: p.shinies > 0 },
    { label: 'Treasure chests', value: String(p.chests), icon: '🧰', on: p.chests > 0 },
    { label: 'Sea serpent sightings', value: String(p.serpent), icon: '🐍', on: p.serpent > 0 },
    { label: 'Giants', value: String(p.giant), icon: '🐟', on: p.giant > 0 },
  ];
  return (
    <ul className="rb-plaques">
      {plaques.map((q) => (
        <li key={q.label} className="rb-plaque" data-on={q.on || undefined}>
          <span className="rb-plaque__icon" aria-hidden="true">{q.icon}</span>
          <span className="rb-plaque__value">{q.value}</span>
          <span className="rb-plaque__label">{q.label}</span>
        </li>
      ))}
    </ul>
  );
}
