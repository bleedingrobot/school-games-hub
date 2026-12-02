/**
 * My Century rewards on the Century Club page (James, 3 Dec 2026: "do the rewards and the chests in the century club
 * game"). The Century Chests and Rename Scrolls from Century Club, opened right here with the same cards as My rewards on
 * the profile. A Rename Scroll is used through the profile's name picker, so its button goes there. Asks again after each save.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { fetchMyQuestRewards, type MyQuestReward } from '../data/quests';
import { MyRewards } from '../quests/MyRewards';

export function ChestWaiting({ watch }: { watch: number }) {
  const [rewards, setRewards] = useState<MyQuestReward[] | null>(null);
  const [round, setRound] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    let live = true;
    fetchMyQuestRewards()
      .then((list) => live && setRewards(list.filter((r) => r.source === 'century')))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [watch, round]);
  if (!rewards || rewards.length === 0) return null;
  const waiting = rewards.filter((r) => !r.usedAt).length;
  return (
    <section className="cc-rewards" aria-label="My Century rewards">
      <h2 className="cc-rewards__title">
        🧰 My Century rewards{waiting > 0 ? <span className="cc-rewards__count">{waiting} to open</span> : null}
      </h2>
      <MyRewards rewards={rewards} failed={false} onChanged={() => setRound((n) => n + 1)} onUse={() => navigate('/profile#rewards')} />
    </section>
  );
}
