import Phaser from 'phaser';
import './style.css';
import { BACKGROUND_COLOR } from './assets/manifest';
import { createSoundPlayer } from './audio/player';
import { createSound } from './audio/sound';
import { createThemeLoader } from './audio/theme';
import { readUrlFlags } from './debug/flags';
import { isTextEntryTarget } from './input/textEntry';
import { startBridge } from './hub/bridge';
import { LIGHT_CAP } from './render/effects/budget';
import { createEffects } from './render/effects/service';
import { browserStorage } from './save/bestTimes';
import { createEffectsSettingsStore } from './save/effectsSettings';
import { createSoundSettingsStore } from './save/soundSettings';
import { GameScene } from './scenes/GameScene';
import { createOpeningStatus, OpeningScene } from './scenes/OpeningScene';
import { OptionsScene } from './scenes/OptionsScene';
import { RoomScene } from './scenes/RoomScene';
import { TitleScene } from './scenes/TitleScene';
import { firstScreen } from './ui/firstScreen';

// Games Hub: no test flags from the address (debug, seed, invulnerable...): the game always plays as normal.
const flags = readUrlFlags('');

// The page's only audio: created inside the first user gesture (browsers refuse audio before one)
// and resumed on every later gesture, which also covers iOS suspending it after an app switch. The
// title screen's first opening starts only once it runs (specs/032-opening-sound FR-002, FR-003).
const player = createSoundPlayer();
// The opening theme (specs/025-title-opening research.md R8): fetched once the title screen is
// shown, decoded with the page's context as soon as one exists; any failure leaves the opening silent.
const theme = createThemeLoader(
  (url) =>
    fetch(url).then((response) =>
      response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status))),
    ),
  (bytes) => player.decode(bytes),
);
const sound = createSound(player, createSoundSettingsStore(browserStorage()), theme);
// These listeners are the only place that asks the browser for sound. Chrome lets a page resume its
// context at any moment after one input, so asking anywhere else, as when the 15 s of the title screen
// end or the page is shown again, would bring back sound the browser had stopped; and Safari accepts
// the request only inside an input. They capture on `window`, so they run before Phaser hands the same
// event to the scene (specs/032-opening-sound research.md R3).
const unlockAudio = (): void => {
  player.unlock();
  theme.prepare();
};
for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
  window.addEventListener(type, unlockAudio, { capture: true, passive: true });
}
// The status of the opening and its title screen (specs/028-opening-first data-model.md), shared by
// their scene, the M key and the debug API.
const openingStatus = createOpeningStatus();
// M mutes and unmutes on every screen, except while typing in a text field (the room code) and
// while the opening plays or the title screen shows, up to the frame in which the select takes over:
// there M only does what any other key does (specs/032-opening-sound research.md R6).
// This listener runs before Phaser's, so before M acts.
window.addEventListener('keydown', (event) => {
  if (event.code !== 'KeyM' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  if (event.target instanceof HTMLElement && isTextEntryTarget(event.target)) return;
  if (openingStatus.playing || openingStatus.titleScreen !== null) return;
  sound.toggleMute();
});

// The page's effects: the Reduce effects setting (saved in its own entry) and the counts the debug
// API reports.
const effects = createEffects(createEffectsSettingsStore(browserStorage()));

// Games Hub: no online co-op (it needs the author's relay server and has a chat), so no Play together button.
const coop = null;

const gameOptions = {
  debug: flags.debug,
  seed: flags.seed,
  invulnerable: flags.invulnerable,
  build: flags.build,
  firstBoss: flags.firstBoss,
  down: flags.down,
};
const gameScene = new GameScene(gameOptions, sound, effects, coop);
// A room link (`?room=<code>`) opens the friend menu joining that room once the select has loaded.
const titleScene = new TitleScene(coop, flags.room);
// The opening and the title screen, which start the select (specs/028-opening-first).
const openingScene = new OpeningScene(sound, effects, openingStatus);
const roomScene = new RoomScene(coop, gameOptions, undefined);
// Phaser starts the first scene of its list: the title screen's or the select (specs/028-opening-first R3).
const opensOn = firstScreen({
  debug: flags.debug,
  opening: flags.opening,
  joinsRoom: false,
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: BACKGROUND_COLOR,
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  // Two touch pointers, so the pause button can be tapped while a thumb holds the joystick.
  input: { activePointers: 2 },
  // Sounds are synthesized by src/audio, which owns the page's only audio context.
  audio: { noAudio: true },
  // The light pool's size is compiled into the lighting shader (specs/017-power-glow R1).
  render: { maxLights: LIGHT_CAP },
  // Options is last, so it is drawn over the select or the paused run it opens from.
  scene: [
    ...(opensOn === 'opening' ? [openingScene, titleScene] : [titleScene, openingScene]),
    gameScene,
    roomScene,
    new OptionsScene(sound, effects),
  ],
});

// A hidden page is silent: whatever still plays stops at once.
game.events.on(Phaser.Core.Events.HIDDEN, () => sound.stopAll());
// Games Hub: the maths moments and the save (src/hub/bridge.ts).
startBridge(sound, game);
