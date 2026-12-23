/**
 * The home page's own layout for each person: the game sections they folded away and the games they pinned to the top
 * (James, 4 Nov 2026). Kept on the server (home_layouts, migration 20261105000700) so it follows them to any Chromebook,
 * and in this browser too, so the page opens the right way at once and still works if the server can't be reached.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { supabase } from '../lib/supabase';

export interface HomeLayout {
  /** Section ids folded away ('pinned', 'quests', 'foundational', 'no-maths', 'training', 'easy-maths', 'complex-maths'). */
  collapsed: string[];
  /** Game ids pinned to the top, in the order they were pinned. */
  pinned: string[];
}

/**
 * The compact home page (James, 17 Dec 2026: "a far far more compact version", switched in the profile): kept as one more
 * entry in `collapsed`, as if the whole page were folded, so it follows the person to any device with no new column.
 */
export const COMPACT_VIEW = 'view:compact';
/** Small tiles are what phones and upright iPads start with (hub review 2, 24 Dec 2026); this is a person who asked for the big cards. */
const FULL_VIEW = 'view:full';
/** The widest screen that starts with small tiles: every phone, and an iPad held upright. */
const SMALL_SCREEN = '(max-width: 900px)';
const smallScreen = () => typeof window.matchMedia === 'function' && window.matchMedia(SMALL_SCREEN).matches;

/** The games they opened last, newest first, for the home page's Carry on row: `last:<id>` entries in `collapsed`, like the menu's. */
const LAST = 'last:';
const LAST_KEPT = 6;

/**
 * The side menu's chosen type (James, 20 Dec 2026): one more entry in `collapsed`, `menu:<id>` (`menu:build`, `menu:all` ...), so it
 * follows the pupil to any device too. None means My games.
 */
const MENU = 'menu:';

const EMPTY: HomeLayout = { collapsed: [], pinned: [] };
const MAX = 40;

const keyFor = (me: string) => `home-layout:${me}`;

const ids = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length <= 40))].slice(0, MAX) : [];

/** A layout from anywhere (the server, this browser), with anything odd left out. */
export function layoutFrom(value: unknown): HomeLayout {
  if (!value || typeof value !== 'object') return EMPTY;
  const v = value as Record<string, unknown>;
  return { collapsed: ids(v.collapsed), pinned: ids(v.pinned) };
}

function readLocal(me: string): HomeLayout | null {
  try {
    const saved = window.localStorage.getItem(keyFor(me));
    return saved ? layoutFrom(JSON.parse(saved)) : null;
  } catch {
    return null;
  }
}

function writeLocal(me: string, layout: HomeLayout) {
  try {
    window.localStorage.setItem(keyFor(me), JSON.stringify(layout));
  } catch {
    /* the server still has it */
  }
}

export async function fetchMyHomeLayout(): Promise<HomeLayout | null> {
  const { data, error } = await supabase.rpc('my_home_layout');
  if (error) throw error;
  // Nothing saved yet: null, so this browser's copy (if any) is kept.
  return data && typeof data === 'object' && Object.keys(data).length > 0 ? layoutFrom(data) : null;
}

export async function saveMyHomeLayout(layout: HomeLayout): Promise<void> {
  const { error } = await supabase.rpc('save_my_home_layout', { layout });
  if (error) throw error;
}

/**
 * Asked once per person while the site is open (not every time the home page opens: the home page keeps to its one
 * request). After that this browser's copy is up to date, as every change goes into it.
 */
const askedFor = new Set<string>();

const watchSmall = (changed: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => undefined;
  const query = window.matchMedia(SMALL_SCREEN);
  query.addEventListener?.('change', changed);
  return () => query.removeEventListener?.('change', changed);
};

/**
 * A game's page opened: it goes first in the person's Carry on row. The server's copy is asked for first when this browser hasn't
 * seen it yet, so a new device never writes over their pins.
 */
