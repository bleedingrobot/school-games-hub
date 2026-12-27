/**
 * The games' own words say "maths" ("One maths answer for a boost"). While Literacy is picked they say "literacy" there instead, on the
 * screen (SubjectWords.tsx) and out loud (src/speech.ts). Names keep theirs (Maths Monsters, Dragon Maths).
 */
const LITERACY: Record<string, string> = { maths: 'literacy', Maths: 'Literacy', MATHS: 'LITERACY' };
export const literacyWords = (text: string): string =>
  text.replace(/(Dragon )?\b(maths|Maths|MATHS)\b( Monsters)?/g, (all, before, word: string, after) => (before || after ? all : LITERACY[word]));

/** Bella reading the literacy questions (scripts/literacy-voice.py). "Maths" in a question is part of the question ("Maths is fun": a fact or an opinion?). */
export const LITERACY_CLIPS = `${import.meta.env.BASE_URL}voice/literacy/`;
