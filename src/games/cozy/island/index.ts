/**
 * Cozy Island: the playable 3D world of the `cozy` game. Adapted from "Cozy Island" by Juwen Lie (MIT licence, see
 * LICENSE-cozy-island.txt and README.md in this folder).
 *
 * `startIsland` builds one island inside `container` (which should fill the window) and returns a handle to pause it,
 * mute it, send it back to the island view and take it down. Nothing is built at import time, so it can be started
 * again after `destroy()` (React StrictMode mounts twice in development).
 */
import * as THREE from 'three';
import '../island.css';
import { sharedAudio } from '../../../lib/audio';
import { installActivities } from './activities';
import { installCore } from './core';
import { runIsland } from './main';
import { ISLAND_MARKUP } from './markup';
import { installWorld } from './world';

export type IslandActivity = 'fish' | 'garden' | 'cook' | 'bird';

export interface IslandHooks {
  /** The maths moment. Resolve true (right answer) to give the reward; false to withhold it. */
  ask(activity: IslandActivity): Promise<boolean>;
  /** The island's saved state changed (debounced about 2 s inside). A plain JSON object, kept under 60 KB. */
  save(state: Record<string, unknown>): void;
}

export interface IslandHandle {
  /** Stop the loop, remove listeners, dispose the renderer, remove the island's DOM. */
  destroy(): void;
  /** True while the maths pop-up is open: keys and taps are ignored, the island keeps drawing calmly. */
  setPaused(paused: boolean): void;
  setSound(on: boolean): void;
  /** Leave any activity and go back to the island view. */
  backToIsland(): void;
  collections(): IslandCollections | null;
}

interface IslandInternals {
  destroy(): void;
  setPaused(paused: boolean): void;
  setSound(on: boolean): void;
  backToIsland(): void;
  debug: unknown;
}

/** How many of each kind have been found (found, out of). */
export interface IslandCollections { fish: [number, number]; birds: [number, number]; dishes: [number, number]; plants: [number, number] }

const internals = new WeakMap<IslandHandle, IslandInternals>();

export function startIsland(container: HTMLElement, saved: Record<string, unknown> | null, hooks: IslandHooks): IslandHandle {
  const root = document.createElement('div');
  root.className = 'ci-root';
  root.innerHTML = ISLAND_MARKUP;
  container.appendChild(root);

  // One plain object per island holds its parts (the original kept them on window.Cozy).
  const Cozy: Record<string, unknown> = {};
  let inner: IslandInternals | null = null;
  try {
    installCore(Cozy, {
      root,
      saved,
      onSave: (state: Record<string, unknown>) => hooks.save(state),
      ask: (activity: IslandActivity) => hooks.ask(activity),
      sharedAudio,
    });
    installWorld(Cozy, THREE);
    installActivities(Cozy, THREE);
    inner = runIsland(Cozy, THREE, root) as IslandInternals;
    (Cozy.sound as { start(): void }).start();
  } catch (error) {
    inner?.destroy();
    root.remove();
    throw error;
  }

  const running = inner;
  let destroyed = false;
  const handle: IslandHandle = {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      running.destroy();
      root.remove();
    },
    setPaused(paused) {
      if (!destroyed) running.setPaused(paused);
    },
    setSound(on) {
      if (!destroyed) running.setSound(on);
    },
    backToIsland() {
      if (!destroyed) running.backToIsland();
    },
    collections() {
      const a = Cozy.activities as { collections?: () => IslandCollections } | undefined;
      return destroyed || !a?.collections ? null : a.collections();
    },
  };
  internals.set(handle, running);
  return handle;
}

/** For screen checks and tests only: the island's camera rig, activities and scene. */
export function islandDebug(handle: IslandHandle): unknown {
  return internals.get(handle)?.debug ?? null;
}
