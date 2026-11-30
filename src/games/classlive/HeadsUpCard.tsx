/**
 * Heads Up Numbers on the Class Live picker page and in the lobby (docs/HEADSUP-PLAN.md). Kept out of Projector.tsx so
 * other Class Live games built at the same time don't clash with it there.
 */
import { useState, type ComponentType } from 'react';
import { DEFAULT_CLUES_ON, DEFAULT_HEADSUP_LEVEL, DEFAULT_HU_TEAMS, DEFAULT_TURN, HU_TEAM_COUNTS, TURN_SECONDS, type CluesOn, type HeadsUpLevel } from '../../../shared/classlive/headsup';
import type { HeadsUpPublic } from '../../../shared/classlive/headsupServer';
import { painted } from './paintedArt';
import './headsup.css';

export const headsUpPic = () => painted('pick', 'headsup', true) ?? painted('pick', 'stand', true);

export function HeadsUpCard({ busy, hostOk, onOpen, Timer, Art }: {
  busy: boolean;
  hostOk: boolean;
  onOpen: (body: Record<string, unknown>) => void;
  Timer: ComponentType<{ length: number; setLength: (m: number) => void }>;
  Art: ComponentType<{ pic: string | null }>;
}) {
  const [teams, setTeams] = useState<number>(DEFAULT_HU_TEAMS);
  const [level, setLevel] = useState<HeadsUpLevel>(DEFAULT_HEADSUP_LEVEL);
  const [turn, setTurn] = useState<number>(DEFAULT_TURN);
  const [cluesOn, setCluesOn] = useState<CluesOn>(DEFAULT_CLUES_ON);
  const [length, setLength] = useState(10);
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
      <p className="cl-card__blurb">One iPad a team. The holder puts it on their forehead or chest; the team gives maths clues until they guess the number.</p>
      <ul className="hu-card-how">
        <li>Pupils sign in and join on one iPad per team, then pick the team on it. The site makes the teams.</li>
        <li>The iPad shows the number and clues to say, like "6 squared". The first clue is the holder's own ladder question.</li>
        <li>A teammate taps Got it or Pass. When time is up, the iPad and big screen say who to pass to.</li>
      </ul>
      {chips('Teams', HU_TEAM_COUNTS, teams, setTeams)}
      {chips('Clues', ['junior', 'senior'] as const, level, setLevel, (v) => (v === 'junior' ? 'Junior (add, take, double)' : 'Senior (squares, times, ÷)'))}
      {chips('Each turn', TURN_SECONDS, turn, setTurn, (v) => `${v} s`)}
      {chips('Clues show on', ['ipad', 'screen'] as const, cluesOn, setCluesOn, (v) => (v === 'ipad' ? 'The iPad' : 'The big screen'))}
      <Timer length={length} setLength={setLength} />
      <button type="button" className="cl-btn cl-btn--go" disabled={busy || !hostOk} onClick={() => onOpen({ length, teams, level, turn, cluesOn })}>{busy ? 'Opening…' : 'Open the room'}</button>
    </section>
  );
}

export function HeadsUpLobbyHead({ game, showNames, byCode }: { game: HeadsUpPublic; showNames: boolean; byCode?: boolean }) {
  return (
    <>
      <h1 className="cl-lobby__title">Heads Up Numbers</h1>
      <div className="cl-lobby__fact">{game.teams.length} teams</div>
      <div className="hu-lobby-teams">
        {game.teams.map((t) => (
          <div key={t.name} className="hu-lobby-team" style={{ borderColor: t.colour }}>
            <b style={{ color: t.colour }}>{t.name}</b>
            <span>{showNames ? t.order.map((p) => p.name).join(', ') : `${t.size} players`}</span>
          </div>
        ))}
      </div>
      <p className="cl-lobby__ask">{byCode ? 'Type the code to get on a team. Then sit with your team and pick it on one iPad.' : 'Sit with your team. One of you joins on an iPad and picks your team on it.'}</p>
    </>
  );
}
