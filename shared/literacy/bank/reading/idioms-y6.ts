import type { BankSkill } from '../bank';

/** RS.Y6.CMP.VOC.P3: Idioms from many cultures */
export const IDIOMS_Y6: BankSkill = {
  id: 'idioms-y6',
  help: { title: 'The words don’t mean just what they say', steps: ['Think about when someone would say it.', 'What do they really mean?', 'Sayings come from different places. If one is new to you, use the clue.'] },
  types: [
    { id: 'kiwi', ask: '', tip: 'This is something people say in New Zealand.', lines: [
      '“Come at six, and bring a plate.” What should you bring?|food to share|an empty plate|a set of cups',
      '“She’ll be right.” What does this mean?|It will be fine.|She is correct.|Turn right.',
      '“It’s out in the wop-wops.” Where is it?|a long way from town|in the kitchen|under the sea',
      '“He’s a hard case.” What is he like?|funny|made of metal|very sick',
      '“The car packed a sad.” What happened to the car?|It stopped working.|It cried.|It was full of bags.',
    ] },
    { id: 'animals', ask: '', tip: 'It is not really about an animal. What is it about?', lines: [
      '“It’s raining cats and dogs.” What is happening?|heavy rain|pets are falling|a pet show',
      '“Don’t let the cat out of the bag.” What should you do?|keep a secret|feed the cat|close the door',
      '“Hold your horses!” What should you do?|wait|ride faster|feed a horse',
      '“I smell a rat.” What does the speaker think?|Something is not right.|Dinner is ready.|A pet has died.',
      '“He was the black sheep of the family.” What was he?|different from the others|a farmer|covered in wool',
    ] },
    { id: 'food', ask: '', tip: 'It is not really about food.', lines: [
      '“The test was a piece of cake.” What was the test like?|easy|sweet|crumbly',
      '“She spilled the beans.” What did she do?|told a secret|made a mess|cooked lunch',
      '“He is a couch potato.” What does he do a lot?|sits about|grows vegetables|cooks chips',
      '“That car cost an arm and a leg.” What was the car like?|very expensive|very small|very fast',
      '“Take it with a pinch of salt.” What should you do?|not believe it fully|add salt|eat it quickly',
    ] },
    { id: 'body', ask: '', tip: 'It is not really about a body.', lines: [
      '“Can you give me a hand?” What is being asked?|for help|for a glove|for a clap',
      '“I’ve got cold feet about the show.” How do I feel?|nervous|chilly|excited',
      '“Keep your chin up.” What does this mean?|stay hopeful|look at the roof|stop talking',
      '“He was all ears.” What was he doing?|listening closely|growing|shouting',
      '“She has a sweet tooth.” What does she like?|sugary food|the dentist|clean teeth',
    ] },
    { id: 'weather-time', ask: '', tip: 'Think about the feeling behind it.', lines: [
      '“I’m feeling under the weather.” How do I feel?|a bit sick|cold and wet|very happy',
      '“That happens once in a blue moon.” How often?|hardly ever|every night|once a month',
      '“We finished in the nick of time.” When did we finish?|just before it was too late|far too early|the next day',
      '“It was a storm in a teacup.” What was it?|a fuss over something small|a wild night|a hot drink',
      '“Better late than never.” What does this mean?|Doing it late is still good.|Never be late.|Lateness is funny.',
    ] },
    { id: 'world', ask: '', tip: 'Picture the saying. What lesson does it teach?', lines: [
      '“Fall seven times, stand up eight” is from Japan. What does it teach?|keep trying|count your falls|sit down',
      '“Little by little, the bird builds its nest” is from France. What does it teach?|small steps add up|birds are slow|nests are messy',
      '“Many hands make light work.” What does it mean?|Sharing a job makes it easy.|Hands can glow.|Work at night.',
      '“Don’t count your chickens before they hatch.” What does it warn?|Don’t be sure too soon.|Don’t keep hens.|Don’t learn to count.',
      '“The early bird catches the worm.” What does it mean?|Starting early helps.|Worms wake early.|Birds are hungry.',
    ] },
    { id: 'maori', ask: '', tip: 'A whakataukī is a Māori saying. Picture it, then think about what it teaches.', lines: [
      '“Ehara taku toa i te toa takitahi” says success is not one person’s alone. What does it value?|working together|winning alone|being first',
      '“He waka eke noa” means a canoe we are all in. What does it say?|We are in this together.|Boats are fast.|Stay out of the water.',
      '“Ka pū te ruha, ka hao te rangatahi”: an old net is put aside, a new one fishes. What is it about?|new people taking over|mending nets|cooking fish',
      '“Nāu te rourou, nāku te rourou”: with your basket and mine. What does it teach?|sharing helps everyone|weave more baskets|keep your food',
      '“Ahakoa he iti, he pounamu”: it is small, but it is greenstone. What does it say about small gifts?|They can be precious.|They are easy to lose.|They are not worth giving.',
    ] },
    { id: 'in-context', ask: '', tip: 'Read the clue in the second sentence.', lines: [
      '“Tia hit the nail on the head. That was the exact answer.” What did Tia do?|got it exactly right|built a shelf|hurt herself',
      '“We’re in the same boat. I forgot my lunch too.” What does this mean?|We have the same problem.|We are sailing.|We are hungry fish.',
      '“Break the ice. Tell a joke!” What does break the ice mean?|help people feel relaxed|smash something|make a cold drink',
      '“He’s pulling your leg. It isn’t true!” What is he doing?|joking with you|tripping you|helping you walk',
      '“It’s back to square one. We must start over.” What does this mean?|begin again|draw a square|go home',
    ] },
  ],
};
