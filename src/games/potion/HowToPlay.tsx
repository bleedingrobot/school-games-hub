/** How to play, on its own page. Every number is read from the game's settings (shared/potion/config.ts). */
import { useEffect, useRef } from 'react';
import {
  BURST_SECONDS, COST_GROWTH, DECOR, MAGIC_CAP, MAGIC_PER_RIGHT, MAKERS, MILESTONES, NEW_SHOP_EASY_FROM, NEW_SHOP_MIN, RECIPE_AT, RECIPE_X, POINTS, QUICK_BREWS, SLOW_CAP, SLOW_SPEED, STONE_BONUS,
  WIZARD_EVERY,
  WIZARD_STAY,
  RIGHT_PER_DAY,
  RARE_BUBBLES,
  RARE_STAY,
  RARE_EVERY,
  CRAZY_ODDS,
  CRAZY_SECONDS,
  CRAZY_MAX,
  LUCKY_ANSWERS,
  LUCKY_ODDS,
  RUSH_ODDS,
  RUSH_SECONDS,
  SHINY_FINDS,
  RUSH_TIMES,
  SEASONAL_BUBBLES,
  SHINY_ODDS,
  SHINY_TIMES,
  STREAK_EVERY,
  STREAK_SECONDS,
  SHOP_SPELLS,
  FAST_EACH,
  CRYSTAL_AT,
  CRYSTAL_NAMES,
  CRYSTAL_SHOPS,
  FAST_ODDS,
  FAST_SECONDS,
  FAST_TAPS,
  EGG_WARMTH,
  PET_BONUS,
  ORDERS_PER_DAY,
  PET_LEVELS,
  PET_LEVEL_BONUS,
  LAB_POTIONS,
  LAB_BONUS,
  SUN_FROM,
  SPELL_LATE_SHOP,
  GIFT_SECONDS,
  GIFT_MAX,
  CAULDRON_EACH,
  SUN_UPGRADES,
} from '../../../shared/potion/config';
import { coinWords, timeWords } from '../../../shared/potion/engine';
import { makersWord, prizeWords } from './words';

