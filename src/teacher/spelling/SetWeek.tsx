/** Setting a week of spelling: pick one of the school's weeks or type your own words, and choose who gets which. */
import { useState } from 'react';
import { mondays, planProblem, USUAL_PLAN } from '../../../shared/spelling/days';
import { wordsIn } from '../../../shared/spelling/marks';
import { COLOURS, SCHOOL_WEEKS, SPELLING_YEARS, type Colour, type SpellingYear } from '../../../shared/spelling/weeks';
import { bankWord } from '../../../shared/spelling/words';
import { nzToday } from '../../../shared/unlimited';
import { askForWord, saveWeek, type TeacherWeek, type WeekDraft } from '../../spelling/data';
import { DayPicker } from './DayPicker';
import { check, schoolWeek, without, withWord, type Checked } from './items';

export const LIST_NAME: Record<Colour, string> = { green: 'Green', blue: 'Blue', red: 'Red' };
const EMPTY: WeekDraft = { title: '', rule: '', practice: null, year: null, week: null, items: [], firstTry: true, days: USUAL_PLAN, starts: null };
type NotIn = Exclude<Checked, { bank: object }>;

interface Props {
  classId: string;
  yearLevel: number | null;
  /** The week being changed, or null for a new one. */
  editing: TeacherWeek | null;
  /** The school's weeks this class has had, as "4-12". */
  used: Set<string>;
  onSaved: (id: number) => void;
  onAsked: () => void;
  onCancel: () => void;
}

