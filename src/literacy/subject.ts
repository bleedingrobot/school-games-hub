/**
 * The subject picked after signing in, kept for this visit only (this browser tab) and for this person only. The games' server
 * is told separately (useSubjectSaved.ts).
 */
export type Subject = 'maths' | 'literacy';

const KEY = 'sgh-subject';

export function readSubject(me: string): Subject | null {
  try {
    const [who, subject] = (sessionStorage.getItem(KEY) ?? '').split('|');
    return who === me && (subject === 'maths' || subject === 'literacy') ? subject : null;
  } catch {
    return null;
  }
}

export function saveSubject(me: string, subject: Subject): void {
  try {
    sessionStorage.setItem(KEY, `${me}|${subject}`);
  } catch {
    // Storage blocked: they are asked again next time they open the home page.
  }
}
