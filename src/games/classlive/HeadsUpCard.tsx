/**
 * Heads Up Numbers on the Class Live picker page and in the lobby (docs/HEADSUP-PLAN.md). Kept out of Projector.tsx so
 * other Class Live games built at the same time don't clash with it there.
 *
 * The lobby goes: pupils join, the teacher taps Make teams (teams of about 4 from whoever joined, and who keeps their
 * device), then Start.
 */
import { useState, type ComponentType } from 'react';
import { DEFAULT_CLUES_ON, DEFAULT_HEADSUP_LEVEL, DEFAULT_HU_LENGTH, HU_LENGTHS, type CluesOn, type HeadsUpLevel } from '../../../shared/classlive/headsup';
import type { HeadsUpPublic } from '../../../shared/classlive/headsupServer';
import { useEdgeChoice } from './EdgeChoice';
import { painted } from './paintedArt';
import './headsup.css';

export const headsUpPic = () => painted('pick', 'headsup', true) ?? painted('pick', 'stand', true);

export function HeadsUpCard({ busy, hostOk, onOpen, Art }: {
  busy: boolean;
  hostOk: boolean;
  onOpen: (body: Record<string, unknown>) => void;
  Art: ComponentType<{ pic: string | null }>;
}) {
  const headsupRun = useEdgeChoice('headsup');
  const [level, setLevel] = useState<HeadsUpLevel>(DEFAULT_HEADSUP_LEVEL);
  const [cluesOn, setCluesOn] = useState<CluesOn>(DEFAULT_CLUES_ON);
  const [length, setLength] = useState<number>(DEFAULT_HU_LENGTH);
  const chips = <T extends string | number,>(label: string, list: readonly T[], value: T, set: (v: T) => void, word: (v: T) => string = String) => (
    <div className="cl-opt">
      <span className="cl-opt__label">{label}</span>
      <div className="cl-chips" role="group" aria-label={label}>
        {list.map((v) => (
          <button key={String(v)} type="button" className={`cl-choice ${value === v ? 'cl-choice--on' : ''}`} aria-pressed={value === v} onClick={() => set(v)}>{word(v)}</button>
        ))}
      </div>
    </div>
  );
  return (
    <section className="cl-card cl-card--active" aria-label="Heads Up Numbers">
      <Art pic={headsUpPic()} />
      <h2 className="cl-card__name">🤔 Heads Up Numbers</h2>
      <p className="cl-card__blurb">One device a team. The holder puts it on their forehead or chest; the team gives maths clues until they guess the number.</p>
      <ul className="hu-card-how">
        <li>Pupils join on their own devices. Then you tap Make teams: teams of about 4, from whoever joined.</li>
        <li>Each team's first holder keeps their device. Everyone else puts theirs away. Then you tap Start.</li>
        <li>One number each: Got it or Pass, then the device says who to pass to and gives them 10 seconds.</li>
      </ul>
      {chips('Clues', ['junior', 'senior'] as const, level, setLevel, (v) => (v === 'junior' ? 'Junior (add, take, double)' : 'Senior (squares, times, ÷)'))}
      {chips('Clues show on', ['ipad', 'screen'] as const, cluesOn, setCluesOn, (v) => (v === 'ipad' ? 'The device' : 'The big screen'))}
      {chips('Timer', HU_LENGTHS, length, setLength, (v) => `${v} min`)}
      {headsupRun.node}
      <button type="button" className="cl-btn cl-btn--go" disabled={busy || !hostOk} onClick={() => onOpen({ length, level, cluesOn, ...headsupRun.extra })}>{busy ? 'Opening…' : 'Open the room'}</button>
    </section>
  );
}

/** The lobby's middle: who joined, then (after Make teams) the teams and who keeps their device. */
export function HeadsUpLobbyHead({ game, showNames, byCode }: { game: HeadsUpPublic; showNames: boolean; byCode?: boolean }) {
  if (!game.made) {
    return (
      <>
        <h1 className="cl-lobby__title">Heads Up Numbers</h1>
        <div className="cl-lobby__fact">Teams of about 4</div>
        <p className="cl-lobby__ask">{byCode ? 'Type the code to join.' : 'Join on your own device.'} When everyone is in, your teacher makes the teams.</p>
      </>
    );
  }
  return (
    <>
      <h1 className="cl-lobby__title">Heads Up Numbers</h1>
      <div className="cl-lobby__fact">{game.teams.length} {game.teams.length === 1 ? 'team' : 'teams'}</div>
      <div className="hu-lobby-teams">
        {game.teams.map((t) => (
          <div key={t.name} className="hu-lobby-team" style={{ borderColor: t.colour }}>
            <b style={{ color: t.colour }}>{t.name}</b>
            {showNames && t.device ? (
              <>
                <span className="hu-lobby-team__first">📱 {t.device.name} goes first and keeps their device</span>
                <span>{t.order.filter((p) => p.id !== t.device?.id).map((p) => p.name).join(', ')}</span>
              </>
            ) : <span>{t.size} players</span>}
          </div>
        ))}
      </div>
      <p className="cl-lobby__ask">Sit with your team. Only the 📱 device stays out. Everyone else, put yours away!</p>
    </>
  );
}