export function SetWeek({ classId, yearLevel, editing, used, onSaved, onAsked, onCancel }: Props) {
  const [draft, setDraft] = useState<WeekDraft | null>(editing);
  const starts = draft?.starts ?? mondays(nzToday()).usual;
  const problem = draft?.days ? planProblem(draft.days) : '';
  const [year, setYear] = useState<SpellingYear>(() => SPELLING_YEARS.find((y) => y === (editing?.year ?? yearLevel)) ?? 4);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const change = (part: Partial<WeekDraft>) => setDraft((d) => ({ ...(d ?? EMPTY), ...part }));

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setBad('');
    try {
      onSaved(await saveWeek(classId, editing?.id ?? null, { ...draft, starts: draft.days ? starts : null }));
    } catch (e) {
      setBad((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section className="panel tsp-set" aria-labelledby="tsp-set-title">
      <h2 className="panel__title" id="tsp-set-title">{editing ? 'Change this week' : 'Set a week'}</h2>
      {!editing && (
        <>
          <div className="tsp-row" role="group" aria-label="Year">
            {SPELLING_YEARS.map((y) => <button key={y} type="button" className={`button${y === year ? ' button--primary' : ''}`} aria-pressed={y === year} onClick={() => setYear(y)}>Year {y}</button>)}
          </div>
          <label className="tsp-field">
            Pick one of the school’s weeks
            <select value={draft?.year === year ? String(draft.week) : ''} onChange={(e) => e.target.value && setDraft((d) => ({ ...schoolWeek(year, Number(e.target.value)), ...(d && { days: d.days, starts: d.starts, firstTry: d.firstTry }) }))}>
              <option value="">Choose a week</option>
              {SCHOOL_WEEKS[year].map((w) => <option key={w.week} value={w.week}>Week {w.week}: {w.focus}{used.has(`${year}-${w.week}`) ? ' (already set)' : ''}</option>)}
            </select>
          </label>
          {!draft && <button type="button" className="button" onClick={() => setDraft(EMPTY)}>Or start with my own words</button>}
        </>
      )}
      {draft && (
        <>
          <label className="tsp-field">Name students see<input type="text" value={draft.title} maxLength={80} onChange={(e) => change({ title: e.target.value })} placeholder="Words from our space topic" /></label>
          <label className="tsp-field">The rule or tip (you can leave this out)<input type="text" value={draft.rule} maxLength={200} onChange={(e) => change({ rule: e.target.value })} /></label>
          <div className="tsp-lists">
            {COLOURS.map((colour) => {
              const words = draft.items.filter((i) => i.colours.includes(colour));
              return (
                <div key={colour} className={`tsp-list tsp-list--${colour}`}>
                  <h3>{LIST_NAME[colour]} list <span>{words.length} word{words.length === 1 ? '' : 's'}</span></h3>
                  <ul>
                    {words.map((i) => (
                      <li key={i.word} title={i.sentence}>
                        {i.word}
                        <button type="button" aria-label={`Take ${i.word} off the ${colour} list`} onClick={() => change({ items: without(draft.items, i.word, colour) })}>×</button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <AddWords draft={draft} onItems={(items) => change({ items })} onAsked={onAsked} />
          <label className="tsp-tick"><input type="checkbox" checked={draft.days !== null} onChange={(e) => change({ days: e.target.checked ? USUAL_PLAN : null })} /> Give students a short activity each day</label>
          {draft.days ? (
            <DayPicker days={draft.days} starts={starts} onChange={(days, from) => change({ days, starts: from })} />
          ) : (
            <label className="tsp-tick"><input type="checkbox" checked={draft.firstTry} onChange={(e) => change({ firstTry: e.target.checked })} /> Start with a first try, so each student only practises the words they miss</label>
          )}
          {bad && <p className="tsp-bad" role="alert">{bad}</p>}
          <p className="tsp-row">
            <button type="button" className="button button--primary" disabled={busy || !draft.title.trim() || draft.items.length === 0 || problem !== ''} onClick={() => void save()}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Set this week'}</button>
            <button type="button" className="button" onClick={onCancel}>Cancel</button>
          </p>
        </>
      )}
      {!draft && <button type="button" className="button" onClick={onCancel}>Cancel</button>}
    </section>
  );
}

function AddWords({ draft, onItems, onAsked }: { draft: WeekDraft; onItems: (items: WeekDraft['items']) => void; onAsked: () => void }) {
  const [text, setText] = useState('');
  const [who, setWho] = useState<Colour | 'all'>('all');
  const [notIn, setNotIn] = useState<NotIn[]>([]);
  const [said, setSaid] = useState('');
  const colours = who === 'all' ? COLOURS : [who];

  const add = () => {
    const checked = wordsIn(text).map(check);
    let items = draft.items;
    const left: NotIn[] = [];
    for (const c of checked) {
      if (c.bank) items = withWord(items, c.bank, colours);
      else left.push(c);
    }
    onItems(items);
    setNotIn(left);
    const n = checked.length - left.length;
    setSaid(checked.length === 0 ? '' : `${n} word${n === 1 ? '' : 's'} added.`);
    setText('');
  };
  const done = (typed: string) => setNotIn((list) => list.filter((c) => c.typed !== typed));
  return (
    <div className="tsp-add">
      <label className="tsp-field">Add your own words, one on each line or with commas<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="tsp-row">
        <label>Add to{' '}
          <select value={who} onChange={(e) => setWho(e.target.value as Colour | 'all')}>
            <option value="all">everyone’s list</option>
            {COLOURS.map((c) => <option key={c} value={c}>the {c} list</option>)}
          </select>
        </label>
        <button type="button" className="button" disabled={!text.trim()} onClick={add}>Add words</button>
        <span role="status">{said}</span>
      </div>
      {notIn.length > 0 && (
        <ul className="tsp-notin" aria-label="Words that aren’t in yet">
          {notIn.map((c) => (
            <NotInYet
              key={c.typed}
              word={c}
              onUse={(word) => {
                onItems(withWord(draft.items, bankWord(word)!, colours));
                done(c.typed);
              }}
              onSwap={(word) => setNotIn((list) => list.map((x) => (x.typed === c.typed ? { typed: word, bank: null, problem: 'waiting' } : x)))}
              onAsked={onAsked}
              onDrop={() => done(c.typed)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function NotInYet({ word: c, onUse, onSwap, onAsked, onDrop }: { word: NotIn; onUse: (word: string) => void; onSwap: (word: string) => void; onAsked: () => void; onDrop: () => void }) {
  const [sentence, setSentence] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'asked'>('');
  const [bad, setBad] = useState('');
  const ask = async () => {
    setState('busy');
    setBad('');
    try {
      await askForWord(c.typed, sentence.trim());
      setState('asked');
      onAsked();
    } catch (e) {
      setBad((e as Error).message);
      setState('');
    }
  };
  if (state === 'asked') return <li><span><strong>{c.typed}</strong> is on the list for Bella to record. You can add it here once she has.</span> <button type="button" className="button" onClick={onDrop}>OK</button></li>;
  if (c.problem === 'letters') return <li><span><strong>{c.typed}</strong> can’t be used. A word can only have letters, macrons, apostrophes, hyphens and spaces.</span> <button type="button" className="button" onClick={onDrop}>Leave it out</button></li>;
  if (c.instead) {
    const instead = c.instead;
    return (
      <li>
        <span><strong>{c.typed}</strong> {c.problem === 'american' ? 'looks like the American spelling.' : 'is missing its macron.'}</span>
        <button type="button" className="button button--primary" onClick={() => (bankWord(instead) ? onUse(instead) : onSwap(instead))}>Use {instead}</button>
        <button type="button" className="button" onClick={onDrop}>Leave it out</button>
      </li>
    );
  }
  return (
    <li>
      <span><strong>{c.typed}</strong> can’t go in a test yet, because Bella hasn’t recorded it. Check the spelling, then ask for it.</span>
      <label className="tsp-field">A sentence with the word in it (don’t use students’ names)<input type="text" maxLength={160} value={sentence} onChange={(e) => setSentence(e.target.value)} /></label>
      {bad && <span className="tsp-bad" role="alert">{bad}</span>}
      <span className="tsp-row">
        <button type="button" className="button button--primary" disabled={state === 'busy'} onClick={() => void ask()}>Ask for it</button>
        <button type="button" className="button" onClick={onDrop}>Leave it out</button>
      </span>
    </li>
  );
}
