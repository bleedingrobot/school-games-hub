/**
 * The Star Trader preview (stage T.2): the whole game screen with no sign-in. It never talks to the school's server:
 * the rules are the shared ones, and maths questions are made and marked here in the browser for a pretend pupil.
 * Nothing is saved. Preview tools (not in the real game) are in the corner: pretend credits, pretend tomorrow,
 * another ship, a pirate fight, starting as a brand-new pupil (Bolt forgets too), and 30 jumps made (Bolt's help drops to Some).
 * Run it: npx vite --config vite.trader-preview.config.ts
 */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { traderApi } from '../../src/data/trader';
import { TraderGame } from '../../src/games/trader/TraderGame';
import { trialBackend } from '../../src/games/trader/trialBackend';
import { PRETEND_CLASSMATES } from '../../src/games/trader/trialClassmates';
import { drawGalleryPicture } from '../../src/games/trader/forge/galleryPicture';
import { ProjectorTour } from '../../src/games/trader/forge/ProjectorTour';
import '../../src/styles.css';
import './preview.css';
import { literacyFocus } from '../../shared/literacy/pack';
import { buildAll, CHEESE_MOON, GLIM_MOON, emptyDesign, newPlanet } from '../../shared/trader/system';

/** Every silly-pack piece and a whale pod (A.8), built. */
const SILLY_SYSTEM = buildAll({
  ...emptyDesign(), label: 'Silly', sun: { kind: 'shades', name: [1, 1] }, belt: { kind: 'ducks' }, beltAfter: 2, whales: { colour: 3 },
  planets: [
    { ...newPlanet(1, 'pizza'), ring: { kind: 'partyhat', tilt: 1 }, moons: [{ id: 1, look: CHEESE_MOON }] },
    { ...newPlanet(2, 'ocean'), size: 2 },
    { ...newPlanet(3, 'gas'), size: 3 },
  ],
});

const ALIEN_SYSTEM = buildAll({
  ...emptyDesign(), label: 'Alien', sun: { kind: 'blue', name: [2, 1] }, beltAfter: 3,
  tech: [{ kind: 'sungrid' }, { kind: 'mothership' }],
  planets: [
    { ...newPlanet(1, 'hive'), tech: [{ kind: 'spires' }], moons: [{ id: 1, look: GLIM_MOON }] },
    { ...newPlanet(2, 'ocean'), size: 2, moons: [{ id: 2, look: GLIM_MOON }] },
    { ...newPlanet(3, 'gas'), size: 3 },
  ],
});

const params = new URLSearchParams(location.search);
// ?literacy: the pretend pupil has picked Literacy.
const literacy = params.has('literacy') ? { maths: { facts: [], focus: literacyFocus(), settings: {} } } : {};
const trial = trialBackend({ seed: params.get('seed') ?? 'preview-season', ...literacy });
const api = traderApi(trial.transport);

/** Pretend classmates join the gallery, each (but the last) with a picture drawn here as the real game would. */
async function classmates(reload: () => void) {
  trial.tools.classmates();
  reload();
  for (const c of PRETEND_CLASSMATES.slice(0, -1)) {
    const webp = await drawGalleryPicture(c.design, 'normal');
    if (webp) trial.tools.classmatePicture(c.id, `data:image/webp;base64,${webp}`);
  }
  reload();
}

