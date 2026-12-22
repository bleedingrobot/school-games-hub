/** How to play, over the farm. Every number is read from the game's settings (shared/hollow/config.ts). */
import { useEffect, useRef } from 'react';
import { BIG_FARM, BUILDINGS, CROPS, FAIR_LEVEL, FAIR_STALLS, HEARTS_AT, MAX_LEVEL, MAX_PLOTS, ORDER_SLOTS, ORDERS_PER_DAY, PLACES, POINTS, RAIN_MAX, RAIN_PER_RIGHT, RIGHT_PER_DAY, SLOW_CAP, SLOW_SPEED, START_PLOTS } from '../../../shared/hollow/config';

export function HowToPlay({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="hh-howto" aria-labelledby="hh-how-h">
      <header className="hh-howto__top">
        <h1 id="hh-how-h" className="hh-h" tabIndex={-1} ref={heading}>How to play</h1>
        <button type="button" className="hh-btn" onClick={onClose}>Back to the farm</button>
      </header>
      <h2 className="hh-h3">Maths makes the rain</h2>
      <p>Tap the rain cloud (or the well) for a question. Every right answer brings <b>{RAIN_PER_RIGHT} seconds of rain</b> and a few coins. Crops, animals and workshops all work at full speed while it rains. Keep answering in a row to store up to {RAIN_MAX / 60} minutes of rain, or go back to the farm whenever you like.</p>
      <p>With no rain your farm still grows slowly ({Math.round(SLOW_SPEED * 100)}% speed), even when the game is closed, for up to {SLOW_CAP / 3600} hours. There is no clock on the questions: take your time. You can get up to {RIGHT_PER_DAY} right answers a day.</p>
      <h2 className="hh-h3">Grow, harvest, sell</h2>
      <p>Pick a seed at the bottom, then tap an empty plot to plant it (or 🌱 Plant to fill every empty plot). Ripe crops bounce: tap them (or ✂️ Harvest) to put them in your barn. You start with {START_PLOTS} plots and can buy more, up to {MAX_PLOTS}.</p>
      <ul className="hh-howto__list">
        {CROPS.map((c) => <li key={c.id}><b>{c.name}</b> (level {c.level}): seeds {c.seed} coins, gives {c.yield}, sells for {c.sell} each</li>)}
      </ul>
      <p>The <b>market stand</b> buys anything for coins. The <b>orders board</b> has {ORDER_SLOTS} orders from the townsfolk: they pay much more, and give XP to level up. Skip an order you don’t like and a new one comes a minute later. You can fill {ORDERS_PER_DAY} orders a day.</p>
      <h2 className="hh-h3">Animals and workshops</h2>
      <ul className="hh-howto__list">
        {BUILDINGS.map((b) => <li key={b.id}><b>{b.emoji} {b.name}</b> (level {b.level}, {b.cost} coins): {b.blurb}</li>)}
      </ul>
      <h2 className="hh-h3">Fix the Valley</h2>
      <p>Tap 🏘️ Valley to rebuild the run-down places round your farm. Hand over crops, goods and coins a bit at a time. Every finished place helps your farm for good:</p>
      <ul className="hh-howto__list">
        {PLACES.map((p) => <li key={p.id}><b>{p.emoji} {p.name}</b> (level {p.level}): {p.perk}</li>)}
      </ul>
      <h2 className="hh-h3">Friends, gold and the fair</h2>
      <p><b>💛 Friends:</b> every order you fill for someone brings you closer to a heart, a gift and a story ({HEARTS_AT.length} hearts each). <b>✨ Golden book:</b> any harvest might hide a golden crop. Can you find all {CROPS.length}? <b>🎪 Harvest Fair:</b> from level {FAIR_LEVEL}, a new fair opens every Monday. Show crops and goods at its {FAIR_STALLS} stalls to win yellow, red and blue ribbons.</p>
      <h2 className="hh-h3">Levels and points</h2>
      <p>Harvests, orders and things you make give XP. Each level opens new seeds, buildings or recipes, up to level {MAX_LEVEL}. From level {BIG_FARM} you also need to fill some orders to level up. Points: 1 for every {POINTS.rightPerPoint} right answers (up to {POINTS.answerPointsPerDay} a day) {POINTS.levelUp} for each new level, {POINTS.place} for each place you fix and {POINTS.blueRibbon} for each blue ribbon. Your farm is kept for good.</p>
      <p className="hh-credit">Harvest Hollow is based on the open-source game <i>Harvest Hollow</i> by Krasimir Kralev (MIT licence). 3D models by Quaternius, Kenney and vertexcat (CC0). Music: “Champ de tournesol” by Komiku (CC0).</p>
    </section>
  );
}
