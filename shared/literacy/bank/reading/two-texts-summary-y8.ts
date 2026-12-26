import type { BankSkill } from '../bank';

/** RS.Y8.CMP.STR.P3: One idea in two texts */
export const TWO_TEXTS_SUMMARY_Y8: BankSkill = {
  id: 'two-texts-summary-y8',
  help: { title: 'One idea, two texts', steps: ['Say in a few words what each text is about.', 'Find the idea that is true of both.', 'Drop any idea that only one text has.'] },
  texts: {
    mend: 'Text A: At the repair café, Moana’s toaster was fixed in ten minutes. The only fault was one loose wire. She had nearly thrown it out. ¶ Text B: My jacket has three patches now. Each is a different colour, and each has given me one more winter. People keep asking me where I bought it.',
    rest: 'Text A: While you sleep, your brain sorts through the day and stores what matters. Students who sleep well often remember more. ¶ Text B: Coach’s notes: Jaya trained till ten every night and kept getting slower. We cut two sessions and set a bedtime. On Saturday she swam her best time yet.',
    shade: 'Text A: On a hot day, a leafy street can be several degrees cooler than a bare one. Leaves give shade, and they let water out into the air. ¶ Text B: When the big plane tree came down, old Mr Faleolo moved his chair indoors. No one sat on the wall any more. The children crossed the road to walk under the library’s tree.',
    nest: 'Text A: Kororā, or little penguins, need somewhere safe to nest. This winter, volunteers built wooden boxes and set them along our coast, away from dogs. ¶ Text B: I check box 14 every Sunday. Empty, empty, empty. Then today: two fluffy chicks and one very cross parent. I grinned all the way home.',
    language: 'Text A: My Tongan was shy at first. Then I began ringing Grandma on Sundays and using it at the bakery. Now it comes out by itself. ¶ Text B: A language is strong when people use it. Signs, songs, shops and text messages all help te reo Māori to grow. Shut up in a textbook, any language fades.',
    thanks: 'Text A: The bridge took four years to build. Newspapers named the engineer. None of them named the ninety people who mixed and poured the concrete. ¶ Text B: Someone set out all the chairs. ¶ Someone filled the urn. ¶ The speeches thanked the speakers, ¶ and each one took a turn.',
    turnback: 'Text A: Captain Ngata turned the boat round one kilometre from the island. The crew groaned. An hour later, the wind tore the flag off the wharf. ¶ Text B: Tramping advice: Choose a turn-back time before you leave, and stick to it, even if the top looks close. The mountain will still be there next year.',
    lemons: 'Text A: Room 5 grew forty lettuces. The slugs got six. The rest went to the food bank, and a thank-you card now hangs on our wall. ¶ Text B: Nobody on Tūī Street can finish a whole tree of lemons, so bags hang on the fences with a sign: Help yourself. Last week someone left a jar of lemon jam in return.',
  },
  types: [
    { id: 'idea-they-share', ask: '', tip: 'The idea must be true of both texts.', lines: [
      'mend: Which idea is in both texts?|Mending beats throwing away|New things are better made|Only experts can mend things',
      'rest: Which idea is in both texts?|Rest helps you do your best|Late training makes you strong|Students should swim more',
      'shade: Which idea is in both texts?|Streets need their trees|Big trees can be a danger|Leaves let out water',
      'language: Which idea is in both texts?|Languages live by being used|Languages are best from books|Shops should have more signs',
      'lemons: Which idea is in both texts?|Sharing food links people|Slugs ruin most gardens|Spare fruit should be sold',
    ] },
    { id: 'proof-in-text-a', ask: '', tip: 'Look only at Text A for this one.', lines: [
      'nest: What in Text A shows people helping wildlife?|the boxes they built|the fluffy chicks|the check every Sunday',
      'thanks: What in Text A shows workers being overlooked?|Ninety people were not named|The engineer was in newspapers|The bridge took four years',
      'turnback: What in Text A proves that the captain chose well?|the torn-off flag|the groaning crew|the last kilometre',
      'mend: What in Text A shows that mending can be easy?|It took ten minutes|It was nearly thrown out|It was only a toaster',
      'rest: What does Text A say sleep helps with?|remembering|swimming|getting up early',
    ] },
    { id: 'proof-in-text-b', ask: '', tip: 'Look only at Text B for this one.', lines: [
      'shade: In Text B, why did the children cross the road?|to walk in the shade|to visit Mr Faleolo|to sit on the wall',
      'nest: What in Text B shows that the boxes work?|two fluffy chicks|the earlier empty checks|the grin on the way home',
      'language: In Text B, what makes a language fade?|being kept only in books|being used in songs|being sent in messages',
      'thanks: In Text B, who gets thanked?|the speakers|the one who set out chairs|the one who filled the urn',
      'lemons: What in Text B shows that sharing can go both ways?|the jam|the lemons|the sign',
    ] },
    { id: 'how-they-fit', ask: '', tip: 'Ask what one text does for the other.', lines: [
      'mend: What does Text B add to the idea in Text A?|A mend can look good too|A jacket is cheap to replace|A repair café is the best',
      'nest: How do the two texts fit together?|A gives the plan, B the result|A sees a problem, B denies it|A and B tell of the same day',
      'language: How do the two texts fit together?|A is one case of B’s point|A shows that B is mistaken|A and B teach the same words',
      'turnback: How do the two texts fit together?|A shows why B’s rule is wise|A shows why B’s rule is silly|A and B are about one trip',
      'lemons: How do the two texts fit together?|Two places, same habit|Two views of one garden|A problem, then its cure',
    ] },
    { id: 'title-for-both', ask: '', tip: 'Test each title on Text A, then on Text B.', lines: [
      'nest: Which title would suit both texts?|A Safe Place to Nest|Two Fluffy Chicks|How to Build with Wood',
      'thanks: Which title would suit both texts?|The Ones Nobody Thanked|The Famous Engineer|Speeches I Have Heard',
      'turnback: Which title would suit both texts?|Knowing When to Stop|The Day We Reached the Top|A Windy Day on the Wharf',
      'shade: Which title would suit both texts?|Life Is Better Under Leaves|How Leaves Let Out Water|Mr Faleolo Moves His Chair',
      'rest: Which title would suit both texts?|Slow Down to Do Better|Train Till You Drop|How Memory Works',
    ] },
    { id: 'how-they-differ', ask: '', tip: 'The idea is the same, so look at how each text tells it.', lines: [
      'shade: How do the two texts differ?|A explains, B tells a story|A tells a story, B explains|A likes trees, B doesn’t',
      'language: How do the two texts differ?|A is personal, B is general|A is general, B is personal|A is worried, B is joking',
      'thanks: How do the two texts differ?|A reports, B is a poem|A is a poem, B reports|A is about work, B isn’t',
      'turnback: How do the two texts differ?|A is an event, B is advice|A is advice, B is an event|A says stop, B says go on',
      'lemons: Who gets the spare food in each text?|A: a food bank, B: passers-by|A: passers-by, B: a food bank|A: Room 5, B: a jam shop',
    ] },
    { id: 'too-narrow', ask: '', tip: 'Find the summary that only one of the texts could match.', lines: [
      'mend: Which summary fits Text A but not Text B?|Loose wires can be fixed|Old things can last longer|Mending saves waste',
      'rest: Which summary fits Text A but not Text B?|Sleep helps your memory|Rest can make you better|More work isn’t always best',
      'shade: Which summary fits Text B but not Text A?|One lost tree was missed|Trees make streets pleasant|Trees keep a street cooler',
      'turnback: Which summary fits Text B but not Text A?|Set your limit before you go|Safety comes before the goal|It can be wise to turn back',
      'thanks: Which summary fits Text A but not Text B?|Builders were left out|Some helpers go unthanked|Praise goes to a few',
    ] },
    { id: 'a-third-text', ask: '', tip: 'Hold on to the shared idea and look for it again.', lines: [
      'mend: Which would be the best third text for this idea?|a tale of a glued-up teapot|an ad for a cheap new toaster|a history of winter coats',
      'rest: Which would be the best third text for this idea?|a chess player who naps|a history of swimming races|a map of the brain',
      'nest: Which would be the best third text for this idea?|a hedge planted for lizards|a film about singing penguins|a guide to walking your dog',
      'language: Which would be the best third text for this idea?|a choir that sings in Samoan|a guide to baking Tongan bread|a list of the longest words',
      'lemons: Which would be the best third text for this idea?|neighbours swapping eggs|a shop that sells jam|a guide to beating slugs',
    ] },
  ],
};
