/**
 * My rewards (docs/QUEST-REWARDS-PLAN.md): what class quests and Century Club gave me, unused first. A Rename Scroll is
 * used through the profile's own-name part, so its button opens the name picker. A Century Chest is opened here: pick a
 * game, then a Double Turns Day or a coin pouch there (shared/century/rewards.ts).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { centuryArt } from '../century/art';
import { CHEST_GAMES, chestGame, type ChestPick } from '../../shared/century/rewards';
import { questKind } from '../../shared/quests/kinds';
import { COIN_POUCH, questReward, type CoinGame, type QuestReward } from '../../shared/quests/rewards';
import { questFrame } from '../../shared/quests/frames';
import { heroTitle } from '../../shared/quests/titles';
import { FriendlyError } from '../data/profile';
import { fetchMyQuestRewards, spendQuestReward, type MyQuestReward } from '../data/quests';
import './myRewards.css';

export function useMyQuestRewards() {
  const [rewards, setRewards] = useState<MyQuestReward[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let live = true;
    fetchMyQuestRewards()
      .then((list) => live && setRewards(list))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [round]);
  return { rewards, failed, unused: rewards?.filter((r) => !r.usedAt).length ?? 0, reload: () => setRound((n) => n + 1) };
}

const USE_WORDS: Record<QuestReward, string> = {
  scroll: '✏️ Make up my name',
  title: 'Pick my title',
  turns: 'Use it today',
  frame: 'Pick my frame',
  coins: 'Open it',
};

/** The game a reward is for: its quest's game, or the game picked for a chest. */
function gameOf(r: MyQuestReward): { name: string; card: string } | undefined {
  const kind = questKind(r.kind);
  if (kind) return { name: kind.game, card: kind.card };
  const g = chestGame(r.game);
  return g ? { name: g.name, card: g.id } : undefined;
}

const CHEST = { name: 'Century Chest', emoji: '🧰' };
const CHEST_ART = centuryArt('chest-closed');