export async function noteOpened(me: string, game: string): Promise<void> {
  let layout = readLocal(me) ?? EMPTY;
  if (!askedFor.has(me)) {
    try {
      layout = (await fetchMyHomeLayout()) ?? layout;
      askedFor.add(me);
    } catch {
      return;
    }
  }
  const had = layout.collapsed.filter((c) => c.startsWith(LAST));
  if (had[0] !== LAST + game) {
    const last = [LAST + game, ...had.filter((c) => c !== LAST + game)].slice(0, LAST_KEPT);
    layout = { ...layout, collapsed: [...layout.collapsed.filter((c) => !c.startsWith(LAST)), ...last].slice(-MAX) };
    await saveMyHomeLayout(layout).catch(() => undefined);
  }
  writeLocal(me, layout);
}

/** Adds the id if it is missing, takes it out if it is there. */
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id].slice(-MAX));

/**
 * The signed-in person's layout, and ways to change it. Opens with this browser's copy, then takes the server's (unless
 * they have already changed something). Each change is kept here at once and sent to the server a moment later.
 */
export function useHomeLayout(me: string | undefined) {
  const small = useSyncExternalStore(watchSmall, smallScreen, () => false);
  const [layout, setLayout] = useState<HomeLayout>(() => (me && readLocal(me)) || EMPTY);
  const changed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!me) return;
    changed.current = false;
    setLayout(readLocal(me) ?? EMPTY);
    if (askedFor.has(me)) return;
    askedFor.add(me);
    let current = true;
    fetchMyHomeLayout().then(
      (saved) => {
        if (!current || changed.current) return;
        if (saved) {
          setLayout(saved);
          writeLocal(me, saved);
        } else {
          // Nothing on the server yet: send this browser's copy, if there is one.
          const local = readLocal(me);
          if (local && (local.collapsed.length || local.pinned.length)) saveMyHomeLayout(local).catch(() => undefined);
        }
      },
      () => askedFor.delete(me), // this browser's copy will do; ask again next time
    );
    return () => {
      current = false;
    };
  }, [me]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const change = useCallback(
    (make: (old: HomeLayout) => HomeLayout) => {
      changed.current = true;
      setLayout((old) => {
        const next = make(old);
        if (me) {
          writeLocal(me, next);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => saveMyHomeLayout(next).catch(() => undefined), 500);
        }
        return next;
      });
    },
    [me],
  );

  return {
    layout,
    isCollapsed: (section: string) => layout.collapsed.includes(section),
    /** Small tiles: chosen, or what this screen size starts with. */
    compact: layout.collapsed.includes(COMPACT_VIEW) || (small && !layout.collapsed.includes(FULL_VIEW)),
    /** They chose the compact page themselves, so the extras under the games stay on their own pages. */
    bare: layout.collapsed.includes(COMPACT_VIEW),
    small,
    setCompact: (on: boolean) =>
      change((old) => {
        const rest = old.collapsed.filter((c) => c !== COMPACT_VIEW && c !== FULL_VIEW);
        // Back to what this screen starts with needs no entry.
        return { ...old, collapsed: on === small ? rest : [...rest, on ? COMPACT_VIEW : FULL_VIEW] };
      }),
    lastOpened: layout.collapsed.filter((c) => c.startsWith(LAST)).map((c) => c.slice(LAST.length)),
    menu: layout.collapsed.find((c) => c.startsWith(MENU))?.slice(MENU.length) ?? null,
    setMenu: (id: string) =>
      change((old) =>
        old.collapsed.includes(MENU + id) ? old : { ...old, collapsed: [...old.collapsed.filter((c) => !c.startsWith(MENU)), MENU + id] },
      ),
    isPinned: (game: string) => layout.pinned.includes(game),
    toggleCollapsed: (section: string) => change((old) => ({ ...old, collapsed: flip(old.collapsed, section) })),
    togglePinned: (game: string) => change((old) => ({ ...old, pinned: flip(old.pinned, game) })),
  };
}
