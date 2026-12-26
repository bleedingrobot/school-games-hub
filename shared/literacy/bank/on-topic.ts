import type { BankSkill } from './bank';

/** NZC English 2026 p. 63: Stay on topic, and say it back */
export const ON_TOPIC: BankSkill = {
  id: 'on-topic',
  help: { title: 'Stick to the point', steps: ['Name what the talk is about.', 'Check that each comment helps with that.', 'To say it back, keep the same meaning in new words.'] },
  types: [
    { id: 'off-topic', ask: '', quiet: true, tip: 'Ask of each one: does this help the talk about that subject?', lines: [
      'The talk is about bikes. Which comment is off topic?|“My soup is hot.”|“My bike is red.”|“Helmets help.”',
      'The talk is about the school garden. Which is off topic?|“My cousin can juggle.”|“Beans need a frame.”|“We should water at dusk.”',
      'The talk is about camp. Which is off topic?|“I got a new keyboard.”|“Who will bring a tent?”|“Pack warm socks.”',
      'The talk is about saving water. Which is off topic?|“I like eating kiwifruit.”|“Fix the dripping tap.”|“Use a bucket, not a hose.”',
      'The talk is about a class play. Which is off topic?|“My tooth is loose.”|“I could paint the set.”|“Who will play the king?”',
    ], whys: [
      'Soup has nothing to do with bikes.',
      'Juggling does not help the talk about the garden.',
      'A keyboard is not about going to camp.',
      'Liking kiwifruit does not help anyone save water.',
      'A loose tooth has nothing to do with the play.',
    ] },
    { id: 'say-back', ask: '', quiet: true, tip: 'The new words must mean the same, with nothing added or lost.', lines: [
      '“I can’t come on Friday,” says Kai. Which one says it another way?|Kai won’t be here on Friday.|Kai will be late on Friday.|Kai loves Fridays.',
      '“This puzzle is too hard,” says Mia. Which says it another way?|Mia is finding it tough.|Mia has finished it.|Mia dislikes all puzzles.',
      '“We should start early,” says Ben. Which says it another way?|Ben wants an early start.|Ben has already begun.|Ben will arrive early.',
      '“I’ve never tried kayaking,” says Ana. Which says it another way?|Kayaking is new to Ana.|Ana won’t ever try kayaking.|Ana is poor at kayaking.',
      '“Only two seats are left,” says Leo. Which says it another way?|Just two seats are free.|At least two seats are left.|Two seats are taken.',
    ], whys: [
      '“Can’t come” and “won’t be here” mean the same.',
      '“Too hard” means finding it tough, with nothing extra added.',
      'Saying they should start early means Ben wants that.',
      '“Never tried” means it is new, and says nothing about liking it.',
      '“Only two left” means just two are still free.',
    ] },
    { id: 'stays-on', ask: 'Which comment stays on topic?', quiet: true, tip: 'Look for the one that moves the talk forward on the same subject.', lines: [
      'The group is planning a food stall.|“We could sell fruit kebabs.”|“My stall door squeaks.”|“I had a big breakfast.”',
      'The class is talking about native birds.|“Kiwi come out at night.”|“My uncle has a new truck.”|“Birthdays are the best.”',
      'The team is choosing a game for wet days.|“Chess works well indoors.”|“My umbrella is green.”|“It rained in my dream.”',
      'The talk is about how to be kind to new pupils.|“We could show them around.”|“New shoes pinch my toes.”|“Our cat had kittens.”',
      'The group is discussing how to cut lunch waste.|“Reusable boxes would help.”|“Lunch starts after maths.”|“My sandwich was tasty.”',
    ], whys: [
      'Fruit kebabs are an idea for the food stall.',
      'Kiwi are native birds, so this adds to the talk.',
      'It suggests a game that suits a wet day.',
      'Showing new pupils around is a way to be kind.',
      'Reusable boxes would mean less waste at lunch.',
    ] },
    { id: 'who-drifted', ask: 'Who has gone off topic?', tip: 'Find the speaker whose idea does not connect to the subject.', lines: [
      'Topic: pets. Hana: “Fish need clean tanks.” Tama: “I broke my ruler.”|Tama|Hana',
      'Topic: the fair. Sione: “I lost a sock.” Mei: “We need more tables.”|Sione|Mei',
      'Topic: space. Ana: “Mars looks red.” Ben: “Moons orbit planets.” Leo: “I like jam.”|Leo|Ana|Ben',
      'Topic: road safety. Mia: “Look both ways.” Priya: “My dad bakes.” Kai: “Use the crossing.”|Priya|Mia|Kai',
      'Topic: recycling. Aroha: “My team won.” Wiremu: “Rinse jars first.”|Aroha|Wiremu',
    ], whys: [
      'A broken ruler has nothing to do with pets.',
      'A lost sock does not help plan the fair.',
      'Liking jam is not about space.',
      'Priya’s dad baking has nothing to do with road safety.',
      'A team winning is not about recycling.',
    ] },
    { id: 'name-topic', ask: 'What is the talk about?', tip: 'Find what all the comments share.', lines: [
      '“Tents keep us dry.” “Bring a torch.” “Pack warm socks.”|going camping|fixing a roof|doing washing',
      '“Seeds need water.” “Snails eat lettuce.” “Let’s add compost.”|growing a garden|cooking a salad|keeping pet snails',
      '“Paint the backdrop.” “Learn your lines.” “Who makes the crowns?”|putting on a play|decorating a house|visiting a castle',
      '“Wear bright colours.” “Signal before turning.” “Check your brakes.”|cycling safely|learning to paint|fixing a lift',
      '“Charge it first.” “Hold it steady.” “Watch out for the light.”|taking photos|flying a kite|lighting a fire',
    ], whys: [
      'Tents, a torch and warm socks are all things for camping.',
      'Seeds, snails and compost all matter in a garden.',
      'A backdrop, lines and crowns are all part of a play.',
      'Bright colours, signals and brakes keep bike riders safe.',
      'Charging, holding steady and watching the light all help with photos.',
    ] },
    { id: 'steer-back', ask: 'What could you say to get back on track?', quiet: true, tip: 'A good nudge is friendly and names the subject again.', lines: [
      'The talk has drifted from camp to lunch.|“So, what will camp need?”|“Stop it, you’re so annoying.”|“I had noodles too.”',
      'The group began on the mural but now talks about films.|“Now, what about the mural?”|“That film was very long.”|“Fine, I give up on you all.”',
      'A talk on water safety has turned to shoes.|“Back to water safety now?”|“My shoes are new as well.”|“Nobody ever listens. Boo.”',
      'Your team should be planning a quiz, not chatting about pets.|“Shall we write question one?”|“My pet is better than yours.”|“Be quiet, all of you.”',
      'The class moved from bees to birthdays.|“Where were we with the bees?”|“My birthday is in May.”|“Birthdays are so boring.”',
    ], whys: [
      'It asks about camp again in a friendly way.',
      'It brings up the mural without blaming anyone.',
      'It names water safety and invites people back to it.',
      'It points the team to the quiz with a helpful first step.',
      'It names bees again and asks everyone to carry on.',
    ] },
    { id: 'check-meaning', ask: 'Which checks you heard it right?', quiet: true, tip: 'Say their point back, then let them agree or fix it.', lines: [
      '“We should walk, as the bus costs too much.”|“So walking would save money?”|“So you just love walking?”|“So the bus is too slow?”',
      '“I’d rather write the script than act.”|“You’d sooner write than act?”|“You think acting is silly?”|“You want to skip the play?”',
      '“The plants died because we forgot them over the break.”|“So nobody watered them?”|“So the seeds were bad?”|“So you pulled them out?”',
      '“I like the plan, but we need more time.”|“Good idea, just too rushed?”|“So you hate the plan?”|“So we should start now?”',
      '“Koro taught me to fish off the wharf.”|“So Koro showed you how?”|“So you showed Koro how?”|“So Koro built the wharf?”',
    ], whys: [
      'It repeats the point about cost and asks if that is right.',
      'It says the same thing in new words and lets them answer.',
      'They said the plants were forgotten, so it checks that nobody watered them.',
      'It keeps both parts: liking the plan and needing more time.',
      'It keeps Koro as the teacher and the speaker as the learner.',
    ] },
    { id: 'sneaky-off', ask: 'Which one has wandered off the point?', quiet: true, tip: 'One comment uses a word from the topic but talks about something else.', lines: [
      'Topic: how to save water at school.|“I swam in cold water.”|“Turn taps off tightly.”|“Collect rain for gardens.”',
      'Topic: making the library more welcoming.|“My library book has sharks.”|“Add some soft cushions.”|“Put up a welcome sign.”',
      'Topic: what to plant in the school garden.|“I planted my feet firmly.”|“Herbs would grow well.”|“Try some strawberries.”',
      'Topic: rules for a fair ball game.|“The fair had a huge wheel.”|“Everyone gets a turn.”|“Swap sides at half time.”',
      'Topic: ways to stay safe online.|“My fishing line is tangled.”|“Keep your password secret.”|“Tell an adult if unsure.”',
    ], whys: [
      'It uses “water”, but it is about a swim, not about saving water.',
      'It says “library”, but it is about sharks in a book.',
      'It says “planted”, but it is about feet, not the garden.',
      'It says “fair”, but means a fair with rides.',
      'It says “line”, but it is about fishing, not being online.',
    ] },
  ],
};
