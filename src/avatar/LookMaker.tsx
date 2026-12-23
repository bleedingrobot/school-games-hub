/**
 * The avatar maker (docs/AVATAR-PLAN.md), opened by "Change my look": tabs of pieces, each shown on the pupil's own avatar.
 * Locked pieces can be tried on in the picture, with how to get them; only the server decides what can be saved.
 */
import { useEffect, useState } from 'react';
import { AVATAR_ITEMS, howToUnlock, isFree, itemKey, needInShort, type AvatarItem, type ItemPart } from '../../shared/avatar/items';
import { useAuth } from '../auth/AuthContext';
import { fetchMyAvatarItems, markMyAvatarItemsSeen, type MyAvatarItems } from '../data/avatarItems';
import { FriendlyError, saveMyAvatar } from '../data/profile';
import type { MyTrophy } from '../data/trophies';
import { AvatarImage } from './AvatarImage';
import { AVATAR_OPTIONS, PART_LABELS, avatarToSave, isPainted, normaliseAvatar, randomAvatar, themeOf, type Avatar, type AvatarPart, type HubTheme } from './avatarParts';
import { pictureOf } from './earnedPictures';
import { markLooksOpened } from './newLooks';
import './lookMaker.css';

const COLOUR_PARTS: AvatarPart[] = ['colour', 'topColour', 'bg'];

const OPTION_LABELS: Record<string, string> = {
  kid: 'Kid', bear: 'Bear', cat: 'Cat', dog: 'Dog', panda: 'Panda', frog: 'Frog', pig: 'Pig', robot: 'Robot', alien: 'Alien', monster: 'Monster',
  round: 'Round', happy: 'Happy', sleepy: 'Sleepy', wink: 'Wink', star: 'Stars', big: 'Big', lashes: 'Lashes', heart: 'Hearts', cool: 'Cool', brave: 'Brave',
  smile: 'Smile', grin: 'Grin', open: 'Wow', tongue: 'Silly', smirk: 'Cheeky', fangs: 'Fangs', kitty: 'Kitty', gum: 'Bubble gum',
  none: 'None', short: 'Short hair', curly: 'Curly hair', long: 'Long hair', spiky: 'Spiky hair', bob: 'Bob', afro: 'Afro', ponytail: 'Ponytail',
  pigtails: 'Pigtails', bun: 'Bun', mohawk: 'Mohawk', hijab: 'Hijab', cap: 'Cap', beanie: 'Beanie', crown: 'Crown', bow: 'Bow', antenna: 'Antenna',
  glasses: 'Glasses', freckles: 'Freckles', blush: 'Rosy cheeks', headphones: 'Headphones', plaster: 'Plaster', paint: 'Face paint',
};

type TabId = 'kind' | 'looks' | 'hair' | 'hat' | 'face' | 'neck' | 'buddy' | 'scene' | 'pictures';
const TABS: { id: TabId; label: string; emoji: string; drawn: AvatarPart[]; painted?: ItemPart }[] = [
  { id: 'kind', label: 'Character', emoji: '🐯', drawn: ['kind'], painted: 'kind' },
  { id: 'looks', label: 'Face', emoji: '😀', drawn: ['colour', 'eyes', 'mouth', 'extra'] },
  { id: 'hair', label: 'Hair', emoji: '💇', drawn: ['top', 'topColour'] },
  { id: 'hat', label: 'Hats', emoji: '🎩', drawn: [], painted: 'hat' },
  { id: 'face', label: 'Glasses', emoji: '🕶️', drawn: [], painted: 'face' },
  { id: 'neck', label: 'Neck', emoji: '🧣', drawn: [], painted: 'neck' },
  { id: 'buddy', label: 'Pets', emoji: '🐣', drawn: [], painted: 'buddy' },
  { id: 'scene', label: 'Background', emoji: '🏞️', drawn: ['bg'], painted: 'scene' },
  { id: 'pictures', label: 'My pictures', emoji: '🏆', drawn: [] },
];

/** True once the pupil has saved an avatar of their own (a saved theme alone doesn't count). */
export function hasSavedAvatar(saved: unknown): boolean {
  return !!saved && typeof saved === 'object' && Object.keys(AVATAR_OPTIONS).some((part) => part in (saved as object));
}

/** What to save: the built avatar and theme, plus the earned picture worn over them (the server checks it and adds the ring). */
export function lookToSave(avatar: Avatar, theme: HubTheme, pic: string | null) {
  return pic ? { ...avatarToSave(avatar, theme), pic } : avatarToSave(avatar, theme);
}

/** How far along I am to a piece that needs a number: [done, needed]. */
function progressTo(item: AvatarItem, mine: MyAvatarItems | null): [number, number] | null {
  const { need } = item;
  if (!mine || !('n' in need)) return null;
  return [Math.min(mine[need.by], need.n), need.n];
}

const LOCKED_TOTAL = AVATAR_ITEMS.filter((i) => !isFree(i)).length;

