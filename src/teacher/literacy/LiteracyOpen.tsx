/** Who can use literacy in this class: teachers only until a school admin opens it (James decides when). */
import { useState } from 'react';
import { openLiteracyToClass } from '../../data/literacy';
import { useTeacherClass } from '../TeacherClass';
import { errorText, useClassLiteracy } from './useClassLiteracy';
import './literacy.css';

export function LiteracyOpen() {
  const { classId, current } = useTeacherClass();
  return classId && current ? <OpenToClass key={classId} classId={classId} className={current.name} /> : null;
}

function OpenToClass({ classId, className }: { classId: string; className: string }) {
  const { data, reload } = useClassLiteracy(classId);
  const [sure, setSure] = useState(false);
  const [trouble, setTrouble] = useState<string | null>(null);
  if (!data) return null;
  async function flip(open: boolean) {
    setSure(false);
    try {
      await openLiteracyToClass(classId, open);
      setTrouble(null);
      reload();
    } catch (error) {
      setTrouble(errorText(error));
    }
  }
  return (
    <section className="panel lit-open" aria-label="Who can use literacy">
      <p>
        {data.open ? `Students in ${className} can pick Maths or Literacy on their home page.` : `Only teachers can use literacy. Students in ${className} just see maths.`}
        {!data.open && !data.mayOpen && ' A school admin can open it to the class.'}
      </p>
      {data.mayOpen && !sure && (
        <button type="button" className="button button--light-outline" onClick={() => setSure(true)}>
          {data.open ? 'Close it to students' : 'Open it to this class'}
        </button>
      )}
      {sure && (
        <p className="lit-open__sure">
          <span>{data.open ? 'Students go back to maths only. Nothing is lost.' : 'Every student in this class will be able to pick Literacy. Are you sure?'}</span>
          <button type="button" className="button button--primary" onClick={() => void flip(!data.open)}>{data.open ? 'Yes, close it' : 'Yes, open it'}</button>
          <button type="button" className="button button--light-outline" onClick={() => setSure(false)}>Cancel</button>
        </p>
      )}
      {trouble && <p role="alert">{trouble}</p>}
    </section>
  );
}
