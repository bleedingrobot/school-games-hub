import type { BankSkill } from '../bank';

/** RS.Y2.CMP.SEN.P1: Because, when, although and if */
export const BECAUSE_WHEN_IF: BankSkill = {
  id: 'because-when-if',
  help: { title: 'Hold both parts in your head', steps: ['One part is the main idea.', 'The other part starts with a word like because, when, if or although.', 'Ask yourself how the two parts fit together.'] },
  types: [
    { id: 'because', ask: '', tip: 'Because tells you why.', lines: [
      '“We stayed in because it was wet.” Why did we stay in?|It was wet.|We were tired.|It was dark.',
      '“Because she was ill, Mum slept all day.” Why did Mum sleep?|She was ill.|It was night.|She was bored.',
      '“The plant died because no one watered it.” What did the plant need?|water|sun|a pot',
      '“I ran because the bus was coming.” Why did I run?|The bus was coming.|I was cold.|I was in a race.',
      '“Because the path was icy, we walked slowly.” Why did we go slowly?|The path was icy.|We were lost.|It was steep.',
    ], whys: [
      'The words after “because” say it was wet.',
      'The words after “Because” say she was ill.',
      'No one watered it, so it needed water.',
      'The words after “because” say the bus was coming.',
      'The words after “Because” say the path was icy.',
    ] },
    { id: 'when', ask: '', tip: 'Ask which thing has to happen before the other.', lines: [
      '“When the bell rings, we line up.” What do we do first?|hear the bell|line up',
      '“The dog barks when the post comes.” When does it bark?|when the post comes|at night|when it is fed',
      '“When the tide went out, we found crabs.” When did we find crabs?|when the tide was out|when the tide was in|at night',
      '“I smile when I see my nana.” What makes me smile?|seeing Nana|the bell|my lunch',
      '“When the light turns green, you can go.” What must happen first?|The light turns green.|You go.',
    ], whys: [
      'The bell has to ring before we line up.',
      '“When the post comes” tells the time.',
      'The crabs were found once the tide was out.',
      'Seeing Nana is what makes the smile happen.',
      'The light must change before you can go.',
    ] },
    { id: 'if', ask: '', tip: 'Find the “if” part. Ask what it makes happen.', lines: [
      '“If you tidy up, we can go to the park.” What must you do first?|tidy up|go to the park',
      '“If it is windy, we will fly the kite.” What do we need?|wind|rain|snow',
      '“You will be cold if you forget your coat.” What stops you being cold?|a coat|a kite|a drink',
      '“If the gate is open, the sheep will get out.” What should you do?|shut the gate|open the gate|call the sheep',
      '“We can swim if the water is warm.” The water is icy. Can we swim?|no|yes',
    ], whys: [
      'The park trip happens only if you tidy first.',
      'The kite flies only if there is wind.',
      'You get cold if you forget it. So bring it.',
      'An open gate lets sheep out, so shut it.',
      'We swim only if it is warm. Icy water is not warm.',
    ] },
    { id: 'although', ask: '', tip: 'Both parts are true. One happens even though you might not expect it.', lines: [
      '“Although it was cold, Jack had no coat.” Did Jack have a coat?|no|yes',
      '“Although Pip is small, she is very strong.” What is a surprise about Pip?|She is strong.|She is small.',
      '“Although he was scared, Tai jumped in.” What did Tai do?|jumped in|ran away|sat down',
      '“She kept going although her legs hurt.” Did she stop?|no|yes',
      '“Although we were late, we did not miss the show.” What did we see?|the show|nothing at all',
    ], whys: [
      'It was cold, but still he had no coat.',
      'You might not expect someone small to be very strong.',
      'He was scared, but he still jumped.',
      'Her legs hurt, but she “kept going”.',
      '“We did not miss the show” means we saw it.',
    ] },
    { id: 'after-before', ask: '', tip: 'The “after” part happens first. The “before” part happens later.', lines: [
      '“After we ate, we washed the dishes.” What came first?|eating|washing the dishes',
      '“Before you cross, look both ways.” What do you do first?|look both ways|cross',
      '“Before the rain came, Dad got the washing in.” Did the washing get wet?|no|yes',
      '“After the storm passed, the birds came out.” What came first?|the storm|the birds',
      '“I feed the hens before I go to school.” What do I do last?|go to school|feed the hens',
    ], whys: [
      '“After we ate” means eating was done first.',
      'You look first, so that it is safe to cross.',
      'Dad got it in before the rain fell.',
      '“After the storm” means the storm came first.',
      'I feed the hens before school, so school is last.',
    ] },
    { id: 'until-while', ask: '', tip: '“Until” means up to then. “While” means at the same time.', lines: [
      '“Wait here until I come back.” When can you go?|when I am back|now',
      '“While Mum cooked, we set the table.” What was Mum doing?|cooking|setting the table|eating',
      '“Stir it until it is smooth.” When do you stop?|when it is smooth|after one stir|never',
      '“The cat slept while the mouse ran past.” What did the cat do?|slept|ran|ate',
      '“We read until it got dark.” Why did we stop?|It got dark.|We were hungry.|The book ended.',
    ], whys: [
      'You keep waiting, and only stop when I am back.',
      '“While Mum cooked” tells what Mum was doing.',
      'You keep stirring, and stop once it is smooth.',
      'The cat went on sleeping as the mouse ran.',
      'We kept reading, and stopped when it got dark.',
    ] },
    { id: 'main-part', ask: 'Which part is the main idea?', tip: 'The main part can be a sentence by itself.', lines: [
      'When it snowed, the school was closed.|the school was closed|when it snowed',
      'I wore boots because it was muddy.|I wore boots|because it was muddy',
      'If you are hungry, have a banana.|have a banana|if you are hungry',
      'Although he is old, Koro surfs.|Koro surfs|although he is old',
      'The dog hides when there is thunder.|the dog hides|when there is thunder',
    ], whys: [
      '“The school was closed” makes sense by itself.',
      '“I wore boots” makes sense by itself.',
      '“Have a banana” makes sense by itself.',
      '“Koro surfs” makes sense by itself.',
      '“The dog hides” makes sense by itself.',
    ] },
    { id: 'pick-joiner', ask: 'Which word fits best?', tip: 'Say it with each word. Which one makes sense?', lines: [
      'I put on sunscreen __ it was sunny.|because|although',
      '__ you drop the glass, it will break.|If|Although',
      'We were hot __ we had no hats.|because|although',
      '__ it was raining, we still had fun.|Although|Because',
      'I will help you __ you get stuck.|if|although',
    ], whys: [
      'The sun is the reason for the sunscreen.',
      'Breaking happens only when the drop happens.',
      'Having no hats is a reason we got hot.',
      'Rain could spoil fun, but it did not.',
      'Help is only needed if you get stuck.',
    ] },
  ],
};
