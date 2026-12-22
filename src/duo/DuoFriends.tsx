/**
 * "Play a friend" inside a two-player game (docs/game-guide/12-two-player-live.md): who is here to challenge (my stars, my
 * class, then the rest of the school, by the Lobby's rules), my challenge while it waits, and the way back into a match. When
 * the friend says yes, the page goes to the match (`/<game>?match=<id>`).
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { AvatarImage } from '../avatar/AvatarImage';
import { ClassTag, SchoolPlayerList } from '../components/SchoolPlayerList';
import { cancelInvite, sendInvite, watchSentInvite } from '../data/boardInvites';
import { fetchDuoHere, type DuoFriend, type DuoHere } from '../data/duo';
import type { DuoId } from '../data/hubAsks';
import { starPlayer } from '../data/lobbyStars';
import { pollEvery } from '../lib/calls';
import './duo.css';

const LOOK_MS = 10_000;

export function DuoFriends({ game, setup, invite: word = 'Challenge', onClose }: {
  game: string;
  /** What the match is about (the course, the arena): goes to the rules' `setup`, at most 1,500 letters as JSON. */
  setup?: unknown;
  /** The button on each friend: "Challenge", or "Invite" for a co-op game. */
  invite?: string;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [here, setHere] = useState<DuoHere | null>(null);
  const [failed, setFailed] = useState(false);
  const [sent, setSent] = useState<{ id: number; with: string; deadline: string } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [, tick] = useState(0);

  const look = useCallback(async () => {
    const h = await fetchDuoHere(game);
    setFailed(!h);
    if (h) setHere(h);
    return !!h;
  }, [game]);
  useEffect(() => pollEvery(LOOK_MS, look), [look]);

  const waiting = sent ?? here?.invite ?? null;
  const id = waiting?.id ?? null;
  const friend = waiting?.with ?? '';
  const over = useCallback((words: string) => {
    setNote(words);
    setSent(null);
    setHere((h) => h && { ...h, invite: null });
    void look();
  }, [look]);
  useEffect(() => {
    if (id === null) return;
    return watchSentInvite(id, (i) => {
      if (i.status === 'accepted' && i.path) navigate(i.path);
      else if (i.status === 'declined') over(`${friend} said no this time.`);
      else if (i.status === 'expired') over(`${friend} didn’t answer in time.`);
      else if (i.status === 'cancelled') over('');
    });
  }, [id, friend, navigate, over]);
  // The seconds left, and the end of the wait even if the server hasn't tidied it yet.
  const ends = waiting ? Date.parse(waiting.deadline) : 0;
  const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
  useEffect(() => {
    if (!ends) return;
    const t = setInterval(() => {
      tick((n) => n + 1);
      if (Date.now() > ends + 3000) over(`${friend} didn’t answer in time.`);
    }, 1000);
    return () => clearInterval(t);
  }, [ends, friend, over]);

  async function ask(p: DuoFriend) {
    setBusy(true);
    setNote('');
    const r = await sendInvite(game as DuoId, p.id, setup);
    if (r.ok) setSent({ id: r.id, with: p.name, deadline: r.deadline });
    else setNote(r.message);
    setBusy(false);
  }

  return (
    <div className="duo-cover">
      <section className="duo-card duo-friends" role="dialog" aria-modal="true" aria-labelledby="duo-friends-title">
        <header className="duo-friends__head">
          <h2 id="duo-friends-title">Play a friend</h2>
          <button type="button" className="duo-btn" onClick={onClose}>Close</button>
        </header>
        {note && <p className="duo-friends__note" role="status">{note}</p>}
        {waiting ? (
          <div className="duo-friends__wait" role="status">
            <p><strong>Waiting for {waiting.with} to say yes…</strong></p>
            <p className="duo-friends__secs">{left}s</p>
            <button type="button" className="duo-btn" onClick={() => { void cancelInvite(); over(''); }}>Call it off</button>
          </div>
        ) : (
          <>
            {here?.match && (
              <p className="duo-friends__back">
                <button type="button" className="duo-btn duo-btn--main" onClick={() => navigate(`/${game}?match=${here.match?.id}`)}>Go back to your game with {here.match.with}</button>
              </p>
            )}
            {!here && <p>{failed ? 'We couldn’t see who’s here. Check the internet; we’ll keep trying.' : 'Looking for friends…'}</p>}
            {here && !here.friends && <p>Your teacher has paused friends’ games. You can still play the computer.</p>}
            {here?.friends && here.online.length === 0 && <p>Nobody else is here right now. Friends show up when they open the Games Hub.</p>}
            {here?.friends && here.online.length > 0 && (
              <SchoolPlayerList
                people={here.online}
                label="Friends here now"
                listClassName="duo-friends__list"
                onStar={starPlayer}
                row={(p) => (
                  <>
                    <AvatarImage avatar={p.avatar} size={44} />
                    <span className="duo-friends__name"><strong>{p.name}</strong> <ClassTag player={p} /></span>
                    {p.state === 'ok'
                      ? <button type="button" className="duo-btn duo-btn--main" disabled={busy} onClick={() => void ask(p)} aria-label={`${word} ${p.name}`}>{word}</button>
                      : <span className="duo-friends__no">{p.state === 'busy' ? 'Busy right now' : 'Paused for their class'}</span>}
                  </>
                )}
              />
            )}
          </>
        )}
      </section>
    </div>
  );
}
