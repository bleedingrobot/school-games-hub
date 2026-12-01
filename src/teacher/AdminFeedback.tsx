/**
 * Admin → Question feedback (/teacher/admin/feedback; James, 26 Nov 2026): the tweak list. Every note a teacher saved with
 * "Feedback on this question" in a game (src/maths/FeedbackPanel.tsx), with the question, picture and Help me card exactly
 * as the pop-up showed them. Tick a note off as fixed, or not needed, once it's been looked at. "Copy for Claude" (1 Dec 2026)
 * copies every open note as one prompt for Claude Code to fix them and tick them off.
 */
import { useCallback, useEffect, useState } from 'react';
import { fetchFeedback, setFeedbackStatus, type FeedbackNote, type FeedbackStatus } from '../data/questionFeedback';
import { FriendlyError } from '../data/profile';
import { isFigure } from '../../shared/maths/figure';
import { FEEDBACK_TAGS } from '../maths/questionFeedback';
import { Figure } from '../maths/Figure';
import { QuestionPicture } from '../maths/QuestionPicture';
import '../pages/teacher-page.css';
import './admin.css';
import '../maths/maths.css';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');
const when = (iso: string) =>
  new Date(iso).toLocaleString('en-NZ', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const tagLabel = (tag: string) => FEEDBACK_TAGS.find((t) => t.tag === tag)?.label ?? tag;
const STATUS_WORDS: Record<FeedbackStatus, string> = { open: 'To look at', fixed: 'Fixed', skip: 'Not needed' };

/** The question as one line, with the answer box as "?" (or the answer, when the pop-up knew it). */
export function questionLine(note: FeedbackNote): string {
  return (note.question.parts ?? []).join(' ').replace(/\s+/g, ' ').trim();
}

/** The Help me cards saved with a note: a list now, one card in the first notes. */
const helpList = (note: FeedbackNote) => (Array.isArray(note.help) ? note.help : note.help ? [note.help] : []);

/** Every open note as one prompt for Claude Code: what was shown, what the teacher said, and how to tick each one off. */
export function claudePrompt(notes: FeedbackNote[]): string {
  const ids = notes.map((n) => n.id).join(', ');
  const blocks = notes.map((note) => {
    const q = note.question;
    const answer = q.answer === undefined ? null : q.choiceLabels?.[q.answer] ?? String(q.answer);
    const lines = [
      `## Note ${note.id}: ${q.title || 'Question'}`,
      `Teacher said: "${note.feedback}"`,
      note.tags.length ? `Tags: ${note.tags.map(tagLabel).join(', ')}` : '',
      `Where: ${[note.game && `game ${note.game}`, note.key && `fact key ${note.key}`, q.skill && `ladder skill ${q.skill}`].filter(Boolean).join(' · ') || 'not recorded'}`,
      q.prompt ? `Prompt: ${q.prompt}` : '',
      `Question: ${questionLine(note)}`,
      q.choiceLabels?.length ? `Choices: ${q.choiceLabels.join(' · ')}` : '',
      answer !== null ? `Answer: ${answer}` : '',
      q.helpBox ? `Help box: ${q.helpBox}` : '',
      q.figure ? `Figure: ${JSON.stringify(q.figure)}` : '',
      note.picture ? `Picture: ${JSON.stringify(note.picture)}` : '',
      ...helpList(note).map((c) => `Help me card "${c.title}":\n${c.steps.map((step, i) => `  ${i + 1}. ${step}`).join('\n')}`),
      helpList(note).length ? '' : 'Help me: none shown',
    ];
    return lines.filter(Boolean).join('\n');
  });
  return [
    `Please fix these ${notes.length} question feedback note${notes.length === 1 ? '' : 's'} from Admin > Question feedback`,
    '(https://bleedingrobot.github.io/school-games-hub/#/teacher/admin/feedback) in the school-games-hub repo.',
    'Each note is a teacher saying what was wrong with a maths question, its picture or its Help me card, with a copy of exactly',
    'what the pop-up showed. Find where each question, picture or Help me card is made (the fact key and ladder skill point the',
    'way: shared/maths, src/maths), fix it at the source so every game gets the fix, and put all the fixes in one PR.',
    '',
    'When the PR is live, clear the notes with the Supabase connector (execute_sql). Mark each fixed note with what was done:',
    `  update public.maths_question_feedback set status = 'fixed', note = 'Fixed in #<PR>: <what changed>', done_at = now() where id = <id>;`,
    "If a note needs no change, use status = 'skip' with a note saying why. Leave a note open, and tell me, if you're not sure.",
    `Note ids: ${ids}`,
    '',
    ...blocks.flatMap((b) => [b, '']),
  ].join('\n').trim();
}

function NoteCard({ note, onChange }: { note: FeedbackNote; onChange: () => void }) {
  const [reply, setReply] = useState(note.note);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState('');
  const q = note.question;
  const answer =
    q.answer === undefined ? null : q.choiceLabels?.[q.answer] ?? String(q.answer);
  const mark = async (status: FeedbackStatus) => {
    setBusy(true);
    setTrouble('');
    try {
      await setFeedbackStatus(note.id, status, status === 'open' ? '' : reply.trim());
      onChange();
    } catch (error) {
      setTrouble(errorText(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="panel admin-feedback__item" data-status={note.status}>
      <div className="admin-feedback__head">
        <span className="admin-feedback__where">{q.title || 'Question'}</span>
        <span className="admin-feedback__meta">
          {note.author || note.authorEmail.split('@')[0] || 'A teacher'}, {when(note.at)}
        </span>
      </div>
      <p className="admin-feedback__words">“{note.feedback}”</p>
      {note.tags.length > 0 && (
        <p className="admin-feedback__tags">
          {note.tags.map((t) => (
            <span key={t} className="admin-feedback__tag">
              {tagLabel(t)}
            </span>
          ))}
        </p>
      )}
      <div className="admin-feedback__shown">
        <div className="admin-feedback__question">
          {q.prompt && <p className="admin-feedback__prompt">{q.prompt}</p>}
          <p className="admin-feedback__fact">{questionLine(note)}</p>
          {q.choiceLabels && q.choiceLabels.length > 0 && (
            <p className="admin-feedback__choices">Choices: {q.choiceLabels.join(' · ')}</p>
          )}
          {answer !== null && <p className="admin-feedback__answer">Answer: {answer}</p>}
          {isFigure(q.figure) && <Figure figure={q.figure} />}
          {note.picture && <QuestionPicture picture={note.picture} />}
        </div>
        <div className="admin-feedback__help">
          {helpList(note).length ? (
            helpList(note).map((c, n) => (
              <div key={n} className="help-card">
                <p className="help-card__title">{c.title}</p>
                <ol className="help-card__steps">
                  {c.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            ))
          ) : (
            <p className="admin-feedback__none">No Help me card on this question.</p>
          )}
          {q.helpBox && <p className="admin-feedback__none">Help box: {q.helpBox}</p>}
        </div>
      </div>
      <p className="admin-feedback__meta">
        {[q.skill, note.key, note.game].filter(Boolean).join(' · ')}
      </p>
      <div className="admin-feedback__actions">
        {note.status === 'open' ? (
          <>
            <label className="admin-feedback__reply">
              What was done (optional)
              <input value={reply} maxLength={1000} onChange={(e) => setReply(e.target.value)} />
            </label>
            <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => mark('fixed')}>
              Fixed
            </button>
            <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => mark('skip')}>
              Not needed
            </button>
          </>
        ) : (
          <>
            <span className="admin-feedback__done">
              {STATUS_WORDS[note.status]}
              {note.doneAt ? ` ${when(note.doneAt)}` : ''}
              {note.note ? `: ${note.note}` : ''}
            </span>
            <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => mark('open')}>
              Back on the list
            </button>
          </>
        )}
      </div>
      {trouble && <p role="alert" className="teacher__status">{trouble}</p>}
    </li>
  );
}

export function AdminFeedback() {
  const [which, setWhich] = useState<'open' | 'done'>('open');
  const [notes, setNotes] = useState<FeedbackNote[] | null>(null);
  const [failed, setFailed] = useState('');
  const [copied, setCopied] = useState('');
  const [copyText, setCopyText] = useState('');
  const copyForClaude = async () => {
    if (!notes?.length) return;
    const text = claudePrompt(notes);
    setCopyText('');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`Copied ${notes.length} note${notes.length === 1 ? '' : 's'} as a prompt. Paste it into Claude.`);
    } catch {
      setCopied('Couldn’t reach the clipboard. Copy the prompt from the box below.');
      setCopyText(text);
    }
  };
  const load = useCallback(() => {
    setFailed('');
    fetchFeedback(which).then(setNotes, (error) => setFailed(errorText(error)));
  }, [which]);
  useEffect(() => {
    setNotes(null);
    setCopied('');
    setCopyText('');
    load();
  }, [load]);

  return (
    <>
      <section className="panel" aria-labelledby="feedback-title">
        <h2 id="feedback-title" className="panel__title">
          Question feedback
        </h2>
        <p className="admin-feedback__intro">
          Notes teachers saved with “Feedback on this question” in the games, with the question, picture and Help me as they
          were shown. Tick each one off once it’s been looked at.
        </p>
        <div className="admin__actions" role="group" aria-label="Which notes">
          <button type="button" className="button button--light-outline admin__small" aria-pressed={which === 'open'} onClick={() => setWhich('open')}>
            To look at
          </button>
          <button type="button" className="button button--light-outline admin__small" aria-pressed={which === 'done'} onClick={() => setWhich('done')}>
            Done
          </button>
          {which === 'open' && (
            <button type="button" className="button button--light-outline admin__small" disabled={!notes?.length} onClick={copyForClaude}>
              Copy for Claude
            </button>
          )}
        </div>
        {copied && <p role="status" className="teacher__status">{copied}</p>}
        {copyText && (
          <textarea className="admin-feedback__copy" readOnly value={copyText} rows={12} onFocus={(e) => e.currentTarget.select()} />
        )}
      </section>
      {failed ? (
        <p className="panel panel__empty">{failed}</p>
      ) : !notes ? (
        <p className="panel panel__empty">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="panel panel__empty">
          {which === 'open' ? 'Nothing to look at. Notes saved in the games show up here.' : 'Nothing ticked off yet.'}
        </p>
      ) : (
        <ul className="admin-feedback__list">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} onChange={load} />
          ))}
        </ul>
      )}
    </>
  );
}
