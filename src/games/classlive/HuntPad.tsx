/**
 * A pupil's device in Code Hunt (docs/HUNT-PLAN.md). Everyone joins on their own device. Once the teacher has made the
 * teams, each team's first pupil keeps theirs: it is the team's device. Everyone else's says "Put your device down".
 *
 * On the team's device, round and round until every poster is found:
 *   1. Solve: the solver (turns go round the team) answers their own ladder question.
 *   2. Find: the device shows the grid square ("F8") on the school map. Help lights the column, then the row.
 *   3. Scan: the camera reads the poster's QR code (or type the 4 letters). The wrong poster says where it is.
 */
import jsQR from 'jsqr';
import { useCallback, useEffect, useRef, useState } from 'react';
import { HUNT_COLS, HUNT_ROWS, posterOfCode } from '../../../shared/classlive/hunt';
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

/** The school map with the grid, and (for Help) the column, the row or the square lit up. */
export function HuntMap({ square, help, pins = [] }: { square: string | null; help: number; pins?: { x: number; y: number; colour: string; label: string }[] }) {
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
      {col >= 0 && row >= 0 && help >= 3 && <i className="ch-map__square" style={{ left: pc(MAP_BOX.left + col * cw), top: pc(MAP_BOX.top + row * rh), width: pc(cw), height: pc(rh) }} />}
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

export function HuntPad({ link, room, view, setView, me }: {
  link: ClassLiveLink;
  room: number | null;
  view: RoomView;
  setView: (v: RoomView) => void;
  /** This pupil's id. */
  me: string | null;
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
    if (b.free) setNote({ text: "Here's your square anyway. Keep going!", good: true });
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
    if (b.scan?.found) setNote({ text: '🎉 Found it! Pass the device to the next solver.', good: true });
    else if (b.scan) setNote({ text: `Not this one! This poster is in ${b.scan.square}. Yours is in ${kid?.square ?? 'another square'}.`, good: false });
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
          <h1 className="hu-name hu-name--mid">📱 Keep this device</h1>
          <p className="hu-tip">It's your team's only device. Everyone else in your team puts theirs away.</p>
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
          <h1 className="hu-name hu-name--mid">You found every poster!</h1>
          <p className="hu-up">{t.place === 1 ? 'First team home! Amazing!' : `Finished in place ${t.place ?? ''}.`} Go back to your teacher.</p>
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
          {question ? (
            <QuestionModal
              key={question.slot}
              question={{ id: question.slot, parts: question.parts, spoken: question.spoken, prompt: question.prompt, choices: question.choices, choiceLabels: question.choiceLabels, input: question.input, maxLength: question.maxLength }}
              title="Solve it to get your grid square"
              note={kid && kid.wrong > 0 ? `${kid.freeAfter - kid.wrong} more try, then you get the square anyway` : `Poster ${t.stop + 1} of ${t.of}`}
              spot="Code Hunt" inline scribble={false} onSubmit={onSubmit} onDone={onDone}
            />
          ) : <p className="hu-wait">Getting {solverName}'s question…</p>}
          {problem && <p className="ch-problem" role="alert">{problem}</p>}
          {t.order.length > 1 && <button type="button" className="ch-link" onClick={() => void skip()}>{solverName} not here? Skip to the next person</button>}
        </div>
      </div>
    );
  }

  // Find: the square, the map, the camera.
  return (
    <div className="hu-pad ch-pad">
      {top}
      <div className="ch-find">
        <p className="ch-find__ask">Find the poster in square</p>
        <p className="ch-square" aria-label={`Square ${kid.square ?? ''}`}>{kid.square}</p>
        {note && <p className={`ch-note ${note.good ? 'ch-note--good' : ''}`} role="status">{note.text}</p>}
        <HuntMap square={kid.square} help={help} />
        <div className="ch-row">
          <button type="button" className="ch-btn ch-btn--help" onClick={() => setHelp((h) => Math.min(3, h + 1))} disabled={help >= 3}>
            {help === 0 ? '💡 Help me' : help === 1 ? `💡 Column ${kid.square?.[0]} is lit. Now the row?` : help === 2 ? `💡 Row ${kid.square?.slice(1)} is lit. Show the square?` : '💡 There it is!'}
          </button>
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
