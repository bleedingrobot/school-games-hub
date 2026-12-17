/** How to play, on its own page. Every number is read from the game's settings (shared/toonflap/config.ts). */
import { useEffect, useRef } from 'react';
import { BUMP_PENALTY_STEPS, CHECK_BONUS_STEPS, GENTLE_SPEED, POTIONS_MAX, STEPS_PER_SECOND, TAILWIND_STEPS, UNLOCK_RUNS, EASY_LEVELS, DASH_CHECK_SECONDS, DASH_FEATHERS_MAX, SEASONAL_UNLOCK_RUNS, SKY_DASH_AFTER, SMASH_TAILWIND_STEPS, BOSS_HITS, BOSS_FLYER_WINS } from '../../../shared/toonflap/config';
import { BOSS_LEVELS, LEVELS, LEVELS2 } from '../../../shared/toonflap/levels';

const sec = (steps: number) => steps / STEPS_PER_SECOND;

export function HowToPlay({ onBack }: { onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="tf-howto" aria-labelledby="tf-how-h">
      <header className="tf-map__top">
        <h2 id="tf-how-h" className="tf-h" tabIndex={-1} ref={heading}>How to play</h2>
        <button type="button" className="tf-btn" data-key="enter esc" onClick={onBack}>Back</button>
      </header>
      <div className="tf-howto__body">
        <section>
          <h3 className="tf-h3">Flying</h3>
          <p>Tap, click or press <kbd>Space</kbd> to flap. Each flap lifts your bird up. Gravity pulls it down. Fly through the gaps to reach the nest. Your time counts up. Beat it next time!</p>
        </section>
        <section>
          <h3 className="tf-h3">Bumps</h3>
          <p>If you hit a wall, the floor or the top, it is just <strong>{sec(BUMP_PENALTY_STEPS)} seconds</strong> added. You never have to start again. Tap to fly on.</p>
        </section>
        <section>
          <h3 className="tf-h3">Checks</h3>
          <p>A perch is a check. Your bird lands and <strong>the clock stops</strong>. Answer the maths question. Get it right and <strong>{sec(CHECK_BONUS_STEPS)} seconds</strong> come off. Get it wrong and nothing is lost: you see the right answer.</p>
        </section>
        <section>
          <h3 className="tf-h3">Answer gaps</h3>
          <p>A sign shows a quick sum. The next wall has gaps with numbers. Fly through the one with the right answer for a tailwind: <strong>{sec(TAILWIND_STEPS)} seconds</strong> off. The first gap you fly through is your answer. The results tell you how you did.</p>
        </section>
        <section>
          <h3 className="tf-h3">Medals</h3>
          <p>Every finish earns a medal. Bronze, silver or gold, from your time. Few bumps and right answers are the way to gold.</p>
        </section>
        <section>
          <h3 className="tf-h3">Gentle wings 🪶</h3>
          <p>Slower ({Math.round(GENTLE_SPEED * 100)}% speed) and wider gaps. You can use it on any level. Finishing still opens the next level. Gold needs normal wings.</p>
        </section>
        <section>
          <h3 className="tf-h3">Flyers, trails and potions</h3>
          <p>Finish a level <strong>{UNLOCK_RUNS.easy} times</strong> to unlock its flyer ({UNLOCK_RUNS.hard} times from level {EASY_LEVELS + 1}). Win gold to make it shiny. Trails are earned too. They only change how your bird looks, never how it flies.</p>
          <p>Sometimes you earn a 🧪 revive potion. Hold up to {POTIONS_MAX}. Use one in a run to cancel a bump.</p>
        </section>
        <section>
          <h3 className="tf-h3">Sky Dash ☄️</h3>
          <p>Opens when you finish level {SKY_DASH_AFTER}. The classic way: <strong>one bump and the dash is over</strong>. It goes on and gets harder. Your score is how many walls you fly past. Every {DASH_CHECK_SECONDS} seconds there is a check: get it right for a <strong>spare feather</strong> 🪶 that saves you from one bump (hold up to {DASH_FEATHERS_MAX}). Bring a revive potion to come back once. Your best this season goes on your class board.</p>
        </section>
        <section>
          <h3 className="tf-h3">The 10 worlds</h3>
          <p>Finish a level to open the next one. <strong>One new level opens each day</strong>, so come back tomorrow for the next world. You can fly any open level as often as you like.</p>
          <ol className="tf-howto__levels">
            {LEVELS.map((l) => (
              <li key={l.id}><strong>{l.name}.</strong> {l.newThing}</li>
            ))}
          </ol>
        </section>
        <section>
          <h3 className="tf-h3">World 2: Toon Studios 🎬</h3>
          <p>Finish Cosmic Storm to open <strong>World 2</strong>: levels 11 to 20, each in a new cartoon style with something new to fly through. Right answers still take time off, and in Brick Town the right gap bursts the whole wall for <strong>{sec(SMASH_TAILWIND_STEPS)} seconds</strong> off. Each level has its own flyer, and gold on all 10 unlocks the <strong>Silver Screen Star</strong>.</p>
          <ol className="tf-howto__levels" start={11}>
            {LEVELS2.map((l) => (
              <li key={l.id}><strong>{l.name}.</strong> {l.newThing}</li>
            ))}
          </ol>
        </section>
        <section>
          <h3 className="tf-h3">Boss flights 💥</h3>
          <p>Each boss waits after a level: {BOSS_LEVELS.map((b) => `${b.boss?.name} (after ${[...LEVELS, ...LEVELS2].find((l) => l.id === b.boss?.after)?.name})`).join(', ')}. The boss hangs in the sky and throws things that push you. Fly through the <strong>right answer gap</strong> to hit it. <strong>{BOSS_HITS} hits</strong> and you win! Bumps only add time. They never end the fight. Beat a boss {BOSS_FLYER_WINS} times to unlock its flyer.</p>
        </section>
        <section>
          <h3 className="tf-h3">The Weekly Cup 🏆</h3>
          <p>Opens when you finish Donut Town. Each week has 3 levels, the same for everyone. Fly them any time from Monday to <strong>Friday 3 pm</strong>. Your best time on each one is added up, and your class board shows who is quickest. The top 3 in each class win a Toon Cup. Gentle wings flights do not count.</p>
        </section>
        <section>
          <h3 className="tf-h3">The Flyer Workshop 🎨</h3>
          <p>In the Hangar, pick a colour, a hat and a sticker for any flyer you have unlocked. Some hats and stickers are earned by beating bosses or finishing special levels. It only changes how your flyer looks, never how it flies.</p>
        </section>
        <section>
          <h3 className="tf-h3">Matariki Sky ⭐ and Easter Egg Sky 🥚</h3>
          <p>Two special skies that come once a year. <strong>Matariki Sky</strong> is a winter night sky, open in June and July. Collect the glowing stars as you fly. <strong>Easter Egg Sky</strong> is a bright spring sky, open in April. Find the hidden eggs. In both, 3 stars or eggs make a revive potion. Grab every one in a single flight to unlock a special flyer.</p>
        </section>
        <section>
          <h3 className="tf-h3">Christmas Coast 🎄</h3>
          <p>A special summer Christmas level, open in <strong>December and January</strong> once you have finished Toon Garden. Grab the 🎁 presents as you fly. Get every present in one flight to unlock the <strong>Santa Fantail</strong>. Finish it {SEASONAL_UNLOCK_RUNS} times for the <strong>Surf Sleigh</strong>, and win gold for a candy cane trail. Flyers you unlock stay all year.</p>
        </section>
      </div>
    </section>
  );
}
