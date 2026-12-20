/**
 * App shell: theme CSS, left menu with the standard items, audio unlock, service worker
 * registration and test-mode hooks. Every page (hub, privacy, each game) boots through this.
 */
import { attachAutoUnlock, createSynth, type Synth } from './audio';
import { prefersReducedMotion } from './lifecycle';
import { createMenu, type Menu, type MenuItem } from './menu';
import { storage, type KitStorage } from './storage';
import { isAssembledBuild } from './sw-register';
import { readTestMode, type TestModeState } from './test-mode';
import { applyThemeCss } from './theme';

export type ShellKind = 'hub' | 'game' | 'page';

export interface ShellOptions {
  /** Short title for the rail header, e.g. "Snake". */
  title: string;
  kind: ShellKind;
  /** Where the menu root is appended. */
  container: HTMLElement;
  /** import.meta.env.BASE_URL */
  base: string;
  /** import.meta.env.DEV (no service worker in dev). */
  dev?: boolean;
  /** Extra items inserted after Home (restart, mode select ...). */
  extraItems?: MenuItem[];
  onClearData?: () => void;
  onMenuActivate?: (id: string) => void;
}

export interface Shell {
  synth: Synth;
  storage: KitStorage;
  menu: Menu;
  testMode: TestModeState;
  reducedMotion: boolean;
  assembled: boolean;
  destroy(): void;
}

export function createShell(o: ShellOptions): Shell {
  applyThemeCss();
  document.body.classList.add(`g499-kind-${o.kind}`);
  const testMode = readTestMode();
  if (testMode.enabled) document.documentElement.classList.add('g499-test');
  // Test pages never touch a real audio device (headless hosts have none).
  const synth = createSynth(storage, { silent: testMode.enabled });
  const detachUnlock = attachAutoUnlock(synth);
  const assembled = isAssembledBuild();
  const reducedMotion = prefersReducedMotion();

  // School Games Hub: no Games link, full screen, privacy or clear-data items (the hub page around the game
  // keeps the pupil's save, and the game is already full window).
  const items: MenuItem[] = [...(o.extraItems ?? [])];
  items.push({
    kind: 'toggle',
    id: 'mute',
    // Short labels fit the 80 px rail on two lines; the icon and aria-pressed show the state.
    label: 'Sound',
    icon: 'sound',
    iconOff: 'soundOff',
    get: () => !synth.muted,
    set: (on) => synth.setMuted(!on),
  });

  const menu = createMenu({
    container: o.container,
    items,
    title: o.title,
    onActivate: (id) => {
      if (id !== 'mute' || !synth.muted) synth.tick();
      o.onMenuActivate?.(id);
    },
  });
  const offMute = synth.onMuteChange(() => menu.refresh());

  // School Games Hub: no service worker (the hub site is served fresh from Cloudflare).

  return {
    synth,
    storage,
    menu,
    testMode,
    reducedMotion,
    assembled,
    destroy() {
      detachUnlock();
      offMute();
      menu.dispose();
      synth.dispose();
    },
  };
}
