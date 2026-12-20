/**
 * Christmas Spirit on the home page (docs/plans/xmas-spirit/PLAN.md): the school's Spirit meter lighting a big tree, my 10
 * challenges as baubles, the rewards ladder, snow once I've done 5, and a celebration (Bella, fanfare, Santa's sleigh for the
 * Christmas Legend) the first time I see a new win. Shown only to Years 4 to 6 and teachers, in December 2026 (the server
 * answers null otherwise). One call when the home page opens; nothing polls.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import {
  daysLeft,
  LEGEND_AT,
  meter,
  newRewards,
  SNOW_AT,
  XMAS_CHALLENGES,
  XMAS_MILESTONES,
  XMAS_REWARDS,
  xmasChallenge,
  type XmasReward,
} from '../../shared/xmas/challenges';
import { fetchMyXmas, type MyXmas } from '../data/xmas';
import { playSound } from '../games/sounds';
import { speak } from '../speech';
import { baubleArt, XMAS_BANNER, XMAS_SLEIGH, XMAS_TREE } from './art';
import { SAY_CHALLENGE, SAY_LEGEND, SAY_SNOW, VOICE_FOLDER } from './words';
import './xmas.css';

const SEEN_KEY = (me: string) => `xmas-spirit-seen:${me}`;

function readSeen(me: string): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY(me)) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveSeen(me: string, n: number) {
  try {
    localStorage.setItem(SEEN_KEY(me), String(n));
  } catch {
    // Private window: the celebration may show again. That's fine.
  }
}

/** `onFound` hears whether there is a card to show (the home page's Quests panel counts it). */
export function XmasSpirit({ me, onFound }: { me: string; onFound?: (found: boolean) => void }) {
  const [data, setData] = useState<MyXmas | null>(null);
  useEffect(() => {
    let live = true;
    fetchMyXmas()
      .then((answer) => live && setData(answer))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [me]);
  useEffect(() => onFound?.(!!data), [data, onFound]);
  return data ? <XmasCard me={me} data={data} /> : null;
}

/** The card itself, from the server's answer (preview/xmas draws it from a pretend one). */
export function XmasCard({ me, data }: { me: string; data: MyXmas }) {
  const [party, setParty] = useState<{ rewards: XmasReward[]; legend: boolean; done: string[] } | null>(() => {
    const done = data.challenges.filter((c) => c.done).map((c) => c.id);
    const seen = readSeen(me);
    return done.length > seen ? { rewards: newRewards(seen, done.length), legend: done.length >= LEGEND_AT && seen < LEGEND_AT, done } : null;
  });

  const won = data.challenges.filter((c) => c.done).length;
  const left = daysLeft(data.today);
  // Counts as seen the moment it shows, not when it's closed: a pupil who reloads or leaves without tapping the button
  // (or opens the site on a new address, where nothing is remembered yet) would otherwise hear Bella on every visit.
  useEffect(() => {
    if (party) saveSeen(me, party.done.length);
  }, [me, party]);

  return (
    <>
      {won >= SNOW_AT && <Snow />}
      <section className="xmas" aria-label="Christmas Spirit, a whole-school quest">
        <header className="xmas__head" style={XMAS_BANNER ? ({ '--xmas-banner': `url(${XMAS_BANNER})` } as CSSProperties) : undefined}>
          <div className="xmas__head-text">
            <p className="xmas__kicker">Whole-school quest · December</p>
            <h2 className="xmas__title">🎄 Christmas Spirit 🎄</h2>
            <p className="xmas__sub">
              {won >= LEGEND_AT ? '🎅 You are a Christmas Legend!' : `${won} of ${LEGEND_AT} challenges done`} · {left} day{left === 1 ? '' : 's'} left
            </p>
          </div>
        </header>

        <div className="xmas__body">
          <SchoolTree total={data.school} legends={data.legends} />

          <div className="xmas__mine">
            <ul className="xmas__baubles" aria-label="Your 10 Christmas challenges">
              {data.challenges.map((p) => {
                const c = xmasChallenge(p.id);
                if (!c) return null;
                const art = baubleArt(c.id);
                return (
                  <li key={c.id} className={`xmas-tile${p.done ? ' xmas-tile--done' : ''}`} style={{ '--bauble': c.colour } as CSSProperties}>
                    <Link to={`/${c.id}`} className="xmas-tile__link" aria-label={`${c.game}: ${c.goal}. ${p.done ? 'Done!' : `${p.count} of ${p.target}`}`}>
                      <span className="xmas-tile__bauble" aria-hidden="true">
                        {art ? <img src={art} alt="" loading="lazy" /> : <span className="xmas-tile__drawn">{c.emoji}</span>}
                        {p.done && <span className="xmas-tile__tick">✓</span>}
                      </span>
                      <span className="xmas-tile__game">{c.game}</span>
                      <span className="xmas-tile__goal">{c.goal}</span>
                      <span className="xmas-tile__bar" aria-hidden="true">
                        <span style={{ width: `${Math.round((100 * p.count) / Math.max(1, p.target))}%` }} />
                      </span>
                      <span className="xmas-tile__count">{p.done ? 'Done! ✨' : `${p.count} / ${p.target}`}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ol className="xmas__rewards" aria-label="Christmas rewards">
              {XMAS_REWARDS.map((r) => (
                <li key={r.at} className={`xmas-reward${won >= r.at ? ' xmas-reward--got' : ''}${r.at === LEGEND_AT ? ' xmas-reward--legend' : ''}`}>
                  <span className="xmas-reward__at">{r.at}</span>
                  <span className="xmas-reward__emoji" aria-hidden="true">{r.emoji}</span>
                  <span className="xmas-reward__text">{r.text}</span>
                </li>
              ))}
            </ol>
            {won > 0 && (
              <p className="xmas__wear">
                Wear your Christmas titles, frames and picture: <Link to="/profile#rewards">My rewards</Link>
              </p>
            )}
          </div>
        </div>
      </section>
      {party && (
        <Celebration
          {...party}
          onClose={() => {
            saveSeen(me, won);
            setParty(null);
          }}
        />
      )}
    </>
  );
}

/** The school's tree: each milestone lights more of it, from the presents up to the star. */
function SchoolTree({ total, legends }: { total: number; legends: number }) {
  const { reached, next } = meter(total);
  const lit = reached / XMAS_MILESTONES.length;
  const top = XMAS_MILESTONES[XMAS_MILESTONES.length - 1].at;
  return (
    <div className={`xmas-tree${reached === XMAS_MILESTONES.length ? ' xmas-tree--star' : ''}`}>
      <div className="xmas-tree__picture" style={{ '--lit': `${Math.round(100 - lit * 100)}%` } as CSSProperties} aria-hidden="true">
        {XMAS_TREE ? (
          <>
            <img className="xmas-tree__dark" src={XMAS_TREE} alt="" />
            <img className="xmas-tree__lit" src={XMAS_TREE} alt="" />
          </>
        ) : (
          <>
            <span className="xmas-tree__drawn xmas-tree__dark">🎄</span>
            <span className="xmas-tree__drawn xmas-tree__lit">🎄</span>
          </>
        )}
        <span className="xmas-tree__glow" />
      </div>
      <p className="xmas-tree__total">
        <strong>{total}</strong> Christmas Spirit
      </p>
      <span className="xmas-tree__meter" role="progressbar" aria-valuemin={0} aria-valuemax={top} aria-valuenow={Math.min(total, top)} aria-label="School Spirit meter">
        <span style={{ width: `${Math.min(100, (100 * total) / top)}%` }} />
      </span>
      <p className="xmas-tree__next">
        {next ? `Next for everyone: ${next.name} at ${next.at}` : '⭐ The whole school lit the star! ⭐'}
      </p>
      <ul className="xmas-tree__steps" aria-label="What the school has lit">
        {XMAS_MILESTONES.map((m, i) => (
          <li key={m.at} className={i < reached ? 'is-lit' : undefined} title={`${m.name} at ${m.at}`}>
            {i < reached ? '✨' : '•'} {m.name}
          </li>
        ))}
      </ul>
      <p className="xmas-tree__note">Every challenge anyone finishes adds 1. {legends > 0 && `🎅 ${legends} Christmas Legend${legends === 1 ? '' : 's'} so far!`}</p>
    </div>
  );
}

/** Snow falling over the whole home page (looks only: it never blocks a tap). */
function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: -((i * 7) % 12),
        time: 8 + ((i * 5) % 7),
        size: 0.7 + ((i * 3) % 5) * 0.2,
      })),
    [],
  );
  return (
    <div className="xmas-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span key={i} style={{ left: `${f.left}%`, animationDelay: `${f.delay}s`, animationDuration: `${f.time}s`, fontSize: `${f.size}rem` }}>
          ❄
        </span>
      ))}
    </div>
  );
}

