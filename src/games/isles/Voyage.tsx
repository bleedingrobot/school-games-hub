/**
 * My islands (docs/plans/isles-expansions/PLAN.md, James 16 Dec 2026): every island the pupil has reached, to sail
 * back to any time, and, once a landmark is finished, the new islands they can pick from (kids choose which comes
 * next). Islands not found yet show misty. Sailing never uses a turn; each island keeps its own coins.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { THEME, THEMES, type ThemeId } from '../../../shared/isles/themes';
import { baseArt, pipArt, themeLook } from './art';
import { Art } from './Island';

export function Voyage({ here, reached, picks, busy, onSail, onBack }: {
  here: ThemeId;
  reached: ThemeId[];
  picks: number;
  busy: boolean;
  onSail: (to: ThemeId) => void;
  onBack: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const say = picks > 0
    ? `A new island has drifted into view! Pick ${picks === 1 ? 'one island' : `${picks} islands`} to sail to. Your other islands stay just as they are.`
    : `You're on ${THEME[here].name}. Sail back to any of your islands any time: everything on them is kept.`;
  return (
    <section className="si-voyage" aria-labelledby="si-voyage-title">
      <h2 id="si-voyage-title" ref={heading} tabIndex={-1}>My islands</h2>
      <div className="si-pipsays">
        <Art src={pipArt(picks > 0 ? 'cheer' : 'point')} className="si-pip" fallback={<span className="si-pip si-pip--drawn" aria-hidden="true" />} />
        <p>{say}</p>
      </div>
      <ul className="si-voyage__grid">
        {THEMES.map((t) => {
          const theme = THEME[t];
          const have = reached.includes(t);
          const canPick = !have && picks > 0;
          const look = themeLook(t);
          return (
            <li key={t} className={`si-voyage__card${t === here ? ' si-voyage__card--here' : ''}${!have && !canPick ? ' si-voyage__card--misty' : ''}`}>
              <span className="si-voyage__pic" style={{ background: look.sky ?? THEME.sky.sky } as CSSProperties} aria-hidden="true">
                <span className="si-voyage__base" style={look.filter ? { filter: look.filter } : undefined}>
                  <Art src={baseArt(2, t)} fallback={<span className="si-isle__drawn" />} />
                </span>
              </span>
              <strong>{have || canPick ? theme.name : '???'}</strong>
              <span>{have || canPick ? theme.line : `Finish a landmark to find this island.`}</span>
              {have || canPick ? <span className="si-voyage__landmark">Landmark: {theme.landmark}</span> : null}
              {t === here ? (
                <span className="si-voyage__here">You're here</span>
              ) : have || canPick ? (
                <button type="button" className={`button ${canPick ? 'button--primary' : 'button--light'}`} disabled={busy} onClick={() => onSail(t)}>
                  {canPick ? 'Sail there (new!)' : 'Sail there'}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <button type="button" className="button button--light si-close" onClick={onBack}>{picks > 0 ? 'Not yet, stay here' : 'Back to my island'}</button>
    </section>
  );
}