/** The teacher's projector tour, with the pupil's system and the pretend classmates' (the real one reads the class's). */
function TourButton() {
  const [on, setOn] = useState(params.has('tour'));
  const systems = async () => [...(trial.data.game?.game.system?.sun?.built ? [trial.data.game.game.system] : []), ...PRETEND_CLASSMATES.map((c) => c.design)];
  return (
    <>
      <button type="button" onClick={() => setOn(true)}>Teacher&apos;s projector tour</button>
      {on && <ProjectorTour classId="preview" load={systems} onClose={() => setOn(false)} />}
    </>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <TraderGame
      api={api}
      startAt={params.has('play') ? 'planet' : 'title'}
      extra={(h) => (
        <details className="trp-tools">
          <summary>Preview tools</summary>
          <button type="button" onClick={() => { trial.tools.give(1000); h.reload(); }}>+1,000 credits</button>
          <button type="button" onClick={() => { trial.tools.give(20000); h.reload(); }}>+20,000 credits</button>
          <button type="button" onClick={() => { trial.tools.nextDay(); h.reload(); }}>Pretend it is tomorrow</button>
          <button type="button" onClick={() => { trial.tools.toQuestStop(); h.reload(); }} title="Take a quest on the Quests tab first">Go to the next quest stop</button>
          <button type="button" onClick={() => { trial.tools.openQuest('vex'); h.reload(); }}>Open Vex's quest</button>
          <button type="button" onClick={() => { trial.tools.finishAllQuests(); h.reload(); }}>Finish all quests</button>
          <button type="button" onClick={() => { trial.tools.openQuest('kai'); h.reload(); }}>Open Lumi's quest</button>
          {/* Quests 6 to 10 (R.2): open each one without finishing the ones before. */}
          <button type="button" onClick={() => { trial.tools.openQuest('puddle'); h.reload(); }}>Open Puddle's quest</button>
          <button type="button" onClick={() => { trial.tools.openQuest('gorbo'); h.reload(); }}>Open Gorbo's quest</button>
          <button type="button" onClick={() => { trial.tools.openQuest('zip'); h.reload(); }}>Open the Comet Cup</button>
          <button type="button" onClick={() => { trial.tools.openQuest('pippop'); h.reload(); }}>Open Pip and Pop's quest</button>
          <button type="button" onClick={() => { trial.tools.openQuest('sable'); h.reload(); }}>Open Sable's quest</button>
          <button type="button" onClick={() => { trial.tools.busySchool(); h.reload(); }} title="30 pretend classmates trade all day on the school market; jump somewhere to see the moved prices">Busy lunchtime (30 classmates)</button>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => { trial.tools.setShip(i); h.reload(); }}>Ship {i + 1}</button>
          ))}
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" onClick={() => { trial.tools.forcePirates(i); h.reload(); }}>Pirates {i + 1}</button>
          ))}
          <button type="button" onClick={() => { trial.tools.forceJunk(); h.reload(); }}>Space junk</button>
          <button type="button" onClick={() => { trial.tools.setSystem({ ...PRETEND_CLASSMATES[2].design, label: 'Aurora' }); h.reload(); }} title="Your system, as if built">Pretend I built a system</button>
          <button type="button" onClick={() => { trial.tools.setSystem(SILLY_SYSTEM); h.reload(); }} title="Sunglasses sun, pizza planet, cheese moon, party hat, duck belt and star whales">Pretend I built a silly system</button>
          <button type="button" onClick={() => { trial.tools.invasion(5); trial.tools.setSystem(ALIEN_SYSTEM); h.reload(); }} title="Hive planet, Glim moons, crystal spires, sun defence grid and a captured mothership">Pretend I built an alien system</button>
          <button type="button" onClick={() => { trial.tools.invasion(5); trial.tools.raid(); h.reload(); }} title="Needs a built system: aliens raid it today (Trade screen)">Alien raid on my system</button>
          <button type="button" onClick={() => { trial.tools.invasion(5); trial.tools.rift(); trial.tools.homeworld(); h.reload(); }} title="At The Far Gate with all three alien tech: face the Hive Queen (Trade screen)">The Hive homeworld</button>
          <button type="button" onClick={() => { trial.tools.invasion(5); trial.tools.rift(); trial.tools.homeworld(true); h.reload(); }} title="The Queen is beaten: choose Peace or Victory (Trade screen)">Queen beaten (pick the ending)</button>
          <button type="button" onClick={() => { trial.tools.invasion(1); h.reload(); }} title="The alien signal, at Decode fragment 2">Alien signal (Decode)</button>
          <button type="button" onClick={() => { trial.tools.invasion(5); h.reload(); }} title="After Arrival day: red alert">Aliens arrived</button>
          {(['drones', 'abductor', 'mothership', 'mimic', 'crystal'] as const).map((k) => (
            <button key={k} type="button" onClick={() => { trial.tools.invasion(5); trial.tools.alien(k); h.reload(); }}>Alien: {k}</button>
          ))}
          <button type="button" onClick={() => { trial.tools.invasion(5); trial.tools.rift(); h.reload(); }} title="At the rift gate with credits and a translator: go through to the Rift (Trade screen)">The Rift</button>
          <button type="button" onClick={() => { trial.tools.giftFromClassmate(); h.reload(); }} title="A pretend classmate sends you a cargo gift (Trade screen)">A classmate sends a gift</button>
          <button type="button" onClick={() => void classmates(h.reload)} title="Six classmates with systems join the Gallery; some give you stickers">Pretend classmates (Gallery)</button>
          <TourButton />
          <button type="button" onClick={() => { trial.tools.endSeason(); h.reload(); }} title="Needs a built sun in the Forge: shows the New Season choice">End the season (Forge)</button>
          <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again</button>
          <button type="button" onClick={() => { localStorage.removeItem('sgh-trader-coach'); location.reload(); }} title="A new game, and Bolt forgets everything: First Flight, tips and help level">Start as a new pupil</button>
          <button
            type="button"
            title="Bolt moves from Lots of help to Some after 30 jumps"
            onClick={() => { if (trial.data.game) trial.data.game.game.stats.jumps = Math.max(trial.data.game.game.stats.jumps, 30); h.reload(); }}
          >Pretend 30 jumps made</button>
        </details>
      )}
    />
  </StrictMode>,
);