function Celebration({ rewards, legend, done, onClose }: { rewards: XmasReward[]; legend: boolean; done: string[]; onClose: () => void }) {
  useEffect(() => {
    playSound('win');
    const t = window.setTimeout(() => playSound(legend ? 'shiny-max' : 'medal'), 700);
    speak(legend ? SAY_LEGEND : rewards.some((r) => r.at === SNOW_AT) ? SAY_SNOW : SAY_CHALLENGE, VOICE_FOLDER);
    return () => window.clearTimeout(t);
  }, [legend, rewards]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  return (
    <div className={`xmas-party${legend ? ' xmas-party--legend' : ''}`} role="dialog" aria-modal="true" aria-label={legend ? 'Christmas Legend!' : 'Christmas challenge complete!'}>
      <div className="xmas-party__confetti" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 53) % 97}%`, animationDelay: `${((i * 11) % 23) * 0.13}s` }}>
            {['🎁', '⭐', '❄️', '🔔', '🍬', '🎄', '✨'][i % 7]}
          </span>
        ))}
      </div>
      {legend && (
        <div className="xmas-party__sleigh" aria-hidden="true">
          {XMAS_SLEIGH ? <img src={XMAS_SLEIGH} alt="" /> : <span>🛷🦌🦌</span>}
        </div>
      )}
      <div className="xmas-party__card">
        <p className="xmas-party__big">{legend ? '🎅 CHRISTMAS LEGEND! 🎅' : '🎄 Christmas challenge complete! 🎄'}</p>
        <div className="xmas-party__baubles" aria-hidden="true">
          {done.map((id) => {
            const art = baubleArt(id, false);
            return art ? <img key={id} src={art} alt="" /> : <span key={id}>{xmasChallenge(id)?.emoji}</span>;
          })}
        </div>
        <p className="xmas-party__count">
          {done.length} of {XMAS_CHALLENGES.length} baubles on your tree
        </p>
        {rewards.length > 0 && (
          <ul className="xmas-party__rewards">
            {rewards.map((r) => (
              <li key={r.at}>
                <span aria-hidden="true">{r.emoji}</span> {r.text}
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="button button--primary xmas-party__ok" onClick={onClose} autoFocus>
          {legend ? 'Merry Christmas! 🎉' : 'Yay! 🎉'}
        </button>
      </div>
    </div>
  );
}
