/**
 * How to play, on the big screen before a Class Live game starts (James, 24 Nov 2026): one screen with a few big lines
 * and a picture each, for the game and the mode the teacher picked. Bella reads it line by line (each line lights up as
 * she says it). The class watches, then the teacher presses "Let's play!" to start.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenView } from '../../../shared/classlive/server';
import { SERPENT_LEVEL_ABOUT, SERPENT_LEVEL_NAMES } from '../../../shared/classlive/serpent';
import { speak, stopSpeaking } from '../../speech';
import { painted } from './paintedArt';
import { MAP_WORDS } from '../../../shared/classlive/corners';
import { HALL_WORDS } from '../../../shared/classlive/thrones';
import { MAP_WORDS as CLASH_WORDS } from '../../../shared/classlive/clash';
import { BAY_WORDS, isShark, SHARK } from '../../../shared/classlive/shark';
import { HOWTO, VOICE_FOLDER } from './voiceLines';
import { relaySheet } from './RelayCard';
import { hearthSheet } from './HearthCard';
import { LAVA_HOWTO, LAVA_MAP_SAY } from './lavaVoice';
import { LAVA_WORDS, MAX_BRICKS } from '../../../shared/classlive/lava';
import { ghostSheet } from './GhostCard';
import { crewSheet } from './CrewCard';

type Game = ScreenView['game'];
interface Step { icon: string; text: string; say: string }
interface Sheet { title: string; mode: string | null; modeSay: string | null; steps: Step[]; art: string | null }

const STAR_MODE: Record<string, string> = { small: 'Facts up to 5 times', middle: 'Facts up to 10 times', big: 'Facts up to 12 times', own: 'A fact your teacher picked' };

export function sheetFor(game: Game): Sheet {
  if (game.kind === 'stars') {
    const { x, y, p } = game.anchor;
    const H = HOWTO.stars;
    return {
      title: 'How to play Star Web', mode: STAR_MODE[game.level] ?? null, modeSay: null, art: painted('back', 'star-sky', true),
      steps: [
        { icon: '🌟', text: `We know ${x} × ${y} = ${p}.`, say: H[0] },
        { icon: '✏️', text: 'Use it to work out new facts: turn it round, double, halve, times by 10, or one more group.', say: H[1] },
        { icon: '✨', text: 'Send your fact. Each new one becomes a star on the big screen.', say: H[2] },
        { icon: '🐋', text: 'Light up every arm of the web to bring out the sky creature!', say: H[3] },
      ],
    };
  }
  if (game.kind === 'serpent') {
    const H = HOWTO.serpent;
    return {
      title: 'How to play Serpent Chain', mode: `${SERPENT_LEVEL_NAMES[game.chain.level]}: ${SERPENT_LEVEL_ABOUT[game.chain.level]}`, modeSay: HOWTO.serpentLevel[game.chain.level],
      art: painted('serpent', 'coil'),
      steps: [
        { icon: '🐍', text: `Start at ${game.chain.start}. Do each sum along the serpent, one box at a time.`, say: H[0] },
        { icon: '🔢', text: 'Write each answer on your device. You get two tries.', say: H[1] },
        { icon: '💎', text: 'Every right answer moves your gem up the serpent.', say: H[2] },
        { icon: '⚡', text: 'Right answers from the whole class wake the serpent. Reach the head, then keep going on the bonus tail!', say: H[3] },
      ],
    };
  }
  if (game.kind === 'relay') return relaySheet(game);
  if (game.kind === 'hearth') return hearthSheet();
  if (game.kind === 'stand') {
    const H = HOWTO.stand;
    return {
      title: 'How to play Stand Up If', mode: game.level === 'junior' ? 'Junior: > and <' : 'Senior: > < ≥ ≤', modeSay: null,
      art: painted('pick', 'stand', true) ?? painted('pick', 'mingle', true),
      steps: [
        { icon: '📱', text: 'Everyone plays on their own iPad.', say: H[0] },
        { icon: '🔢', text: 'Your iPad gives you a question and your own number. The big screen shows the sign.', say: H[1] },
        { icon: '🐊', text: 'Work out your answer, then check the sign. True for you? Tap Stand. Not true? Tap Sit.', say: H[2] },
        { icon: '🧍', text: 'On 3, 2, 1, everyone stands up or sits down for real, all at once!', say: H[3] },
        { icon: '🔥', text: 'Check your iPad. Get it right to keep your streak going!', say: H[4] },
      ],
    };
  }
  if (game.kind === 'headsup') {
    const H = HOWTO.headsup;
    return {
      title: 'How to play Heads Up Numbers', mode: `${game.level === 'junior' ? 'Junior' : 'Senior'} clues, one number each`, modeSay: null,
      art: painted('pick', 'headsup', true) ?? painted('pick', 'stand', true),
      steps: [
        { icon: '👥', text: 'Sit with your team. Only the 📱 device stays out. Everyone else, put yours away.', say: H[0] },
        { icon: '🤳', text: 'The device says who holds it. Hold it on your forehead or chest, screen facing your team. No peeking!', say: H[1] },
        { icon: '💬', text: `Your team sees your number and gives you maths clues, like "6 squared", until you say it.${game.cluesOn === 'screen' ? ' The clues are on the big screen: holders, face away from it!' : ''}`, say: H[2] },
        { icon: '✅', text: 'Got it? A teammate taps Got it. Stuck? Tap Pass.', say: H[3] },
        { icon: '🔁', text: 'Time to swap! Pass the device to the next person: you have 10 seconds. Most numbers wins!', say: H[4] },
      ],
    };
  }
  if (game.kind === 'hunt') {
    const H = HOWTO.hunt;
    return {
      title: 'How to play Code Hunt', mode: `${game.mode === 'compass' ? 'Compass Points · ' : ''}${game.stops} posters each${game.chest ? ' · Chest Code' : ''}`, modeSay: null,
      art: painted('pick', 'hunt', true),
      steps: [
        { icon: '👥', text: 'Sit with your team. Only the 📱 device stays out. Everyone else, put yours away.', say: H[0] },
        { icon: '✏️', text: 'The device says who solves. Answer your question to get coordinates, like F8.', say: H[1] },
        { icon: '🗺️', text: 'Find them on the map: the letter along the top, then the number down the side.', say: H[2] },
        { icon: '📷', text: 'Walk there, find the Code Hunt poster and scan its QR code.', say: H[3] },
        ...(game.mode === 'compass' ? [game.reo !== false
          ? { icon: '🧭', text: 'After the first poster, your clue is a compass direction from where you are: Raki north, Tonga south, Rāwhiti east, Uru west.', say: HOWTO.huntCompass[0] }
          : { icon: '🧭', text: 'After the first poster, your clue is a compass direction from where you are: north, south, east or west.', say: HOWTO.huntCompass[1] }] : []),
        ...(game.chest ? [{ icon: '🧰', text: 'Every poster gives a chest digit. Write it down! At the end, type your digits in order to open your chest.', say: HOWTO.huntChest[0] }] : []),
        { icon: '🏆', text: 'The right poster gives the next solver a question. Find all your posters first to win! Walk, don\'t run.', say: H[4] },
      ],
    };
  }
  if (game.kind === 'rocket') {
    const H = HOWTO.rocket;
    return {
      title: 'How to play Rocket Relay', mode: game.perRun === 1 ? '1 question a run' : `${game.perRun} questions a run`, modeSay: null,
      art: painted('pick', 'rocket', true) ?? painted('pick', 'relay', true),
      steps: [
        { icon: '🧍', text: 'Line up in your team at one end of the room.', say: H[0] },
        { icon: '📱', text: 'Your team iPad is at the other end. The big screen shows who runs next.', say: H[1] },
        { icon: '🏃', text: "Run to the iPad, tap I'm here, and answer your question.", say: H[2] },
        { icon: '🚀', text: 'A right answer boosts your rocket! Wrong? One more try.', say: H[3] },
        { icon: '🌕', text: 'Run back and tag the next runner. First rocket to the Moon wins!', say: H[4] },
      ],
    };
  }
  if (game.kind === 'jail' && game.mode === 'mingle') {
    const H = HOWTO.mingle;
    return {
      title: 'How to play Maths Mingle', mode: `${game.need} right answers to get back in`, modeSay: null,
      art: painted('pick', 'mingle', true) ?? painted('thrones', 'back-castle', true),
      steps: [
        { icon: '🎵', text: 'When the music plays, dance and mingle around the room.', say: H[0] },
        { icon: '➗', text: 'When it stops, the screen shows a sum. The answer is your group size!', say: H[1] },
        { icon: '👥', text: 'Quick, get into groups of that many before the countdown ends.', say: H[2] },
        { icon: '📱', text: `Left over? Go to a station, tap your name and get ${game.need} questions right.`, say: H[3] },
        { icon: '🎉', text: 'Your name flashes up on the big screen. Back into the mingle!', say: H[4] },
      ],
    };
  }
  if (game.kind === 'jail') {
    const H = HOWTO.jail;
    return {
      title: 'How to play Real-life Four Corners', mode: `${game.need} right answers to get back in`, modeSay: null,
      art: painted('pick', 'jail', true) ?? painted('corners', `map-${game.map}`, true),
      steps: [
        { icon: '🏫', text: 'We are playing Four Corners for real, in the classroom!', say: H[0] },
        { icon: '🏃', text: 'When the countdown starts, run to a corner. Freeze when it ends!', say: H[1] },
        { icon: '🎲', text: 'The dice picks a corner. Anyone in it, or in no corner, is out.', say: H[2] },
        { icon: '📱', text: `Out? Go to a jail station, tap your name and get ${game.need} questions right.`, say: H[3] },
        { icon: '🎉', text: 'Your name flashes up here. You are back in the game!', say: H[4] },
      ],
    };
  }
  if (game.kind === 'lava') {
    const H = LAVA_HOWTO;
    return {
      title: 'How to play Floor is Lava', mode: LAVA_WORDS[game.map].name, modeSay: LAVA_MAP_SAY[game.map], art: painted('pick', 'lava', true) ?? painted('lava', `lake-${game.map}`, true),
      steps: [
        { icon: '🕹️', text: 'Move your avatar with the joystick, or the arrow keys.', say: H[0] },
        { icon: '🔥', text: 'When tiles glow, get off them! When the countdown ends, they crack and sink.', say: H[1] },
        { icon: '🛶', text: 'Fall in and you wait on the raft for a friend to rescue you, or answer 5 questions to climb back.', say: H[2] },
        { icon: '🧮', text: `Before some rounds there is power-up time. Answer questions on your device: each right answer earns a brick (up to ${MAX_BRICKS}).`, say: H[3] },
        { icon: '🧱', text: 'In the run, tap lava beside you to build a bridge with 1 brick, or use 2 bricks to rescue a friend.', say: H[4] },
        { icon: '⚡', text: 'Run over a power-up, then tap the big button to switch it on. Stay up the most rounds to win!', say: H[5] },
      ],
    };
  }
  if (game.kind === 'thrones') {
    const H = HOWTO.thrones;
    return {
      title: 'How to play Musical Thrones', mode: HALL_WORDS[game.hall].name, modeSay: null, art: painted('pick', 'thrones', true) ?? painted('thrones', `hall-${game.hall}`, true),
      steps: [
        { icon: '🕹️', text: 'Move your avatar with the joystick, or the arrow keys.', say: H[0] },
        { icon: '💃', text: 'Dance while the music plays. Be on a glowing dance tile when it stops for a bonus crown.', say: H[1] },
        { icon: '🪑', text: 'When the music stops, thrones pop up in new places. Run and sit on one! There are fewer every round. Careful: a throne with eyes is a hungry mimic. It eats you!', say: H[2] },
        { icon: '🏰', text: 'Left standing? Answer 3 questions in the courtyard to come back. 3 right in a row wins a 🗡️ Crown thief!', say: H[3] },
        { icon: '⚡', text: 'Before some rounds: power-up time! Answer questions on your device to fill your bag (up to 3), then tap a power-up while the music plays.', say: H[4] },
        { icon: '👑', text: 'A throne is 1 crown, a golden throne is 3. Most crowns wins!', say: H[5] },
      ],
    };
  }
  if (game.kind === 'clash') {
    const H = HOWTO.clash;
    const teams = (['Red', 'Blue', 'Green', 'Yellow'] as const).slice(0, game.teams).join(', ');
    return {
      title: 'How to play Colour Clash', mode: `${CLASH_WORDS[game.map].name} · ${game.teams} teams: ${teams}`, modeSay: null,
      art: painted('pick', 'clash', true) ?? painted('clash', `map-${game.map}`, true),
      steps: [
        { icon: '🕹️', text: 'You are on a colour team. Move with the joystick, or the arrow keys.', say: H[0] },
        { icon: '🎨', text: 'Every tile you run over turns your team colour.', say: H[1] },
        { icon: '⚡', text: 'Before each round, answer questions on your device. Each right answer earns a paint bomb (up to 3).', say: H[2] },
        { icon: '💣', text: 'While painting, tap 💣 to splat your colour all around you. No questions!', say: H[3] },
        { icon: '🎁', text: 'Run over a power-up, then tap it to switch it on.', say: H[4] },
        { icon: '🏆', text: 'When the time is up we count the paint. Most rounds won wins!', say: H[5] },
      ],
    };
  }
  if (game.kind === 'ghost') return ghostSheet(game);
  if (game.kind === 'crew') return crewSheet();
  // Shark Bay
  if (isShark(game)) {
    const H = HOWTO.shark;
    return {
      title: 'How to play Shark Bay', mode: BAY_WORDS[game.bay].name, modeSay: null, art: painted('pick', 'shark', true),
      steps: [
        { icon: '🕹️', text: 'Swim your avatar with the joystick, or the arrow keys.', say: H[0] },
        { icon: '🌀', text: 'The bay has four coloured quarters. They slowly spin round!', say: H[1] },
        { icon: '⏱️', text: 'Get to a quarter before the countdown ends. Do not stay on the jetty!', say: H[2] },
        { icon: '🦈', text: `${SHARK} strikes one quarter. Anyone in it, or on the jetty, goes to the shark cave.`, say: H[3] },
        { icon: '⛵', text: 'Hide under a boat to be safe, but boats only have a few seats! In the cave, answer 3 questions to swim back out.', say: H[4] },
      ],
    };
  }
  if (game.kind === 'corners') {
    const H = HOWTO.corners;
    return {
      title: 'How to play Four Corners', mode: MAP_WORDS[game.map].name, modeSay: null, art: painted('pick', 'corners', true) ?? painted('corners', `map-${game.map}`, true),
      steps: [
        { icon: '🕹️', text: 'Move your avatar with the joystick, or the arrow keys.', say: H[0] },
        { icon: '⏱️', text: 'Get to a corner before the countdown ends!', say: H[1] },
        { icon: '🎲', text: 'The dice picks a corner. Anyone there, or in no corner, goes to jail.', say: H[2] },
        { icon: '🔒', text: 'In jail, answer 3 questions to come back.', say: H[3] },
        { icon: '⚡', text: 'Grab power-ups, then answer a question in a corner to switch them on. Most safe rounds wins!', say: H[4] },
      ],
    };
  }
  const H = HOWTO.mural;
  return {
    title: 'How to play Mystery Mural', mode: null, modeSay: null, art: painted('back', 'gallery', true),
    steps: [
      { icon: '🖼️', text: 'A mystery picture is hiding under the tiles.', say: H[0] },
      { icon: '✅', text: 'Answer maths questions on your device. Each right answer flips a tile. You can see your tiles on your device.', say: H[1] },
      { icon: '⏱️', text: 'Keep answering until the time is up. The more tiles we flip, the more we see.', say: H[2] },
      { icon: '🤔', text: 'Then read the six riddles and pick the one that fits the picture!', say: H[3] },
    ],
  };
}

export function HowTo({ game, players, muted, onPlay, onBack }: { game: Game; players: number; muted: () => boolean; onPlay: () => void; onBack: () => void }) {
  // The screen updates as pupils join: the reading must not restart, so it keys on the game's kind only.
  const sheet = useMemo(() => sheetFor(game), [game]);
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const [at, setAt] = useState(-1);
  // Bella reads the title's lines in turn; each line lights up while she says it.
  useEffect(() => {
    const sh = sheetRef.current;
    const lines = [...sh.steps.map((s) => s.say), ...(sh.modeSay ? [sh.modeSay] : [])];
    let dead = false;
    let timer = 0;
    let step = -1;
    const next = (i: number) => {
      if (dead || i <= step) return;
      step = i;
      setAt(i);
      if (i >= lines.length) return;
      // Never stuck on a line: move on after a while even if the clip never says it has ended.
      timer = window.setTimeout(() => next(i + 1), mutedRef.current() ? 2600 : 9000);
      if (!mutedRef.current()) speak(lines[i], VOICE_FOLDER, () => { window.clearTimeout(timer); timer = window.setTimeout(() => next(i + 1), 350); });
    };
    timer = window.setTimeout(() => next(0), 500);
    return () => { dead = true; window.clearTimeout(timer); stopSpeaking(); };
  }, [game.kind, isShark(game)]);
  const play = () => { stopSpeaking(); onPlay(); };
  return (
    <div className={`cl-how cl-how--${game.kind}`} role="dialog" aria-label={sheet.title}>
      {sheet.art && <div className="cl-how__art" style={{ backgroundImage: `url(${sheet.art})` }} aria-hidden="true" />}
      <div className="cl-how__card">
        <h1 className="cl-how__title">{sheet.title}</h1>
        {sheet.mode && <p className={`cl-how__mode ${at >= sheet.steps.length ? 'cl-how__mode--on' : ''}`}>{sheet.mode}</p>}
        <ol className="cl-how__steps">
          {sheet.steps.map((s, i) => (
            <li key={i} className={`cl-how__step ${at === i ? 'cl-how__step--on' : ''} ${at > i ? 'cl-how__step--done' : ''}`} style={{ animationDelay: `${0.15 + i * 0.18}s` }}>
              <span className="cl-how__icon" aria-hidden="true">{s.icon}</span>
              <span className="cl-how__text">{s.text}</span>
            </li>
          ))}
        </ol>
        <div className="cl-how__go">
          <button type="button" className="cl-btn cl-btn--small" onClick={() => { stopSpeaking(); onBack(); }}>Back</button>
          <button type="button" className="cl-btn cl-btn--go cl-btn--big" onClick={play}>Let's play!</button>
        </div>
        <p className="cl-how__who">{players} {players === 1 ? 'pupil' : 'pupils'} ready</p>
      </div>
    </div>
  );
}
