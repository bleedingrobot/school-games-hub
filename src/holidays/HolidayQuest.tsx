/**
 * A holiday quest on the home page (docs/plans/holiday-quests/PLAN.md), built from Christmas Spirit (src/xmas/XmasSpirit.tsx):
 * the holiday's banner and fact, the school meter lighting its picture, my challenges as tokens, the rewards ladder, and a
 * celebration the first time I see a new win (calm on ANZAC Day). Shown only to Years 4 to 6 and teachers while a quest's
 * window is on and a school admin has switched it on (the server answers null otherwise). The home page asks only on a day
 * inside a window, so the other days cost nothing.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import {
  holidayDaysLeft,
  holidayMeter,
  holidayNewRewards,
  holidayQuest,
  nzToday,
  questOn,
  type HolidayQuest as Quest,
  type HolidayReward,
} from '../../shared/holidays/quests';
import { fetchMyHoliday, type MyHoliday } from '../data/holidays';
import { playSound } from '../games/sounds';
import { speak } from '../speech';
import { holidayBanner, holidayScene, holidayToken } from './art';
import { VOICE_FOLDER } from './words';
import './holidays.css';

const SEEN_KEY = (me: string, quest: string, year: number) => `holiday-seen:${quest}:${year}:${me}`;

function readSeen(key: string): number {
  try {
    return Number(localStorage.getItem(key) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveSeen(key: string, n: number) {
  try {
    localStorage.setItem(key, String(n));
  } catch {
    // Private window: the celebration may show again. That's fine.
  }
}

/** The quest's colours as CSS variables. */
export const questStyle = (q: Quest, banner?: string) =>
  ({
    '--hol-sky': q.colours.sky,
    '--hol-deep': q.colours.deep,
    '--hol-glow': q.colours.glow,
    '--hol-ink': q.colours.ink,
    ...(banner ? { '--hol-banner': `url(${banner})` } : {}),
  }) as CSSProperties;

