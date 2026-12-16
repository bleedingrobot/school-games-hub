/**
 * A pupil's device in Code Hunt (docs/HUNT-PLAN.md). Everyone joins on their own device. Once the teacher has made the
 * teams, each team's first pupil keeps theirs: it is the team's device. Everyone else's says "Put your device down".
 *
 * On the team's device, round and round until every poster is found:
 *   1. Solve: the solver (turns go round the team) answers their own ladder question.
 *   2. Find: the device shows only the coordinates ("F8") and the plain map (James, 16 Dec 2026: never the square). Help lights the column, then the row.
 *   3. Scan: the camera reads the poster's QR code (or type the 4 letters). The wrong poster says where it is.
 */
import jsQR from 'jsqr';
import { useCallback, useEffect, useRef, useState } from 'react';
import { compassWay, HUNT_COLS, HUNT_POSTERS, HUNT_ROWS, posterOfCode } from '../../../shared/classlive/hunt';
import type { HuntKid, HuntPublic, HuntPublicTeam } from '../../../shared/classlive/huntServer';
import type { RoomView } from '../../../shared/classlive/server';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import type { ClassLiveLink } from './link';
import huntMap from './art/hunt-map.svg';
import './headsup.css';
import './hunt.css';

/** Where the grid sits in the map picture (hunt-map.svg: 1880 x 1580, the grid 1740 x 1275 from 70, 235). */
export const MAP_BOX = { left: 70 / 1880, top: 235 / 1580, width: 1740 / 1880, height: 1275 / 1580 };

const factOf = (q: PublicQuestion, answer: number) => q.parts.map((p) => p.replace(/\?/g, String(answer))).join(' ');

/** The middle of a square, as fractions of the map (for a pin). */
const squareMiddle = (sq: string) => ({ x: (HUNT_COLS.indexOf(sq[0]) + 0.5) / HUNT_COLS.length, y: (Number(sq.slice(1)) - 0.5) / HUNT_ROWS });
/** Where the poster in a square is (each poster has its own square), else the square's middle. */
const posterAt = (sq: string) => {
  const p = HUNT_POSTERS.find((x) => x.square === sq);
  return p ? { x: p.x, y: p.y } : squareMiddle(sq);
};

/** The school map with the grid, and (for Help) the column, then the row lit up; never the square itself. */
export function HuntMap({ square, help, pins = [], dots = false }: { square: string | null; help: number; pins?: { x: number; y: number; colour: string; label: string }[]; dots?: boolean }) {
  const col = square ? HUNT_COLS.indexOf(square[0]) : -1;
  const row = square ? Number(square.slice(1)) - 1 : -1;
  const pc = (v: number) => `${v * 100}%`;
  const cw = MAP_BOX.width / HUNT_COLS.length;
  const rh = MAP_BOX.height / HUNT_ROWS;
  return (
    <div className="ch-map">
      <img src={huntMap} alt="The school map, with columns A to U along the top and rows 1 to 17 down the side" />
      {col >= 0 && help >= 1 && <i className="ch-map__col" style={{ left: pc(MAP_BOX.left + col * cw), top: pc(MAP_BOX.top), width: pc(cw), height: pc(MAP_BOX.height) }} />}
      {row >= 0 && help >= 2 && <i className="ch-map__row" style={{ left: pc(MAP_BOX.left), top: pc(MAP_BOX.top + row * rh), width: pc(MAP_BOX.width), height: pc(rh) }} />}
      {/* Compass Points: every poster's spot is marked, and the direction says which one (James, 16 Dec 2026). */}
      {dots && HUNT_POSTERS.map((p) => (
        <i key={p.code} className="ch-map__dot" style={{ left: pc(MAP_BOX.left + p.x * MAP_BOX.width), top: pc(MAP_BOX.top + p.y * MAP_BOX.height) }} />
      ))}
      {pins.map((p) => (
        <b key={p.label} className="ch-map__pin" style={{ left: pc(MAP_BOX.left + p.x * MAP_BOX.width), top: pc(MAP_BOX.top + p.y * MAP_BOX.height), ['--c' as string]: p.colour }}>{p.label}</b>
      ))}
    </div>
  );
}