export function HowToPlay({ onBack, onReplayGuide }: { onBack: () => void; onReplayGuide: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="ps-howto" aria-labelledby="ps-how-h">
      <header className="ps-howto__top">
        <h1 id="ps-how-h" className="ps-title" tabIndex={-1} ref={heading}>How to play</h1>
        <button type="button" className="ps-btn" onClick={onBack}>Back to the shop</button>
      </header>
      <section>
        <h2 className="ps-h2">Maths makes the magic</h2>
        <p>Every right answer brings a burst of coins ({BURST_SECONDS} seconds of everything your shop makes) and <b>{MAGIC_PER_RIGHT} seconds of magic</b>. With magic your shop works at full speed. It can hold up to {timeWords(MAGIC_CAP)} of magic.</p>
        <p>With no magic left, your shop still sells slowly ({Math.round(SLOW_SPEED * 100)}% speed), even when the game is closed, for up to {SLOW_CAP / 3600} hours. Come back to see what it made! There is no clock on the questions: take your time and think. You can get up to {RIGHT_PER_DAY} right answers a day. Once you have them all, your shop keeps selling slowly until tomorrow’s bubbles.</p>
      </section>
      <section>
        <h2 className="ps-h2">Grow your shop</h2>
        <p>Spend coins on potion-makers. Each one makes coins by itself. Every one you own makes the next one {Math.round((COST_GROWTH - 1) * 100)}% dearer. Owning {MILESTONES.join(', ')} of one kind doubles what that kind makes each time.</p>
        <p>Buy makers from the <b>shelf</b> along the bottom: tap a card to buy one. A gold 📜 or 💎 on a card buys its next Recipe or Crystal. <b>More</b> shows every maker, with ×10, Max and the quick brews.</p>
        <ol className="ps-howto__kinds">
          {MAKERS.map((m) => <li key={m.id}><b>{m.name}</b>: costs {coinWords(m.cost)} coins</li>)}
        </ol>
        <p><b>Recipes</b>: own {RECIPE_AT.join(', ')} of one kind to unlock its Recipes, then buy them with coins. Each one makes that kind several times better, and the cheaper the kind, the bigger its Recipe ({makersWord(0)} {RECIPE_X[0]}×, {makersWord(MAKERS.length - 1)} {RECIPE_X[RECIPE_X.length - 1]}×). Recipes go when you open a new shop.</p>
        <p><b>Crystals</b> (from your {CRYSTAL_SHOPS}th shop): own {CRYSTAL_AT.join(', ')} of one kind to unlock its Crystals, then buy them with coins, one after another. In order they are the {CRYSTAL_NAMES.join(', ')}: the {CRYSTAL_NAMES[0]} makes that kind twice as much, then 4×, 8×, 16× and 32× in all with the {CRYSTAL_NAMES[CRYSTAL_NAMES.length - 1]}. Crystals are kept for good, even when you open a new shop.</p>
        <p>A new kind opens once you own one of the kind before it. <b>Quick brews</b> ({QUICK_BREWS.length} ranks, from {coinWords(QUICK_BREWS[0].cost)} to {coinWords(QUICK_BREWS[QUICK_BREWS.length - 1].cost)} coins) make every right answer bring more.</p>
        <p><b>Rare bubbles</b> float up out of the cauldron now and then: {RARE_BUBBLES.length} kinds, from 1 in {RARE_BUBBLES[0].odds} to 1 in {RARE_BUBBLES[RARE_BUBBLES.length - 1].odds.toLocaleString('en-NZ')}. Each stays about {RARE_STAY} seconds, then drifts away. Pop one to keep it in your <b>Bubble Book</b>, then answer its question right for its prize: from {prizeWords(RARE_BUBBLES[0].seconds)} of everything your shop makes, up to {prizeWords(RARE_BUBBLES[RARE_BUBBLES.length - 1].seconds)} for the Wish bubble.</p>
        <p><b>Bubble charms</b>: every rare bubble you have ever found gives your shop a lasting charm, and they add up with each one (a shiny one counts {SHINY_FINDS} times). Most make every maker a little faster; others bring more crazy, lucky or rare bubbles, longer rushes, a bigger wizard's prize or more magic. The Bubble Book shows each charm. They are kept when you open a new shop.</p>
        <p><b>Crazy bubbles</b> (rainbow, with ×2 on them) float up about every {Math.round((CRAZY_ODDS * RARE_EVERY) / 30) / 2} minutes. Pop one and twice as many bubbles come for {CRAZY_SECONDS} seconds, rare ones too. Pop another while it lasts and it doubles again: ×4, ×8, up to ×{CRAZY_MAX}!</p>
        <p><b>Lucky bubbles</b> (green, with a clover) float up about every {Math.round((LUCKY_ODDS * RARE_EVERY) / 60)} minutes: pop one and your next {LUCKY_ANSWERS} right answers pay double. <b>Rush bubbles</b> (orange, ⚡) come about every {Math.round((RUSH_ODDS * RARE_EVERY) / 60)} minutes too: every maker works {RUSH_TIMES} times as fast for {RUSH_SECONDS} seconds.</p>
        <p><b>Fast fingers bubbles</b> (pink, 👆) come about every {Math.round((FAST_ODDS * RARE_EVERY) / 60)} minutes: pop one and you have {FAST_SECONDS} seconds to pop as many bubbles as you can, one tap each with no questions. Special and rare bubbles need {FAST_TAPS} taps. When time is up, one question pays for them all: {FAST_EACH} second of everything your shop makes for each bubble, plus every rare bubble's prize.</p>
        <p><b>Game bubbles</b> (gold, with a picture) bring a little game: Guess jar 🫙, Hidden number 🔢, Perfect pour 🧪, Treasure map 🗺️, Swelling bubble 🎈, Double or nothing 🎲, Madam Grizzle the rival witch 🧹 and Magic mirror 🪞. The shop waits while you play, and the better you do, the more coins you win. A green <b>Dragon egg</b> bubble 🥚 lands in your nest: get {EGG_WARMTH} answers right the same day to hatch a pet. Each kind of pet makes your whole shop {Math.round(PET_BONUS * 100)}% faster, for good.</p>
        <p>Get {STREAK_EVERY} right in a row and a <b>streak bubble</b> 🔥 floats up: the longer your streak, the bigger its prize ({STREAK_SECONDS} seconds of coins for each right answer in a row). A wrong answer starts the streak again.</p>
        <p>About 1 in {SHINY_ODDS} rare bubbles is <b>shiny</b>: it sparkles gold and its prize is {SHINY_TIMES} times as big. <b>Seasonal bubbles</b> only come at their time of year, like the {SEASONAL_BUBBLES.map((b) => b.name).join(' and ')} in December.</p>
        <p><b>The wizard</b> pops in about every {WIZARD_EVERY / 60} minutes and waits {WIZARD_STAY} seconds. Tap him (or his gold bubble) for his challenge question: get it right and your shop makes 7 times as much for 30 seconds, all at once. A miss costs nothing.</p>
      </section>
      <section>
        <h2 className="ps-h2">Moonstones and a new shop</h2>
        <p>The more coins you make, the more moonstones you can earn. When a new shop would give you at least {NEW_SHOP_MIN} moonstones (and at least as many as you have, or half as many from Shop {NEW_SHOP_EASY_FROM}), you can open one. You start again with no coins, makers or Recipes, but every moonstone makes everything {Math.round(STONE_BONUS * 100)}% faster, for ever.</p>
        <p><b>Decorate</b> your shop with moonstones (the Decorate tab in the Workshop 🧾): {DECOR.length} things to buy, from {DECOR[0].cost} to {coinWords(DECOR[DECOR.length - 1].cost)} moonstones. <b>Spending moonstones never slows your shop.</b> Your speed comes from every moonstone you have <b>earned</b>, so buying a decoration only changes how many you have <b>to spend</b>. Decorations stay for good, even in a new shop, and you can hide or show them.</p>
        <p><b>Spells</b> (the Spells tab in the Workshop) are bought with moonstones too and kept for good, and from Shop {SPELL_LATE_SHOP} most of them have more ranks: {SHOP_SPELLS.map((sp) => sp.name).join(', ')}. They slow or freeze bubbles, pop every bubble at once, warn you just before a rare bubble comes, make crazy and lucky bubbles last longer, bring more shiny ones, call the wizard, keep half your streak after a miss, catch a rare bubble you missed, or (Long brew, 10 levels) give each right answer more seconds of full speed.</p>
      </section>
      <section>
        <h2 className="ps-h2">The Workshop</h2>
        <p><b>Customer orders</b>: {ORDERS_PER_DAY} customers come in each day. Every right answer works on the first order. A finished order makes the Workshop button glow: tap the order to collect its tip. Special customers (a mermaid, a giant, a dragon rider) tip three times as much.</p>
        <p><b>Daily gift</b> 🎁: your first right answer each day brings a gift of {GIFT_SECONDS} seconds of coins for each school day in a row you play (up to {GIFT_MAX}). Weekends don’t break your run.</p>
        <p><b>Pets grow up</b>: every right answer helps each pet grow. At {PET_LEVELS.join(', ')} right answers a pet goes up a level, and each level makes your whole shop {Math.round(PET_LEVEL_BONUS * 100)}% faster. Level {PET_LEVELS.length} is fully grown.</p>
        <p><b>Potion lab</b> ⚗️: mix two ingredients (it costs coins) to find one of {LAB_POTIONS.length} potions. Each one found makes your whole shop {Math.round(LAB_BONUS * 100)}% faster, for good.</p>
        <p><b>Class cauldron</b> 🫕: your whole class fills it together, about {CAULDRON_EACH} right answers each a week. Fill it and everyone can take a prize. A new cauldron starts every Monday.</p>
        <p><b>Sunstones</b> ☀️: from shop {SUN_FROM}, every new shop also brings sunstones. They buy upgrades and sunstone spells kept for good: {SUN_UPGRADES.map((u) => u.name).join(', ')}. The Sunstones tab says what each one does. Golden hour gets its own button once a day.</p>
        <p><b>Event decorations</b> 🎉: a summer sandcastle, Matariki stars and a blossom tree are only on sale at their time of year, with their own seasonal bubbles.</p>
      </section>
      <section>
        <h2 className="ps-h2">Points</h2>
        <p>1 point for every {POINTS.rightPerPoint} right answers (up to {POINTS.answerPointsPerDay} a day), {POINTS.newKind} the first time you grow each new kind, {POINTS.newShop} for each new shop, and {POINTS.newBubble} for each new bubble in your Bubble Book. Your shop is kept for good.</p>
        <p><button type="button" className="ps-btn" onClick={onReplayGuide}>Show me again with Pip</button></p>
      </section>
    </section>
  );
}
