import type { BankSkill } from '../bank';

/** RS.Y8.CRA.INT.P1: Whose voice is missing? */
export const MISSING_VOICE_Y8: BankSkill = {
  id: 'missing-voice-y8',
  help: { title: 'Who isn’t speaking?', steps: ['List who speaks, or whose side is told.', 'Ask who else was there, or is affected.', 'Imagine their side, and see how the story changes.'] },
  texts: {
    play: 'News: The new Harbour Playground was planned by the council, an artist and a garden designer. “It’s the most beautiful playground in the country,” said the artist. The slides are made of silver metal and get too hot to use in summer. “We asked everyone who matters,” said the council.',
    dam: 'Plaque beside a lake, 1951 ¶ This dam was built by skilled engineers to bring light to ten thousand homes. It is a triumph! The farms and houses in the valley, now under the lake, were cleared in only six weeks.',
    climb: 'From a climber’s book, 1909 ¶ I stood on the summit at noon, alone in my triumph. My guide, who had cut every step in the ice, carried the tent and cooked the porridge, waited a little way below. So the mountain was won at last, by one man’s courage.',
    library: 'School newsletter: From next term the library will be closed at lunchtime. Teachers will have a quieter break, the caretaker will have less to clean and the office will save on heating. We are sure that everyone will welcome the change.',
    dolphin: 'Review of a boat trip: Five stars! We got so close to the dolphins that we could nearly touch them. They swam away twice, but our clever captain caught up with them each time. The children squealed for a whole hour. We’ll be back!',
    box: 'Museum label, 1930: Carved box. Maker unknown. Given by Mr J. Hill. ¶ Museum label today: Waka huia, a treasure box for precious things. Our kuia knew the carving at once and told us which whānau it came from. They visit it often, and are talking with us about bringing it home.',
    bears: 'Once upon a time a hungry girl found some porridge, tried out a few chairs and took a well-earned nap. Then three rude bears burst in without even knocking, and growled about their breakfast. The poor girl had to leave by the window.',
    cannery: 'The book Our Town’s First Hundred Years lists nine mayors, four doctors and a famous racehorse. On page 40 there is a photograph of sixty women working at long tables. The words underneath say: “The cannery, owned by Mr G. Pratt.”',
  },
  types: [
    { id: 'who-is-missing', ask: '', tip: 'Ask who is affected but never gets a say.', lines: [
      'play: Whose view is missing from this news story?|the children’s|the artist’s|the council’s',
      'dam: Who lost the most, but gets no say on the plaque?|the valley’s families|the skilled engineers|the ten thousand homes',
      'climb: Whose side of the climb are we never told?|the guide’s|the climber’s',
      'dolphin: Whose needs does the reviewer never think about?|the dolphins’|the children’s|the reviewer’s own',
      'cannery: Who is in the photograph, but not in the words under it?|the women|the mayors|Mr Pratt',
    ] },
    { id: 'who-is-heard', ask: '', tip: 'Notice who speaks and whose side is taken.', lines: [
      'library: Whose gains does the newsletter list?|the staff’s|the pupils’|the parents’',
      'box: Which person does the 1930 label name?|the one who gave the box|the one who carved the box|the one who owned it first',
      'bears: Whose side does this version take?|the girl’s|the bears’|neither side’s',
      'play: Who says that the playground is beautiful?|someone who helped plan it|someone who went on the slide|someone who lives beside it',
      'dam: Whose pride do you hear on the plaque?|the dam builders’|the valley farmers’|the lake’s visitors’',
    ] },
    { id: 'what-they-might-say', ask: '', tip: 'Use clues in the text to imagine the missing voice.', lines: [
      'climb: What might the guide say about this page?|He had a lot of help|I stayed at home that day|I wish I had been asked along',
      'library: What might a pupil who reads at lunchtime say?|Where can I go now?|At last, a quieter break!|Good, less for me to clean.',
      'dolphin: If the dolphins could speak, what might they say?|We were trying to leave!|Please come closer next time.|You were too slow for a race.',
      'box: What might the whānau say about the 1930 label?|It was never unknown to us|It tells our whole story|It thanks the right people',
      'cannery: What might one of the sixty women say about page 40?|We made that place run|Nobody took our picture|They wrote too much about us',
    ] },
    { id: 'clue-to-the-gap', ask: '', tip: 'A small detail often gives the missing side away.', lines: [
      'play: Which detail hints that children weren’t asked?|the hot slides|the artist’s words|the name of the playground',
      'library: Which words speak for pupils without asking them?|everyone will welcome|a quieter break|save on heating',
      'dolphin: Which detail hints at what the dolphins wanted?|They swam away twice|The children squealed|The trip got five stars',
      'bears: Which detail hints that the bears lived there?|It was their breakfast|They were growling|They burst in',
      'cannery: Which detail best shows that the book overlooks workers?|A racehorse makes the list|There are at least 40 pages|The tables are long',
    ] },
    { id: 'if-we-heard-them', ask: '', tip: 'Add the missing side, then read the text again in your head.', lines: [
      'library: If pupils’ views were added, how might the change seem?|less welcome|more welcome|just the same',
      'box: How does today’s label change how we see the box?|It now has a family|It is now a mystery|It now belongs to Mr Hill',
      'bears: If the bears told the story, what would the girl become?|an intruder|a guest|a hero',
      'climb: If the guide’s side were told, what would change most?|who deserves the credit|what time they got to the top|what they had for breakfast',
      'dam: If the families’ story were added, how might “triumph” seem?|less simple|more certain|more exciting',
    ] },
    { id: 'words-that-hide', ask: '', tip: 'Look for words that shrink one side or puff up the other.', lines: [
      'climb: Which words give the climber all the credit?|one man’s courage|every step in the ice|a little way below',
      'dolphin: Which word praises what the dolphins may have hated?|clever|children|twice',
      'box: Which words on the 1930 label shut the whānau out?|Maker unknown|Carved box|precious things',
      'bears: Which words make the girl’s actions sound fair?|well-earned|burst in|by the window',
      'cannery: Which words turn the photograph into one man’s story?|owned by|nine mayors|long tables',
    ] },
    { id: 'question-to-ask', ask: '', tip: 'A good question goes looking for the missing side.', lines: [
      'play: Which question would best test the council’s claim?|Did you ask any children?|Who made the silver slides?|What else has the artist made?',
      'dam: Which question would best uncover the missing story?|Where did the families go?|How many homes got light?|How long did it all take?',
      'climb: Which question would best uncover the missing story?|How did the guide see it?|What time was the summit?|What did they eat that day?',
      'bears: Which question would best bring out the other side?|Whose house was it?|Was the porridge sweet?|How long was the nap?',
      'box: Which question does today’s label answer that the 1930 one can’t?|Whose treasure is it?|Who gave it to the museum?|Is it carved?',
    ] },
    { id: 'where-to-find-it', ask: '', tip: 'Ask who was there, or who knows, but wasn’t asked.', lines: [
      'play: Who could best fill the gap in this story?|families who use the slides|the artist’s best friend|another garden designer',
      'dam: Which source would best fill the gap?|a valley farmer’s diary|an engineer’s drawings|a bill for electric lights',
      'library: Which source would best fill the gap?|a survey of library users|the caretaker’s timetable|last year’s heating bill',
      'dolphin: Who could best speak up for the dolphins?|a scientist who studies them|the boat’s clever captain|a family who gave five stars',
      'cannery: Which source would best fill the gap?|letters from the workers|a portrait of Mr Pratt|a list of the town’s mayors',
    ] },
  ],
};
