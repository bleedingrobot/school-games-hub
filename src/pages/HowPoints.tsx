import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchRules, RANKS, type Rules } from '../data/progress';
import { gameLabel, POWER_CLASH_ON } from '../games/registry';

/**
 * "How points work", for students. The numbers come from the database, so this page
 * always says exactly what the scoring does.
 */
export function HowPoints() {
  const [rules, setRules] = useState<Rules | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    fetchRules()
      .then((r) => current && setRules(r))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, []);

  // In a white panel: straight on the red page the grey words could hardly be read.
  if (failed)
    return (
      <div className="how-points">
        <h1 className="page-title">How points work</h1>
        <div className="panel">
          <p className="panel__empty" role="alert">
            We couldn’t load this page just now. Please try again soon.
          </p>
        </div>
      </div>
    );
  if (!rules)
    return (
      <div className="how-points">
        <div className="panel">
          <p className="panel__empty" role="status">
            Loading…
          </p>
        </div>
      </div>
    );

  return (
    <div className="how-points">
      <h1 className="page-title">How points work</h1>

      <section className="panel" aria-labelledby="earn-title">
        <h2 id="earn-title" className="panel__title">
          Every game you finish earns points
        </h2>
        <table className="stats-table points-table">
          <caption>Points for each game</caption>
          <thead>
            <tr>
              <th scope="col">Playing</th>
              <th scope="col">Lose</th>
              <th scope="col">Draw</th>
              <th scope="col">Win</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['Very Easy bot', rules.bot['very-easy']],
                ['Easy bot', rules.bot.easy],
                ['Medium bot', rules.bot.medium],
                ['A friend', rules.friend],
              ] as const
            ).map(([who, p]) => (
              <tr key={who}>
                <th scope="row">{who}</th>
                <td>{p.lost}</td>
                <td>{p.drawn}</td>
                <td>{p.won}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="how-points__list">
          <li>
            <strong>Even losing earns points.</strong> Trying a harder bot earns more, and playing a friend earns the most.
          </li>
          <li>
            Bots can earn you up to <strong>{rules.botDailyCap} points a day</strong>. After that, bot games still count
            for achievements.
          </li>
          <li>
            Playing the same friend? Your first <strong>{rules.pairDailyLimit} games together each day</strong> earn
            points.
          </li>
          <li>
            Every achievement earns <strong>{rules.achievementPoints} bonus points</strong>.
          </li>
          <li>
            Games only count if you each make <strong>at least 10 moves</strong>. Leaving a game early earns nothing, and
            counts as a loss.
          </li>
        </ul>
      </section>

      {rules.space && (
        <section className="panel" aria-labelledby="space-points-title">
          <h2 id="space-points-title" className="panel__title">
            🚀 Wormholes &amp; Black Holes
          </h2>
          <p>
            This game is mostly luck, so you get the same points whether you come 1st or 4th. Just take part and finish
            the game!
          </p>
          <ul className="how-points__list">
            <li>
              Against bots: <strong>{rules.space.bot} points</strong> for each game you finish. These share the{' '}
              {rules.botDailyCap}-points-a-day limit with chess and checkers bots.
            </li>
            <li>
              Against classmates: <strong>{rules.space.friend} points</strong> for each game you finish. Your first{' '}
              {rules.space.friendDailyGames} games each day earn points.
            </li>
            <li>
              A game counts if you have at least <strong>{rules.space.minTurns} turns</strong> and stay to the end.
            </li>
            <li>
              It never changes your badges or the leaderboards. It does have its own achievements, worth{' '}
              {rules.achievementPoints} bonus points each.
            </li>
            <li>
              <strong>Mission Control maths</strong> (when it’s on) doesn’t earn points for right answers. A right answer
              helps your rocket, and a wrong one never costs you anything. Three achievements are about the maths: 10
              right answers, powering up a wormhole, and escaping half a black hole.
            </li>
          </ul>
        </section>
      )}

      {rules.card101 && (
        <section className="panel" aria-labelledby="card101-points-title">
          <h2 id="card101-points-title" className="panel__title">
            🃏 101
          </h2>
          <ul className="how-points__list">
            <li>
              Against bots: the <strong>same points as chess and checkers</strong> (the table above). They share the{' '}
              {rules.botDailyCap}-points-a-day limit. With more than one bot, winning means the lowest total of everyone.
            </li>
            <li>
              Against classmates: <strong>{rules.card101.friendWon} points</strong> for a win and{' '}
              <strong>{rules.card101.friendLost} points</strong> for finishing. Your first {rules.card101.friendDailyGames}{' '}
              games each day earn points.
            </li>
            <li>
              A game counts if it lasts at least <strong>{rules.card101.minRounds} full rounds</strong> and you stay to the
              end.
            </li>
            <li>
              It never changes your badges or the leaderboards. It has its own achievements, worth{' '}
              {rules.achievementPoints} bonus points each.
            </li>
          </ul>
        </section>
      )}

      {rules.powerClash && POWER_CLASH_ON && (
        <section className="panel" aria-labelledby="power-clash-points-title">
          <h2 id="power-clash-points-title" className="panel__title">
            ⚡ Tic-Tac-Toe: Power Clash
          </h2>
          <p>
            Luck and powers play a big part, so you get the same points whether you win or lose. Just take part and finish the
            match!
          </p>
          <ul className="how-points__list">
            <li>
              Against bots: <strong>{rules.powerClash.bot} points</strong> for each match you finish. These share the{' '}
              {rules.botDailyCap}-points-a-day limit with the other bot games.
            </li>
            {rules.powerClash.friend !== undefined && (
              <li>
                Against a classmate: <strong>{rules.powerClash.friend} points</strong> for each match you finish. Your first{' '}
                {rules.powerClash.friendDailyGames} matches each day earn points.
              </li>
            )}
            <li>
              A match counts when it is played to the end. Leaving part-way earns nothing, for you or your classmate.
            </li>
            <li>
              It never changes your badges or the leaderboards. It has its own achievements, worth {rules.achievementPoints}{' '}
              bonus points each.
            </li>
          </ul>
        </section>
      )}

      {rules.gemKeep && (
        <section className="panel" aria-labelledby="gem-keep-points-title">
          <h2 id="gem-keep-points-title" className="panel__title">
            💎 Gem Keep
          </h2>
          <ul className="how-points__list">
            <li>
              Win a level: <strong>{rules.gemKeep.won[0]}</strong>, <strong>{rules.gemKeep.won[1]}</strong> or{' '}
              <strong>{rules.gemKeep.won[2]} points</strong> for 1, 2 or 3 stars.
            </li>
            <li>
              Lose a level after reaching wave {rules.gemKeep.minWavesForLoss}: <strong>{rules.gemKeep.lost} point</strong>{' '}
              for trying.
            </li>
            <li>These share the {rules.botDailyCap}-points-a-day limit with games against bots.</li>
            <li>
              Passing Level Keys and collecting stars earns achievements, worth {rules.achievementPoints} bonus points
              each. Gem Keep has its own leaderboard for the most stars.
            </li>
          </ul>
        </section>
      )}

      {rules.monsters && (
        <section className="panel" aria-labelledby="monsters-points-title">
          <h2 id="monsters-points-title" className="panel__title">
            🐾 Maths Monsters
          </h2>
          <ul className="how-points__list">
            <li>
              Win a battle with a wild monster: <strong>1 point for every {rules.monsters.wildWinsPerPoint} you win</strong>.
            </li>
            <li>
              Beat a trainer: <strong>{rules.monsters.trainerWin} points</strong>.
            </li>
            <li>
              Win a Tower badge: <strong>{rules.monsters.badge} points</strong>, the first time only.
            </li>
            <li>These share the {rules.botDailyCap}-points-a-day limit with games against bots.</li>
            <li>
              Catching monsters, filling the monster book and winning badges earns achievements, worth{' '}
              {rules.achievementPoints} bonus points each. Maths Monsters has its own leaderboard for the most monsters collected.
            </li>
          </ul>
        </section>
      )}

      {rules.dragonMaths && (
        <section className="panel" aria-labelledby="dragon-maths-points-title">
          <h2 id="dragon-maths-points-title" className="panel__title">
            🐉 Dragon Maths
          </h2>
          <ul className="how-points__list">
            <li>
              Win fights in the forest: <strong>1 point for every {rules.dragonMaths.forestWinsPerPoint} you win</strong>.
            </li>
            <li>
              Beat a master and go up a level: <strong>{rules.dragonMaths.masterWin} points</strong>.
            </li>
            <li>
              Beat the Red Dragon: <strong>{rules.dragonMaths.dragonWin} points</strong>.
            </li>
            <li>Arena fights and maths questions don’t earn points, but a right answer helps you win.</li>
            <li>These share the {rules.botDailyCap}-points-a-day limit with games against bots.</li>
            <li>
              Beating masters, reaching high levels and beating the dragon earn achievements, worth {rules.achievementPoints} bonus
              points each. Dragon Maths has its own Warriors list and Hall of Heroes inside the game.
            </li>
          </ul>
        </section>
      )}

      {rules.clanQuest && (
        <section className="panel" aria-labelledby="clan-quest-points-title">
          <h2 id="clan-quest-points-title" className="panel__title">
            🛡️ Clan Quest
          </h2>
          <ul className="how-points__list">
            <li>
              Win fights in the Mines: <strong>1 point for every {rules.clanQuest.points.minesPerPoint} you win</strong>.
            </li>
            <li>
              Beat a boss: <strong>{rules.clanQuest.points.boss} points</strong>.
            </li>
            <li>
              Win a Friendly War: <strong>{rules.clanQuest.points.war} points</strong>.
            </li>
            <li>
              When your class builds something in the village, everyone who voted that week gets{' '}
              <strong>{rules.clanQuest.points.villageBuilt} points</strong>.
            </li>
            <li>Raids and maths questions don’t earn points, but a right answer helps your clan win.</li>
            <li>These share the {rules.botDailyCap}-points-a-day limit with games against bots.</li>
            <li>
              Clan Quest also gives your clan <strong>fame</strong> (for wins, bosses, wars, raids and village buildings), shown on its
              own Scoreboard inside the game. Fame never comes from maths scores. Eight achievements are worth {rules.achievementPoints}{' '}
              bonus points each.
            </li>
          </ul>
        </section>
      )}

      {/* New games describe their own points in plain sentences (hub_games in the database), so this page needs no change for them. */}
      {Object.entries(rules.hubGames ?? {}).map(([id, part]) => (
        <section key={id} className="panel" aria-labelledby={`${id}-points-title`}>
          <h2 id={`${id}-points-title`} className="panel__title">
            {gameLabel(id) ?? id}
          </h2>
          <ul className="how-points__list">
            {part.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ))}

      <section className="panel" aria-labelledby="points-for-title">
        <h2 id="points-for-title" className="panel__title">
          What points are for
        </h2>
        <ul className="how-points__list">
          <li>
            The main <Link to="/leaderboard">Leaderboard</Link> counts achievements: every one you hold, or the ones you earned this week.
            Achievements that measure maths level don’t count.
          </li>
          <li>
            <Link to="/leaderboard?board=effort">Hard workers</Link> counts the school days you finish a game on. Everyone who plays on
            4 or 5 school days in a week is named, and gets a 💪 beside their name.
          </li>
          <li>
            Your Chess and Checkers points this week put you on their <Link to="/leaderboard?board=games">game board</Link>. Everyone
            starts again each Monday.
          </li>
          <li>Because bot points stop at the daily limit, playing a little every day beats playing a lot in one go.</li>
          <li>Your points total stays on your profile. There are no levels any more: big feats win trophies instead.</li>
        </ul>
      </section>

      <section className="panel" aria-labelledby="trophies-title">
        <h2 id="trophies-title" className="panel__title">
          🏆 Trophies
        </h2>
        <ul className="how-points__list">
          <li>
            A trophy is won for <strong>one big feat in one game</strong>, like slaying the dragon in Dragon Maths. Your profile’s
            trophy cabinet shows how to win each one.
          </li>
          <li>
            Win it in one season and it’s <strong>bronze</strong>. Win it again in another season for <strong>silver</strong>,
            and a third time for <strong>gold</strong>. The seasons don’t have to be in a row.
          </li>
          <li>
            The very hardest feats also win a <strong>picture</strong> you can wear instead of your avatar, with a bronze, silver
            or gold ring.
          </li>
          <li>Pick up to three favourite trophies. They show beside your name on the leaderboard and in the lobby.</li>
          <li>Trophies stay for good, even at the start of a new school year. They don’t give points.</li>
        </ul>
        <Link to="/profile" className="link-button">
          See my trophies
        </Link>
      </section>

      <section className="panel" aria-labelledby="badges-title">
        <h2 id="badges-title" className="panel__title">
          Badges: Bronze, Silver, Gold and Champion
        </h2>
        <p>
          You have a hidden score for chess and another for checkers. Everyone starts in the same place, with a{' '}
          {RANKS.bronze.emoji} Bronze badge.
        </p>
        <ul className="how-points__list">
          <li>Only games against friends change it. Bot games never do.</li>
          <li>When you win, you take some of the other player’s score. When you lose, they take some of yours.</li>
          <li>
            Beat someone better than you and you climb a lot. Beat someone newer than you and you climb only a little.
          </li>
          <li>One game can never change it by much, so keep playing!</li>
        </ul>
        <ul className="badge-steps">
          <li>
            {RANKS.silver.emoji} <strong>Silver:</strong> win about 3 more games than you lose, against players at your
            level
          </li>
          <li>
            {RANKS.gold.emoji} <strong>Gold:</strong> about 8 more wins than losses
          </li>
          <li>
            {RANKS.champion.emoji} <strong>Champion:</strong> keep beating good players, and play at least{' '}
            {rules.championMinGames} games against friends
          </li>
        </ul>
      </section>

      <section className="panel" aria-labelledby="boards-title">
        <h2 id="boards-title" className="panel__title">
          Chess and checkers game boards
        </h2>
        <ul className="how-points__list">
          <li>
            <strong>This week:</strong> points earned since Monday. Play at least {rules.weeklyMinGames} games this week
            to be on it.
          </li>
          <li>
            <strong>All time:</strong> the best players against friends, by badge. Play at least {rules.allTimeMinGames}{' '}
            games against friends to be on it.
          </li>
          <li>
            <strong>Most improved:</strong> who climbed the most this week. Play at least {rules.improvedMinGames} games
            against friends this week.
          </li>
        </ul>
      </section>
      <p className="how-points__credits">
        <a href={`${import.meta.env.BASE_URL}licences.txt`} target="_blank" rel="noreferrer">
          Thank you to the people whose open source games we use
        </a>
      </p>
    </div>
  );
}
