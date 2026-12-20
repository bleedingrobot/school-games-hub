import type { Audio } from './audio/audio';
import { setScientific } from './core/format';
import { defaultSave, type SaveData, type Settings } from './core/save';
import type { GameRenderer } from './render/scene';
import { showSettings } from './ui/dialogs';
import { rootEl } from './ui/root';

/** Pushes the player's settings to number formatting, audio, graphics and the HUD layout. */
export function applySettings(st: Settings, audio: Audio, renderer: GameRenderer): void {
  setScientific(st.scientific);
  audio.setVolume(st.volume, st.muted, st.music, st.tunes);
  renderer.setShadows(st.shadows);
  renderer.setQuality(st.quality);
  rootEl().classList.toggle('spt-abilities-left', st.abilitySide === 'left');
}

export interface SettingsFlow {
  save: () => SaveData;
  /** A setting changed (already stored in the save's settings). */
  onChange: () => void;
  /** Starts the save again from nothing; false when it was not replaced. */
  replaceSave: (next: SaveData) => boolean;
}

/** Opens the Settings dialog: options, and a confirmed reset of the progress. */
export function openSettingsDialog(f: SettingsFlow): void {
  const save = f.save();
  showSettings({
    settings: save.settings,
    apply: f.onChange,
    reset: () => f.replaceSave(defaultSave()),
  });
}