/** A Century Chest: pick a game, then what it gives there. */
function ChestCard({ reward, onUsed }: { reward: MyQuestReward; onUsed: () => void }) {
  const [game, setGame] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const picked = chestGame(game);
  async function open(pick: ChestPick) {
    setBusy(true);
    setError(null);
    try {
      await spendQuestReward(reward.id, { game, pick });
      onUsed();
    } catch (e) {
      setError(e instanceof FriendlyError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="myrewards__ask">
      <label>
        Open it in{' '}
        <select value={game} onChange={(e) => setGame(e.target.value)} disabled={busy}>
          <option value="">Pick a game…</option>
          {CHEST_GAMES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      {picked?.lifts && (
        <button type="button" className="button button--primary" disabled={busy} onClick={() => void open('turns')}>
          ⏳ Double {picked.lifts} today
        </button>
      )}
      {picked?.pouch && (
        <button type="button" className="button button--primary" disabled={busy} onClick={() => void open('coins')}>
          💰 {picked.pouch}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

const pouchOf = (r: MyQuestReward) => (r.game && r.game in COIN_POUCH ? COIN_POUCH[r.game as CoinGame] : undefined);

/** What a pouch holds, in the game's own words: "200 credits". */
function pouchWords(r: MyQuestReward) {
  const pouch = pouchOf(r);
  if (!pouch) return 'game money';
  if (r.game === 'dragon-maths') return r.amount ? `${r.amount.toLocaleString('en-NZ')} gold` : `${pouch.amount} forest wins of gold`;
  return `${(r.amount ?? pouch.amount).toLocaleString('en-NZ')} ${pouch.money}`;
}

const nzToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

/** A Bonus Turns Day: ask first, because it only lasts until midnight. */
function TurnsCard({ reward, onUsed }: { reward: MyQuestReward; onUsed: () => void }) {
  const game = gameOf(reward);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function use() {
    setBusy(true);
    try {
      await spendQuestReward(reward.id, {});
      onUsed();
    } catch (e) {
      setError(e instanceof FriendlyError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  if (!asking) {
    return (
      <button type="button" className="button button--primary myrewards__use" onClick={() => setAsking(true)}>
        {USE_WORDS.turns}
      </button>
    );
  }
  return (
    <div className="myrewards__ask">
      <p>Unlimited turns in {game?.name ?? 'this game'} until midnight tonight. Use it now?</p>
      <button type="button" className="button button--primary" disabled={busy} onClick={() => void use()}>
        Yes, use it today
      </button>
      <button type="button" className="button button--light-outline" disabled={busy} onClick={() => setAsking(false)}>
        Not today
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function MyRewards({
  rewards,
  failed,
  onUse,
  onChanged,
}: {
  rewards: MyQuestReward[] | null;
  failed: boolean;
  onUse: (r: MyQuestReward) => void;
  onChanged: () => void;
}) {
  if (failed) return <p className="panel__empty">We couldn’t load your rewards.</p>;
  if (!rewards) return <p className="panel__empty">Loading…</p>;
  if (rewards.length === 0) {
    return <p className="panel__empty">Finish a class quest or your daily 100 in Century Club to earn a reward.</p>;
  }
  const waiting = rewards.filter((r) => !r.usedAt);
  const used = rewards.filter((r) => r.usedAt);
  const today = nzToday();
  const bonusToday = used.filter((r) => r.reward === 'turns' && r.day === today);
  return (
    <div className="myrewards">
      {bonusToday.map((r) => {
        const game = gameOf(r);
        return (
          <p key={r.id} className="myrewards__today">
            ⏳ {r.source === 'century' ? 'Double' : 'Unlimited'} turns in {game?.name ?? 'your game'} today!{' '}
            {game && (
              <Link to={`/${game.card}`} className="button button--play">
                Play {game.name}
              </Link>
            )}
          </p>
        );
      })}
      {waiting.length > 0 && (
        <ul className="myrewards__shelf">
          {waiting.map((r) => {
            if (r.reward === 'chest') {
              return (
                <li key={r.id} className="myrewards__card">
                  {CHEST_ART ? <img className="myrewards__chest" src={CHEST_ART} alt="" width={72} height={72} /> : <span className="myrewards__emoji" aria-hidden="true">{CHEST.emoji}</span>}
                  <strong>{CHEST.name}</strong>
                  <small>From your daily 100 in Century Club</small>
                  <ChestCard reward={r} onUsed={onChanged} />
                </li>
              );
            }
            const info = questReward(r.reward);
            const kind = questKind(r.kind);
            const game = gameOf(r);
            return (
              <li key={r.id} className="myrewards__card">
                <span className="myrewards__emoji" aria-hidden="true">{info?.emoji ?? '🎁'}</span>
                <strong>{info?.name ?? 'Reward'}</strong>
                {kind && <small>From {kind.game}: {kind.name}</small>}
                {r.source === 'century' && <small>From a Century Chest</small>}
                {info?.ready && r.reward === 'turns' && <TurnsCard reward={r} onUsed={onChanged} />}
                {info?.ready && r.reward === 'coins' && (
                  <p className="myrewards__pouch">
                    {pouchWords(r)} waiting in {game?.name ?? 'your game'}. Play to collect it!{' '}
                    {game && (
                      <Link to={`/${game.card}`} className="button button--play">
                        Play {game.name}
                      </Link>
                    )}
                  </p>
                )}
                {info?.ready && r.reward !== 'turns' && r.reward !== 'coins' && (
                  <button type="button" className="button button--primary myrewards__use" onClick={() => onUse(r)}>
                    {USE_WORDS[info.id]}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {used.length > 0 && (
        <details className="myrewards__used">
          <summary>Used ({used.length})</summary>
          <ul>
            {used.map((r) => (
              <li key={r.id}>
                {r.source === 'century' ? `${CHEST.emoji} ${CHEST.name} → ` : ''}
                {questReward(r.reward)?.emoji} {questReward(r.reward)?.name}
                {r.title && heroTitle(r.title) ? `: ${heroTitle(r.title)?.name}` : ''}
                {r.frame && questFrame(r.frame) ? `: ${questFrame(r.frame)?.name}` : ''}
                {r.reward === 'coins' ? `: ${pouchWords(r)} in ${gameOf(r)?.name ?? 'your game'}` : ''}
                {r.reward === 'turns' && r.day ? ` (${gameOf(r)?.name ?? ''}, ${r.day === today ? 'today' : r.day})` : ''}
                {r.kind ? ` · ${questKind(r.kind)?.name ?? ''}` : ''}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