/** The camera, reading QR codes until it finds a Code Hunt poster. */
function Scanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [notPoster, setNotPoster] = useState(false);
  const got = useRef(onCode);
  got.current = onCode;
  useEffect(() => {
    let stream: MediaStream | null = null;
    let frame = 0;
    let stopped = false;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const look = () => {
      if (stopped) return;
      const v = video.current;
      if (v && ctx && v.readyState >= 2 && v.videoWidth) {
        const scale = Math.min(1, 640 / v.videoWidth);
        canvas.width = Math.round(v.videoWidth * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const found = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' });
        if (found) {
          if (posterOfCode(found.data) >= 0) {
            stopped = true;
            got.current(found.data);
            return;
          }
          setNotPoster(true);
        }
      }
      frame = requestAnimationFrame(look);
    };
    if (!navigator.mediaDevices?.getUserMedia) {
      setProblem("This device can't use its camera here. Type the 4 letters instead.");
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (stopped) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play().catch(() => {});
        }
        frame = requestAnimationFrame(look);
      })
      .catch(() => setProblem('The camera is off. Type the 4 letters under the QR code instead.'));
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  return (
    <div className="ch-scan" role="dialog" aria-modal="true" aria-label="Scan the poster">
      <p className="ch-scan__title">Point the camera at the poster's QR code</p>
      {problem ? <p className="ch-problem" role="alert">{problem}</p> : <video ref={video} className="ch-scan__video" muted playsInline aria-label="Camera" />}
      {notPoster && !problem && <p className="ch-scan__note">That QR code isn't a Code Hunt poster.</p>}
      <button type="button" className="ch-btn" onClick={onClose}>Close the camera</button>
    </div>
  );
}

function TeamList({ t, me }: { t: HuntPublicTeam; me: string | null }) {
  return (
    <ol className="hu-pad-team" aria-label={`${t.name} team`}>
      {t.order.map((p) => (
        <li key={p.id} className={`${p.id === t.solver?.id ? 'hu-pad-team--on' : ''} ${p.id === me ? 'hu-pad-team--me' : ''}`}>
          {p.id === t.device?.id ? '📱 ' : ''}{p.name}{p.id === me ? ' (you)' : ''}
        </li>
      ))}
    </ol>
  );
}

function Places({ g, mine }: { g: HuntPublic; mine: number }) {
  const order = g.teams.map((_, i) => i).sort((a, b) => (g.teams[a].place ?? 99) - (g.teams[b].place ?? 99) || g.teams[b].stop - g.teams[a].stop);
  const first = g.teams.findIndex((t) => t.place === 1);
  return (
    <div className="hu-big hu-scores">
      <h1 className="hu-scores__head">{first >= 0 ? `🏆 ${g.teams[first].name} team wins!` : '🗺️ What a hunt!'}</h1>
      <ol>
        {order.map((i) => (
          <li key={i} style={{ borderColor: g.teams[i].colour }} className={i === mine ? 'hu-scores--me' : ''}>
            <b>{g.teams[i].name}{i === mine ? ' (your team)' : ''}</b>
            <span>{g.teams[i].stop} of {g.teams[i].of} posters</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HuntPad({ link, room, view, setView, me, station }: {
  link: Pick<ClassLiveLink, 'send'>;
  room: number | null;
  view: RoomView;
  setView: (v: RoomView) => void;
  /** This pupil's id (on a team iPad with nobody signed in: the team's device pupil). */
  me: string | null;
  /** A "Start with my class" team iPad (StationPage). */
  station?: boolean;
}) {
  const g = view.game as HuntPublic;
  const team = g.teams.findIndex((x) => x.order.some((p) => p.id === me));
  const t = team >= 0 ? g.teams[team] : undefined;
  const isDevice = !!t && !!me && t.device?.id === me;
  const live = view.state === 'live';
  const [kid, setKid] = useState<HuntKid | null>(null);
  const [question, setQuestion] = useState<PublicQuestion | null>(null);
  const [problem, setProblem] = useState('');
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [help, setHelp] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef<{ kid?: HuntKid; question?: PublicQuestion } | null>(null);

  const send = useCallback(async (body: Record<string, unknown>) => {
    try {
      const out = await link.send({ room, team, ...body });
      const b = out.body as { view?: RoomView; kid?: HuntKid; question?: PublicQuestion };
      if (b.view) setView(b.view);
      return out;
    } catch {
      return { status: 0, body: { error: 'We lost the connection. Try again.' } as Record<string, unknown> };
    }
  }, [link, room, team, setView]);

  const take = useCallback((b: { kid?: HuntKid; question?: PublicQuestion }) => {
    if (b.kid) setKid(b.kid);
    setQuestion(b.question ?? null);
  }, []);

  // The team's device asks for the solver's question (or the square) until it has it.
  const want = isDevice && live && (!kid || (kid.phase === 'solve' && !question));
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!want || busy) return;
    let dead = false;
    const id = window.setTimeout(() => {
      void send({ action: 'ask' }).then((out) => {
        if (dead) return;
        if (out.status === 200) take(out.body as { kid?: HuntKid; question?: PublicQuestion });
        setAgain((n) => n + 1);
      });
    }, again === 0 ? 150 : 2000);
    return () => { dead = true; window.clearTimeout(id); };
  }, [want, busy, send, again, take]);

  useEffect(() => { setHelp(0); }, [kid?.square, kid?.stop]);
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(null), 4000);
    return () => window.clearTimeout(id);
  }, [note]);

  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const q = question;
    if (!q) throw new Error('Try again.');
    const out = await send({ action: 'answer', slot: q.slot, answer: value, ms });
    const b = out.body as { right?: boolean; answer?: number; kid?: HuntKid; question?: PublicQuestion; free?: boolean; error?: string; reason?: string };
    if (out.status !== 200) throw new Error(String(b.error ?? 'Try again.'));
    if (b.reason === 'answered') { take(b); throw new Error('That one was already answered. Here is the next.'); }
    pending.current = { kid: b.kid, question: b.question };
    if (b.free) setNote({ text: "Here are your coordinates anyway. Keep going!", good: true });
    return { correct: b.right === true, fact: factOf(q, b.answer as number), boxBefore: 0, boxAfter: 0, answer: b.answer as number };
  };
  const onDone = () => {
    const p = pending.current;
    pending.current = null;
    if (p) take(p);
  };

  const scan = async (code: string) => {
    setScanning(false);
    if (busy) return;
    setBusy(true);
    setProblem('');
    const out = await send({ action: 'play', do: 'scan', code });
    setBusy(false);
    const b = out.body as { kid?: HuntKid; question?: PublicQuestion; scan?: { found: boolean; square: string }; error?: string };
    if (out.status !== 200) { setProblem(String(b.error ?? 'Try again.')); return; }
    take(b);
    setTyped('');
    if (b.scan?.found) setNote({ text: b.kid?.chest ? '🎉 Found it! Write down your chest digit.' : '🎉 Found it! Pass the device to the next solver.', good: true });
    else if (b.scan && kid?.mode === 'compass') setNote({ text: 'Not this one! Go back and check your compass directions.', good: false });
    else if (b.scan) setNote({ text: `Not this one! This poster is at ${b.scan.square}. Yours is at ${kid?.square ?? 'other coordinates'}.`, good: false });
  };
  const [code, setCode] = useState('');
  const openChest = async () => {
    if (busy) return;
    setBusy(true);
    setProblem('');
    const out = await send({ action: 'play', do: 'chest', code });
    setBusy(false);
    const b = out.body as { kid?: HuntKid; chest?: { right: boolean }; error?: string };
    if (out.status !== 200) { setProblem(String(b.error ?? 'Try again.')); return; }
    take(b);
    if (!b.chest?.right) { setNote({ text: '🔒 Still locked! Check your digits and their order.', good: false }); setCode(''); }
  };
  const skip = async () => {
    const out = await send({ action: 'play', do: 'skip' });
    if (out.status === 200) take(out.body as { kid?: HuntKid; question?: PublicQuestion });
    else setProblem(String((out.body as { error?: string }).error ?? 'Try again.'));
  };

  if (!t) {
    return (
      <div className="hu-pad ch-pad">
        <header className="hu-pad__top"><b>🗺️ Code Hunt</b></header>
        {view.state === 'over' ? <Places g={g} mine={-1} /> : (
          <div className="hu-big">
            <p className="hu-up">You're in!</p>
            <h1 className="hu-name hu-name--mid">Waiting for the teams…</h1>
            <p className="hu-tip">Your teacher will make the teams. Keep your device for now.</p>
          </div>
        )}
      </div>
    );
  }

  const top = (
    <header className="hu-pad__top" style={{ background: t.colour }}>
      <b>🗺️ {t.name} team · {t.stop} of {t.of} posters</b>
    </header>
  );
  if (view.state === 'over') return <div className="hu-pad ch-pad">{top}<Places g={g} mine={team} /></div>;

  if (!isDevice) {
    return (
      <div className="hu-pad ch-pad">
        {top}
        <div className="hu-big hu-down">
          <div className="hu-down__icon" aria-hidden="true">📵</div>
          <h1 className="hu-name hu-name--mid">Put your device down</h1>
          <p className="hu-up">You're in <b style={{ color: t.colour }}>Team {t.name}</b>.</p>
          {t.device && <p className="hu-tip">📱 Your team plays on <b>{t.device.name}</b>'s device.</p>}
          {live && t.solver?.id === me && <p className="hu-you-next">⭐ You're the solver now! Go to your team's device.</p>}
          <TeamList t={t} me={me} />
        </div>
      </div>
    );
  }

  if (!live) {
    return (
      <div className="hu-pad ch-pad">
        {top}
        <div className="hu-big">
          <p className="hu-up">Team {t.name}</p>
          <h1 className="hu-name hu-name--mid">{station ? '✅ Ready!' : '📱 Keep this device'}</h1>
          <p className="hu-tip">{station ? `This is Team ${t.name}'s iPad. Go and sit with your team.` : "It's your team's only device. Everyone else in your team puts theirs away."}</p>
          <TeamList t={t} me={me} />
          <p className="hu-wait">Waiting for your teacher to press Start…</p>
        </div>
      </div>
    );
  }

  if (kid?.phase === 'done' || t.place !== null) {
    return (
      <div className="hu-pad ch-pad">
        {top}
        <div className="hu-big">
          <div className="hu-down__icon" aria-hidden="true">🏆</div>
          <h1 className="hu-name hu-name--mid">{kid?.chest || g.chest ? 'You opened the chest!' : 'You found every poster!'}</h1>
          <p className="hu-up">{t.place === 1 ? 'First team home! Amazing!' : `Finished in place ${t.place ?? ''}.`} Go back to your teacher.</p>
        </div>
      </div>
    );
  }

  if (kid?.phase === 'chest' && kid.chest) {
    const c = kid.chest;
    return (
      <div className="hu-pad ch-pad">
        {top}
        <div className="ch-chest">
          <div className="ch-chest__icon" aria-hidden="true">🧰</div>
          <h1 className="hu-name hu-name--mid">Open the chest!</h1>
          <p className="hu-up">Type the {c.need} digits from your posters, in the order you found them.</p>
          {note && <p className={`ch-note ${note.good ? 'ch-note--good' : ''}`} role="status">{note.text}</p>}
          <form className="ch-type ch-type--chest" onSubmit={(e) => { e.preventDefault(); if (code.length === c.need) void openChest(); }}>
            <label htmlFor="ch-chest">Chest code</label>
            <input id="ch-chest" value={code} maxLength={c.need} inputMode="numeric" autoComplete="off" onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            <button type="submit" className="ch-btn ch-btn--go" disabled={busy || code.length !== c.need}>🔓 Open</button>
          </form>
          {c.help
            ? <p className="ch-chest__help">💡 Your digits were: <b>{c.help.join(' ')}</b></p>
            : c.tries > 0 && <p className="hu-tip">{c.triesBeforeHelp - c.tries} more {c.triesBeforeHelp - c.tries === 1 ? 'try' : 'tries'}, then the digits show again.</p>}
          {problem && <p className="ch-problem" role="alert">{problem}</p>}
        </div>
      </div>
    );
  }

  const solverName = kid?.solver?.name ?? t.solver?.name ?? 'Solver';
  if (!kid || kid.phase === 'solve') {
    return (
      <div className="hu-pad ch-pad">
        {top}
        <div className="ch-solve">
          <p className="ch-solver">⭐ <b>{solverName}</b>, it's your turn to solve!</p>
          {note && <p className={`ch-note ${note.good ? 'ch-note--good' : ''}`} role="status">{note.text}</p>}
          {kid?.chest && kid.chest.digit !== null && (
            <p className="ch-digit">🔐 Poster {kid.chest.got}'s chest digit: <b>{kid.chest.digit}</b> <span>Write it down!</span></p>
          )}
          {question ? (
            <QuestionModal
              key={question.slot}
              question={{ id: question.slot, parts: question.parts, spoken: question.spoken, prompt: question.prompt, choices: question.choices, choiceLabels: question.choiceLabels, input: question.input, maxLength: question.maxLength }}
              title={kid?.mode === 'compass' && kid.from ? 'Solve it to get your compass directions' : 'Solve it to get your coordinates'}
              note={kid && kid.wrong > 0 ? `${kid.freeAfter - kid.wrong} more try, then you get the clue anyway` : `Poster ${t.stop + 1} of ${t.of}`}
              spot="Code Hunt" inline scribble={false} onSubmit={onSubmit} onDone={onDone}
            />
          ) : <p className="hu-wait">Getting {solverName}'s question…</p>}
          {problem && <p className="ch-problem" role="alert">{problem}</p>}
          {t.order.length > 1 && <button type="button" className="ch-link" onClick={() => void skip()}>{solverName} not here? Skip to the next person</button>}
        </div>
      </div>
    );
  }

  // Find: the clue (coordinates, or compass directions from the poster they're at), the map, the camera.
  const way = kid.mode === 'compass' && kid.from && kid.square ? compassWay(kid.from, kid.square) : null;
  return (
    <div className="hu-pad ch-pad">
      {top}
      <div className="ch-find">
        {way && kid.from ? (
          <>
            <p className="ch-find__ask">From the 📍 poster you're at, head</p>
            <p className="ch-compass" aria-label={kid.reo ? `Head ${way.head.reo}, ${way.head.en}` : `Head ${way.head.en}`}>
              <span aria-hidden="true">{way.head.arrow}</span> {kid.reo ? <>{way.head.reo} <small>({way.head.en})</small></> : way.head.en[0].toUpperCase() + way.head.en.slice(1)}
            </p>
            {help >= 1 && (
              <ol className="ch-legs">
                {way.legs.map((l) => <li key={l.point.en}>{l.point.arrow} {l.squares} {l.squares === 1 ? 'square' : 'squares'} {kid.reo ? `${l.point.reo} (${l.point.en})` : l.point.en}</li>)}
              </ol>
            )}
          </>
        ) : (
          <>
            <p className="ch-find__ask">Find the poster at these coordinates</p>
            <p className="ch-square" aria-label={`Coordinates ${kid.square ?? ''}`}>{kid.square}</p>
          </>
        )}
        {note && <p className={`ch-note ${note.good ? 'ch-note--good' : ''}`} role="status">{note.text}</p>}
        {way && kid.from ? <HuntMap square={null} help={0} dots pins={[{ ...posterAt(kid.from), colour: t.colour, label: '📍 You are here' }]} /> : <HuntMap square={kid.square} help={help} />}
        <div className="ch-row">
          {way ? (
            <button type="button" className="ch-btn ch-btn--help" onClick={() => setHelp(1)} disabled={help >= 1}>
              {help === 0 ? '💡 Help me: how many squares?' : '💡 Walk these squares on the map'}
            </button>
          ) : (
            <button type="button" className="ch-btn ch-btn--help" onClick={() => setHelp((h) => Math.min(2, h + 1))} disabled={help >= 2}>
              {help === 0 ? '💡 Help me' : help === 1 ? `💡 Column ${kid.square?.[0]} is lit. Now the row?` : `💡 Row ${kid.square?.slice(1)} is lit. Where do they cross?`}
            </button>
          )}
          <button type="button" className="ch-btn ch-btn--go" disabled={busy} onClick={() => setScanning(true)}>📷 Scan the poster</button>
        </div>
        <form className="ch-type" onSubmit={(e) => { e.preventDefault(); if (typed.trim().length === 4) void scan(typed); }}>
          <label htmlFor="ch-code">Or type the 4 letters:</label>
          <input id="ch-code" value={typed} maxLength={4} autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={(e) => setTyped(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} />
          <button type="submit" className="ch-btn" disabled={busy || typed.length !== 4}>Check</button>
        </form>
        {problem && <p className="ch-problem" role="alert">{problem}</p>}
      </div>
      {scanning && <Scanner onCode={(c) => void scan(c)} onClose={() => setScanning(false)} />}
    </div>
  );
}
