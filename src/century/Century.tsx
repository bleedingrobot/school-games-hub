/** Century Club at its address: the page, with the Maths or Literacy switch for anyone literacy is open to (src/literacy/subject.ts). */
import { useAuth } from '../auth/AuthContext';
import { saveSubject, useLiteracyKnown, useLiteracyOpen, useSubject } from '../literacy/subject';
import { useSubjectSaved } from '../literacy/useSubjectSaved';
import CenturyPage from './CenturyPage';

export default function Century() {
  const me = useAuth().profile?.id;
  useLiteracyKnown();
  const open = useLiteracyOpen();
  const now = useSubject();
  const { saved, failed, retry } = useSubjectSaved(open ? now : null);
  return <CenturyPage subjects={open && me ? { now, ready: saved, failed, retry, pick: (s) => saveSubject(me, s) } : undefined} />;
}