export function LookMaker({ pictures, onClose }: { pictures: MyTrophy[] | null; onClose: () => void }) {
  const { profile, refreshProfile } = useAuth();
  const savedAvatar = normaliseAvatar(profile?.avatar);
  const savedPic = pictureOf(profile?.avatar)?.id ?? null;
  const [avatar, setAvatar] = useState<Avatar>(savedAvatar);
  const [pic, setPic] = useState<string | null>(savedPic);
  const [tab, setTab] = useState<TabId>('kind');
  const [mine, setMine] = useState<MyAvatarItems | null>(null);
  // A locked piece being tried on: in the picture only, never saved.
  const [trying, setTrying] = useState<AvatarItem | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    markLooksOpened();
    void fetchMyAvatarItems().then((got) => {
      if (!live || !got) return;
      setMine(got);
      if (got.fresh.length > 0) void markMyAvatarItemsSeen().catch(() => undefined);
    });
    return () => {
      live = false;
    };
  }, []);

  const owned = new Set(mine?.owned);
  const fresh = new Set(mine?.fresh);
  const has = (i: AvatarItem) => isFree(i) || mine?.all === true || owned.has(itemKey(i)) || savedAvatar[i.part] === i.id;

  // A pupil with no avatar yet can save the starting one as it is.
  const canSave = !hasSavedAvatar(profile?.avatar) || JSON.stringify(avatar) !== JSON.stringify(savedAvatar) || pic !== savedPic;
  const wearing = pictures?.find((p) => p.id === pic);
  const shown = trying ? { ...avatar, [trying.part]: trying.id } : wearing ? { pic: wearing.id, picTier: wearing.tier } : avatar;

  // Picking any part of the built avatar takes the earned picture off.
  const build = (change: (prev: Avatar) => Avatar) => {
    setAvatar(change);
    setPic(null);
    setTrying(null);
    setStatus(null);
  };

  async function save() {
    setTrying(null);
    setStatus('Saving…');
    try {
      await saveMyAvatar(lookToSave(avatar, themeOf(profile?.avatar), pic));
      await refreshProfile();
      setStatus('Saved! Looking good.');
    } catch (error) {
      setStatus(error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');
    }
  }

  const now = TABS.find((t) => t.id === tab)!;
  const newIn = (t: (typeof TABS)[number]) => t.painted !== undefined && [...fresh].some((key) => key.startsWith(`${t.painted}:`));
  const ownFace = isPainted(avatar.kind) && (tab === 'looks' || tab === 'hair');

  return (
    <section className="panel avatar-maker look-maker" aria-labelledby="avatar-title" id="look">
      <div className="avatar-maker__preview">
        <AvatarImage avatar={shown} size={200} label="Your new look" />
        {trying && <LockedNote item={trying} mine={mine} />}
        <div className="avatar-maker__buttons">
          <button type="button" className="button button--light-outline" onClick={() => build(() => randomAvatar(Math.random, owned))}>
            🎲 Surprise me
          </button>
          <button type="button" className="button button--primary" onClick={() => void save()} disabled={!canSave}>
            Save
          </button>
          <button type="button" className="button button--light-outline" onClick={onClose}>
            Close
          </button>
        </div>
        <p className="avatar-maker__status" role="status">
          {status}
        </p>
      </div>
      <div className="avatar-maker__parts">
        <div className="look-maker__head">
          <h2 id="avatar-title" className="panel__title">
            Build your avatar
          </h2>
          {mine && !mine.all && (
            <p className="look-maker__count">
              <span>
                🔓 <strong>{mine.owned.length}</strong> of {LOCKED_TOTAL} unlocked
              </span>
              <progress max={LOCKED_TOTAL} value={mine.owned.length} aria-label="Avatar pieces unlocked" />
              <small>Earn achievements and trophies in any game to unlock more.</small>
            </p>
          )}
          {mine?.all && (
            <p className="look-maker__count">
              <small>Teachers can wear every piece. Under each 🔒 is what a pupil needs to unlock it.</small>
            </p>
          )}
        </div>
        <div className="look-maker__tabs" role="group" aria-label="Kinds of pieces">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} className={`look-maker__tab${tab === t.id ? ' is-on' : ''}`} onClick={() => setTab(t.id)}>
              <span aria-hidden="true">{t.emoji}</span>
              {t.label}
              {newIn(t) && <span className="look-maker__new">New</span>}
            </button>
          ))}
        </div>

        {ownFace && (
          <p className="look-maker__own-face">
            Painted characters come with their own face and hair. To choose these, pick a drawn character like Kid first.
          </p>
        )}
        {now.painted && (
          <fieldset className="choice-group">
            <legend>{now.painted === 'kind' ? 'Painted: ready-made characters' : PART_LABELS[now.painted]}</legend>
            <div className="look-maker__grid">
              {now.painted !== 'kind' && now.painted !== 'scene' && (
                <label className="look-tile">
                  <input type="radio" name={`avatar-${now.painted}`} checked={avatar[now.painted] === 'none'} onChange={() => build((prev) => ({ ...prev, [now.painted!]: 'none' }))} />
                  <AvatarImage avatar={{ ...avatar, [now.painted]: 'none' }} size={64} />
                  <span>None</span>
                </label>
              )}
              {AVATAR_ITEMS.filter((i) => i.part === now.painted).map((i) => {
                const look = { ...avatar, [i.part]: i.id };
                if (!has(i)) {
                  return (
                    <button
                      key={i.id}
                      type="button"
                      className={`look-tile look-tile--locked${trying === i ? ' is-trying' : ''}`}
                      aria-label={`${i.name}, locked. ${howToUnlock(i.need)}`}
                      onClick={() => setTrying(trying === i ? null : i)}
                    >
                      <AvatarImage avatar={look} size={64} />
                      <span>{i.name}</span>
                      <small className="look-tile__need">{needInShort(i.need)}</small>
                      <span className="look-tile__lock" aria-hidden="true">🔒</span>
                    </button>
                  );
                }
                return (
                  <label key={i.id} className="look-tile">
                    <input type="radio" name={`avatar-${i.part}`} value={i.id} checked={!trying && avatar[i.part] === i.id} onChange={() => build(() => look)} />
                    <AvatarImage avatar={look} size={64} />
                    <span>{i.name}</span>
                    {mine?.all && !isFree(i) && <small className="look-tile__need">🔒 {needInShort(i.need)}</small>}
                    {fresh.has(itemKey(i)) && <span className="look-maker__new">New</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {!ownFace &&
          now.drawn.map((part) => (
            <fieldset key={part} className="choice-group">
              <legend>{part === 'kind' ? 'Drawn: choose the colour, eyes and hair yourself' : PART_LABELS[part]}</legend>
              <div className={COLOUR_PARTS.includes(part) ? 'choice-group__swatches' : 'look-maker__grid'}>
                {(AVATAR_OPTIONS[part] as readonly string[]).map((option, n) => {
                  const pick = () => build((prev) => ({ ...prev, [part]: option, ...(part === 'bg' ? { scene: 'none' } : {}) }) as Avatar);
                  if (COLOUR_PARTS.includes(part)) {
                    return (
                      <label key={option} className="swatch">
                        <input
                          type="radio"
                          name={`avatar-${part}`}
                          value={option}
                          checked={avatar[part] === option && !(part === 'bg' && avatar.scene !== 'none')}
                          onChange={pick}
                          aria-label={`${PART_LABELS[part]} ${n + 1}`}
                        />
                        <span style={{ background: option }} />
                      </label>
                    );
                  }
                  return (
                    <label key={option} className="look-tile">
                      <input type="radio" name={`avatar-${part}`} value={option} checked={avatar[part] === option} onChange={pick} />
                      {/* Hats and glasses come off in these small pictures, so the hair or eyes being picked can be seen. */}
                      <AvatarImage avatar={{ ...avatar, hat: 'none', face: 'none', buddy: 'none', [part]: option }} size={64} />
                      <span>{OPTION_LABELS[option] ?? option}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

        {tab === 'pictures' && (
          <fieldset className="choice-group earned-pics">
            <legend>My earned pictures</legend>
            {pictures && pictures.length > 0 ? (
              <div className="earned-pics__row">
                <label className="earned-pic">
                  <input type="radio" name="earned-pic" checked={pic === null} onChange={() => setPic(null)} />
                  <AvatarImage avatar={avatar} size={64} />
                  <span>My own avatar</span>
                </label>
                {pictures.map((p) => (
                  <label key={p.id} className="earned-pic">
                    <input
                      type="radio"
                      name="earned-pic"
                      checked={pic === p.id}
                      onChange={() => {
                        setPic(p.id);
                        setTrying(null);
                        setStatus(null);
                      }}
                    />
                    <AvatarImage avatar={{ pic: p.id, picTier: p.tier }} size={64} />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="earned-pics__none">
                {pictures ? 'Win a picture trophy in a game and you can wear it here, with a bronze, silver or gold ring.' : 'Loading…'}
              </p>
            )}
          </fieldset>
        )}

        {(canSave || status || trying) && (
          <div className="avatar-maker__bar">
            {/* The big picture is far up the page on a phone: a small one here shows each change as it is picked. */}
            <span className="avatar-maker__bar-pic" aria-hidden="true">
              <AvatarImage avatar={shown} size={56} />
            </span>
            {trying ? (
              <LockedNote item={trying} mine={mine} />
            ) : (
              <span>{canSave ? status ?? 'Not saved yet' : status === 'Saving…' ? status : 'Saved ✓'}</span>
            )}
            {trying ? (
              <button type="button" className="button button--light-outline" onClick={() => setTrying(null)}>
                Take it off
              </button>
            ) : (
              <button type="button" className="button button--primary" onClick={() => void save()} disabled={!canSave}>
                Save my look
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** What a locked piece needs, and how far along the pupil is. */
function LockedNote({ item, mine }: { item: AvatarItem; mine: MyAvatarItems | null }) {
  const progress = progressTo(item, mine);
  return (
    <span className="look-maker__locked-note">
      <strong>🔒 {item.name}</strong> {howToUnlock(item.need)}
      {progress && (
        <span className="look-maker__to-go">
          <progress max={progress[1]} value={progress[0]} aria-hidden="true" /> {progress[0]} of {progress[1]}
        </span>
      )}
    </span>
  );
}
