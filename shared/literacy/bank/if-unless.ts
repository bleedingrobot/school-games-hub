import type { BankSkill } from './bank';

/** NZC English 2026 p. 44: if, unless and as long as */
export const IF_UNLESS: BankSkill = {
  id: 'if-unless',
  help: { title: 'One thing depends on another', steps: ['If and as long as tell what must happen first.', 'Unless means if not.', 'Check if the thing that is needed has happened.'] },
  types: [
    { id: 'can-we', ask: '', tip: 'Find what must be true. Is it true now?', lines: [
      '“We can’t swim unless it is sunny.” It is raining. Can we swim?|no|yes',
      '“You can go if you have a hat.” Mia has a hat. Can Mia go?|yes|no',
      '“Don’t cross unless the light is green.” The light is red. Can we cross?|no|yes',
      '“We can bake as long as we have eggs.” We have eggs. Can we bake?|yes|no',
      '“I can’t see unless I wear my glasses.” I have them on. Can I see?|yes|no',
    ], whys: [
      'We need sun to swim. It is raining.',
      'You need a hat to go. Mia has one.',
      'We need a green light. It is red.',
      'We need eggs to bake. We have them.',
      'You need glasses to see. They are on.',
    ] },
    { id: 'must-do', ask: '', tip: 'Look at the words after if, unless or as long as.', lines: [
      '“You can play as long as you tidy up.” What must you do?|tidy up|go home|play first',
      '“You can have a turn if you wait.” What must you do?|wait|push|have two turns',
      '“You can’t go out unless you put on shoes.” What must you do?|put on shoes|go out|take off socks',
      '“Ben can stay up as long as he is quiet.” What must Ben do?|be quiet|go to bed|make noise',
      '“The pup gets a treat if it sits.” What must the pup do?|sit|jump|bark',
    ], whys: [
      'Tidy up comes after “as long as”.',
      'Wait comes after “if”, so waiting comes first.',
      '“Unless” means you go out only with shoes on.',
      '“Be quiet” is what comes after “as long as”.',
      'The treat comes only if the pup sits.',
    ] },
    { id: 'which-word', ask: 'Which word fits?', tip: 'Say the sentence with each word. Which one makes sense?', lines: [
      'You will get wet __ you take a coat.|unless|if|because',
      'The ice will melt __ you leave it in the sun.|if|unless|but',
      'I can’t open the gate __ I have the key.|unless|if|so',
      'The plant will die __ it gets no water.|if|unless|or',
      'You may hold the chick as long __ you are gentle.|as|if|so',
    ], whys: [
      'A coat keeps you dry. Unless means “if not”.',
      'Sun melts ice. “If” tells what makes it melt.',
      'You need the key. Unless means “if not”.',
      'No water makes a plant die. “If” fits.',
      '“As long as” means you must stay gentle.',
    ] },
    { id: 'what-happens', ask: '', tip: 'Read the rule. Check what happens. What comes next?', lines: [
      '“If the bell rings, we go in.” The bell rings. What do we do?|go in|stay out|ring it',
      '“If it snows, we will make a snowman.” It snows. What do we do?|make a snowman|go for a swim|water the grass',
      '“Unless it rains, we will walk.” It does not rain. What do we do?|walk|take the bus|stay home',
      '“As long as it is dry, Dad will mow.” It is dry. What will Dad do?|mow|cook|rest',
      '“If the cat is hungry, it meows.” The cat is hungry. What will it do?|meow|purr|sleep',
    ], whys: [
      'The bell rang, so the rule says go in.',
      'It snows, so we make a snowman.',
      'No rain has come, so we will walk.',
      'It is dry, so Dad will mow.',
      'The cat is hungry, so it meows.',
    ] },
    { id: 'depends-on', ask: 'What does it depend on?', tip: 'Ask: what is needed before the thing can happen?', lines: [
      '“We will have a picnic if it is dry.”|dry weather|a big basket|being hungry',
      '“You can use the pool unless you have a cold.”|not having a cold|having a towel|being tall',
      '“The kite will fly as long as it is windy.”|the wind|the sun|the string colour',
      '“We can’t start unless Leo is here.”|Leo arriving|Leo leaving|the time of day',
      '“Sione may join if Mum says yes.”|what Mum says|what Sione wears|who else joins',
    ], whys: [
      '“If it is dry” tells what we need.',
      'A cold is the one thing that stops you.',
      '“As long as it is windy” means wind.',
      'We can start only when Leo gets here.',
      '“If Mum says yes” means Mum decides.',
    ] },
    { id: 'same-meaning', ask: 'Which means the same?', quiet: true, tip: 'Find what must happen first. Which one keeps that rule?', lines: [
      '“You can’t ride unless you wear a helmet.”|Ride only with a helmet on.|Ride first, then get a helmet.|Never ride with a helmet.',
      '“We will play outside as long as it is fine.”|If it stays fine, we play out.|We play out when it is wet.|We will play for a long time.',
      '“Unless you hurry, you will be late.”|You’ll be late if you dawdle.|If you rush, you’ll be late.|You are late, so hurry home.',
      '“You may have pudding if you eat your beans.”|No beans means no pudding.|Pudding comes before beans.|Beans come if you eat pudding.',
      '“The door stays shut unless you push it.”|It opens only if you push.|It shuts when you push it.|It is open until you push.',
    ], whys: [
      'Both say you need a helmet to ride.',
      'Both say fine weather means we play outside.',
      'Both say being slow will make you late.',
      'Both say you must eat beans for pudding.',
      'Both say a push is needed to open it.',
    ] },
    { id: 'finish-it', ask: 'Which ending makes sense?', tip: 'With “if” or “as long as”, the ending lets it happen. With “unless”, the ending stops it.', lines: [
      'We will stay inside if __|it pours.|it is sunny.|the grass is dry.',
      'You can’t read in bed unless __|the lamp is on.|you shut your eyes.|the room is black.',
      'The snowman will last as long as __|it stays cold.|the sun is hot.|we pour hot tea on it.',
      'Nana will water the garden unless __|it rains.|it is dry.|the plants droop.',
      'The boat will float as long as __|it has no holes.|it is full of rocks.|water pours in.',
    ], whys: [
      'Heavy rain is a good reason to stay inside.',
      'You need light to read. Unless means “if not”.',
      'Snow stays only while it is cold.',
      'Rain waters the garden, so Nana need not.',
      'A boat with no holes keeps water out.',
    ] },
    { id: 'who-gets-it', ask: '', tip: 'Read the rule. Then check what each child did.', lines: [
      '“You get a star if you help.” Ana helps. Ben naps. Who gets a star?|Ana|Ben',
      '“Play as long as you are kind.” Leo shares. Tama grabs. Who can play?|Leo|Tama',
      '“No one swims unless they can float.” Only Mei can float. Who may swim?|Mei|everyone|no one',
      '“You can’t go unless you are seven.” Mia is six. Hana is seven. Who can go?|Hana|Mia',
      '“Come if you have boots.” Priya has boots. Aroha has none. Who can come?|Priya|Aroha',
    ], whys: [
      'Ana helped. Ben had a nap.',
      'Leo was kind and shared. Tama grabbed.',
      'Only Mei can float, so only Mei swims.',
      'Hana is seven. Mia is only six.',
      'Priya has boots. Aroha has none.',
    ] },
  ],
};