/** `onFound` hears whether there is a card to show (the home page's Quests panel counts it). */
export function HolidayQuest({ me, onFound }: { me: string; onFound?: (found: boolean) => void }) {
  const [data, setData] = useState<MyHoliday | null>(null);
  const on = !!questOn(nzToday());
  useEffect(() => {
    if (!on) return;
    let live = true;
    fetchMyHoliday()
      .then((answer) => live && setData(answer))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [me, on]);
  const quest = data && holidayQuest(data.quest);
  useEffect(() => onFound?.(!!quest), [quest, onFound]);
  return data && quest ? <HolidayCard me={me} data={data} quest={quest} /> : null;
}

/** The card itself, from the server's answer (preview/holidays draws it from a pretend one). */
export function HolidayCard({ me, data, quest }: { me: string; data: MyHoliday; quest: Quest }) {
  const all = quest.challenges.length;
  const key = SEEN_KEY(me, quest.id, data.year);
  const [party, setParty] = useState<{ rewards: HolidayReward[]; legend: boolean; done: string[] } | null>(() => {
    const done = data.challenges.filter((c) => c.done).map((c) => c.id);
    const seen = readSeen(key);
    return done.length > seen ? { rewards: holidayNewRewards(quest, seen, done.length), legend: done.length >= all && seen < all, done } : null;
  });

  const won = data.challenges.filter((c) => c.done).length;
  const left = holidayDaysLeft(data.ends, data.today);
  const banner = holidayBanner(quest.id);

  return (
    <>
      <section className={`hol hol--${quest.id}${quest.tint ? ' hol--tint' : ''}`} style={questStyle(quest)} aria-label={`${quest.name}, a whole-school quest`}>
        <header className="hol__head" style={banner ? ({ '--hol-banner': `url(${banner})` } as CSSProperties) : undefined}>
          <div className="hol__head-text">
            <p className="hol__kicker">Whole-school quest · {quest.holiday}</p>
            <h2 className="hol__title">
              {quest.emoji} {quest.name} {quest.emoji}
            </h2>
            <p className="hol__sub">
              {won >= all ? `${quest.emoji} You are a ${quest.legendName}!` : `${won} of ${all} ${quest.token.many}`} · {left} day{left === 1 ? '' : 's'} left
            </p>
          </div>
        </header>
        <p className="hol__fact">{quest.fact}</p>

        <div className="hol__body">
          <SchoolPicture quest={quest} total={data.school} legends={data.legends} />

          <div className="hol__mine">
            <ul className="hol__baubles" aria-label={`Your ${all} ${quest.name} challenges`}>
              {data.challenges.map((p) => {
                const i = quest.challenges.findIndex((x) => x.id === p.id);
                const c = quest.challenges[i];
                if (!c) return null;
                const art = holidayToken(quest.id, c.id);
                return (
                  <li
                    key={c.id}
                    className={`hol-tile${p.done ? ' hol-tile--done' : ''}`}
                    style={{ '--bauble': c.colour, '--hue': `${(i * 360) / all}deg` } as CSSProperties}
                  >
                    <Link to={`/${c.id}`} className="hol-tile__link" aria-label={`${c.name ? `${c.name}: ` : ''}${c.game}: ${c.goal}. ${p.done ? 'Done!' : `${p.count} of ${p.target}`}`}>
                      <span className="hol-tile__bauble" aria-hidden="true">
                        {art ? <img src={art} alt="" loading="lazy" /> : <span className="hol-tile__drawn">{c.emoji}</span>}
                        {p.done && <span className="hol-tile__tick">✓</span>}
                      </span>
                      {c.name && (
                        <span className="hol-tile__star">
                          {c.name}: {c.about}
                        </span>
                      )}
                      <span className="hol-tile__game">{c.game}</span>
                      <span className="hol-tile__goal">{c.goal}</span>
                      <span className="hol-tile__bar" aria-hidden="true">
                        <span style={{ width: `${Math.round((100 * p.count) / Math.max(1, p.target))}%` }} />
                      </span>
                      <span className="hol-tile__count">{p.done ? 'Done! ✨' : `${p.count} / ${p.target}`}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ol className="hol__rewards" aria-label={`${quest.name} rewards`}>
              {quest.rewards.map((r) => (
                <li key={r.at} className={`hol-reward${won >= r.at ? ' hol-reward--got' : ''}${r.at === all ? ' hol-reward--legend' : ''}`}>
                  <span className="hol-reward__at">{r.at}</span>
                  <span className="hol-reward__emoji" aria-hidden="true">{r.emoji}</span>
                  <span className="hol-reward__text">{r.text}</span>
                </li>
              ))}
            </ol>
            {won > 0 && (
              <p className="hol__wear">
                Wear your {quest.holiday} title, frame and picture: <Link to="/profile#rewards">My rewards</Link>
              </p>
            )}
          </div>
        </div>
      </section>
      {party && (
        <Celebration
          quest={quest}
          {...party}
          onClose={() => {
            saveSeen(key, won);
            setParty(null);
          }}
        />
      )}
    </>
  );
}

/** The school's picture: each milestone lights more of it, from the bottom up. */
function SchoolPicture({ quest, total, legends }: { quest: Quest; total: number; legends: number }) {
  const { reached, next } = holidayMeter(quest, total);
  const steps = quest.milestones.length;
  const lit = reached / steps;
  const top = quest.milestones[steps - 1].at;
  const scene = holidayScene(quest.id);
  return (
    <div className={`hol-tree${reached === steps ? ' hol-tree--star' : ''}`}>
      <div className="hol-tree__picture" style={{ '--lit': `${Math.round(100 - lit * 100)}%` } as CSSProperties} aria-hidden="true">
        {scene ? (
          <>
            <img className="hol-tree__dark" src={scene} alt="" />
            <img className="hol-tree__lit" src={scene} alt="" />
          </>
        ) : (
          <>
            <span className="hol-tree__drawn hol-tree__dark">{quest.emoji}</span>
            <span className="hol-tree__drawn hol-tree__lit">{quest.emoji}</span>
          </>
        )}
        <span className="hol-tree__glow" />
      </div>
      <p className="hol-tree__total">
        <strong>{total}</strong> {quest.token.many} for the {quest.meterName}
      </p>
      <span className="hol-tree__meter" role="progressbar" aria-valuemin={0} aria-valuemax={top} aria-valuenow={Math.min(total, top)} aria-label="School meter">
        <span style={{ width: `${Math.min(100, (100 * total) / top)}%` }} />
      </span>
      <p className="hol-tree__next">{next ? `Next for everyone: ${next.name} at ${next.at}` : `${quest.emoji} The whole school did it! ${quest.emoji}`}</p>
      <ul className="hol-tree__steps" aria-label="What the school has done">
        {quest.milestones.map((m, i) => (
          <li key={m.at} className={i < reached ? 'is-lit' : undefined} title={`${m.name} at ${m.at}`}>
            {i < reached ? '✨' : '•'} {m.name}
          </li>
        ))}
      </ul>
      <p className="hol-tree__note">
        Every challenge anyone finishes adds 1. {legends > 0 && `${quest.emoji} ${legends} ${quest.legendName}${legends === 1 ? '' : 's'} so far!`}
      </p>
    </div>
  );
}

function Celebration({ quest, rewards, legend, done, onClose }: { quest: Quest; rewards: HolidayReward[]; legend: boolean; done: string[]; onClose: () => void }) {
  useEffect(() => {
    if (!quest.calm) {
      playSound('win');
    }
    const t = window.setTimeout(() => playSound(legend && !quest.calm ? 'shiny-max' : 'medal'), 700);
    speak(legend ? quest.say.legend : quest.say.done, VOICE_FOLDER);
    return () => window.clearTimeout(t);
  }, [legend, quest]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  const all = quest.challenges.length;
  const bits = quest.confetti;
  const mark = quest.calm ? '' : '!';
  const big = legend
    ? `${quest.emoji} ${quest.legendName}${mark} ${quest.emoji}`
    : `${quest.emoji} ${quest.token.one[0].toUpperCase()}${quest.token.one.slice(1)} done${mark} ${quest.emoji}`;
  return (
    <div
      className={`hol-party${legend ? ' hol-party--legend' : ''}${quest.calm ? ' hol-party--calm' : ''}${quest.tint ? ' hol--tint' : ''}`}
      style={questStyle(quest)}
      role="dialog"
      aria-modal="true"
      aria-label={legend ? `${quest.legendName}!` : `${quest.name} challenge complete`}
    >
      <div className="hol-party__confetti" aria-hidden="true">
        {bits.length > 0 && Array.from({ length: 28 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 53) % 97}%`, animationDelay: `${((i * 11) % 23) * 0.13}s` }}>
            {bits[i % bits.length]}
          </span>
        ))}
      </div>
      <div className="hol-party__card">
        <p className="hol-party__big">{big}</p>
        <div className="hol-party__baubles" aria-hidden="true">
          {done.map((id) => {
            const i = quest.challenges.findIndex((c) => c.id === id);
            const art = holidayToken(quest.id, id);
            return art ? (
              <img key={id} src={art} alt="" style={{ '--hue': `${(i * 360) / all}deg` } as CSSProperties} />
            ) : (
              <span key={id}>{quest.challenges[i]?.emoji}</span>
            );
          })}
        </div>
        <p className="hol-party__count">
          {done.length} of {all} {quest.token.many}
        </p>
        {rewards.length > 0 && (
          <ul className="hol-party__rewards">
            {rewards.map((r) => (
              <li key={r.at}>
                <span aria-hidden="true">{r.emoji}</span> {r.text}
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="button button--primary hol-party__ok" onClick={onClose} autoFocus>
          {quest.ok}
        </button>
      </div>
    </div>
  );
}
