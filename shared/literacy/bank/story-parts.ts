import type { BankSkill } from './bank';

/** NZC English 2026 p. 70: Parts of a story */
export const STORY_PARTS: BankSkill = {
  id: 'story-parts',
  help: { title: 'Stories are made of parts', steps: ['The character is who, and the setting is where and when.', 'A problem leads to a plan, then action, then the ending.'], also: { title: 'What the names mean', steps: ['The title is the name of the story. The setting is where and when.', 'A character is a person or animal in it. The problem is what goes wrong.', 'The plan is what they mean to do. The ending is how it all works out.'] } },
  types: [
    { id: 'name-part', ask: '', tip: 'Is something going wrong, has it been sorted out, or is this only naming the story?', lines: [
      '“The bridge was gone. How would they cross?” Which part of a story is this?|the problem|the ending|the title',
      '“At last, the lost pup was safe at home.” Which part of a story is this?|the ending|the problem|the title',
      '“The boat had a leak and water was pouring in.” Which part of a story is this?|the problem|the ending|the title',
      '“From that day on, the two girls were friends.” Which part of a story is this?|the ending|the problem|the title',
      '“The Secret of the Green Door” Which part of a story is this?|the title|the ending|the problem',
    ], whys: [
      'The bridge is gone and they can’t get across, so something is wrong.',
      '“At last” and “safe at home” show the trouble is over.',
      'A leak with water pouring in is something going wrong.',
      '“From that day on” looks back once everything has happened.',
      'It is a short name with capital letters, not a sentence about events.',
    ] },
    { id: 'setting', ask: 'Which one tells the setting?', tip: 'The setting is where and when.', lines: [
      'A story at sea|It was dawn on a grey ocean.|The captain had a loud laugh.|“Pull the rope!” she yelled.',
      'A story on a farm|One frosty day in the woolshed|Ben wanted to find his dog.|The ram knocked over a gate.',
      'A story in the bush|Deep in the bush, at dusk|Aroha was brave and clever.|The track had washed away.',
      'A story at school|In Room 4, one rainy Monday|Leo could not find his bag.|Mr Tipu began to juggle.',
      'A story in space|On the moon, far in the future|The robot felt very lonely.|They fixed the broken radio.',
    ], whys: [
      '“dawn” tells when and “ocean” tells where.',
      '“frosty day” tells when and “woolshed” tells where.',
      '“in the bush” tells where and “at dusk” tells when.',
      '“Room 4” tells where and “rainy Monday” tells when.',
      '“On the moon” tells where and “in the future” tells when.',
    ] },
    { id: 'character', ask: '', tip: 'A character is someone, or something like a person, who does things.', lines: [
      '“The old sailor lit a lamp on the wharf.” Who is the character?|the old sailor|the lamp|the wharf',
      '“On a cold night, Mei crept down the hall.” Who is the character?|Mei|the hall|the cold night',
      '“A shy taniwha lived under the bridge.” Who is the character?|the taniwha|the bridge|the river',
      '“Behind the barn, Wiremu dug for treasure.” Who is the character?|Wiremu|the barn|the treasure',
      '“The clever robot hummed as it swept the deck.” Who is the character?|the robot|the deck|the broom',
    ], whys: [
      'The sailor is the person doing something, lighting a lamp.',
      'Mei is the one who creeps down the hall.',
      'The taniwha is the creature who lives there. The others are places.',
      'Wiremu is the person doing the digging.',
      'The robot acts like a person, humming and sweeping.',
    ] },
    { id: 'plan-or-action', ask: 'Is this the plan or the action?', tip: 'A plan is what they mean to do. Action is them doing it.', lines: [
      '“We will tie ropes and climb across,” said Aroha.|the plan|the action|the setting',
      'Aroha swung across the gap on the rope.|the action|the plan|the setting',
      '“Let’s set a trap for the cheese thief,” said Ben.|the plan|the action|the setting',
      'Ben and Ana dug, hammered and tied knots all day.|the action|the plan|the setting',
      'Hana decided that tomorrow they would follow the tracks.|the plan|the action|the setting',
    ], whys: [
      '“We will” shows it has not been done yet.',
      'Aroha swung across, so the thing is really happening.',
      '“Let’s” shows Ben is suggesting what to do, not doing it yet.',
      'They dug, hammered and tied, so the work is being done.',
      '“decided that tomorrow they would” shows it is still to come.',
    ] },
    { id: 'solves', ask: '', tip: 'The ending should fix the very thing that went wrong.', lines: [
      '“The kite is stuck in a tree.” Which one solves the problem?|Dad got it down with a rake.|The tree was tall and green.|The wind blew harder still.',
      '“Mia has lost the house key.” Which one solves the problem?|She found it in her gumboot.|The key was small and silver.|She knocked, but no one came.',
      '“The bridge has washed away.” Which one solves the problem?|They built a raft and crossed.|The river rose even higher.|They sat and stared at it.',
      '“The cake fell flat before the party.” Which one solves the problem?|Nana helped them bake another.|The guests were due at two.|The oven was still warm.',
      '“The torch has gone out in the cave.” Which one solves the problem?|Tama put in fresh batteries.|The cave got even darker.|Water dripped from the roof.',
    ], whys: [
      'Getting the kite down fixes it being stuck.',
      'Finding the key fixes it being lost.',
      'A raft gets them across without the bridge.',
      'Baking another cake replaces the flat one.',
      'Fresh batteries get the torch working again.',
    ] },
    { id: 'opening', ask: 'Which one would most likely begin a story?', tip: 'An opening brings in who or where, before anything is solved.', lines: [
      'A story about a lost dog|Pip was a pup on a farm.|So Pip was home at last.|After that, Pip never strayed.',
      'A story about a storm|The bay was calm that day.|And so the roof was mended.|At last everyone was safe.',
      'A story about a race|Ana loved running fast.|Ana held her medal proudly.|That is how Ana won.',
      'A story about a dragon|A dragon lived in a hill.|The dragon never sneezed now.|So peace came back to town.',
      'A story about a garden|Koro had a bare patch of dirt.|They ate the last ripe tomato.|From then on, it bloomed.',
    ], whys: [
      'It tells us who Pip is and where, before any trouble.',
      'It sets the scene before the storm arrives.',
      'It brings in Ana and what Ana loves, before the race.',
      'It introduces the dragon and where it lived.',
      'It shows Koro and the bare garden before anything grows.',
    ] },
    { id: 'part-word', ask: 'What is this part of a story called?', tip: 'Think: who, where and when, what goes wrong, or how it finishes.', lines: [
      'where and when the story happens|the setting|the character|the problem',
      'a person or animal in the story|the character|the setting|the ending',
      'the thing that goes wrong|the problem|the plan|the setting',
      'what they decide to try|the plan|the title|the ending',
      'how it all works out|the ending|the problem|the character',
    ], whys: [
      'A story is set in a place and a time, like a farm at night.',
      'Someone who is in the story and does things has this name.',
      'Trouble that the story must deal with is called this.',
      'Deciding what to try comes before doing it.',
      'The last part shows how things turn out.',
    ] },
    { id: 'comes-next', ask: 'Which would most likely come next?', tip: 'Read what has happened so far. Is the trouble new, is there a plan, or is it over?', lines: [
      'The goat has eaten the map.|“We’ll ask a farmer the way.”|Once there was a goat.|The goat was born in spring.',
      '“We need a ladder,” said Leo.|They got one from the shed.|Leo was a boy of nine.|One day, the trouble began.',
      'Sione has a plan to catch the hen.|Sione set out a trail of corn.|Sione lived near the sea.|The hen had always been brown.',
      'The lamb is safe back in its pen.|Everyone went in for cocoa.|Suddenly the lamb was missing.|“How can we find it?”',
      'The ferry would not start.|The crew checked the engine.|So ended a very nice day.|And they all got home.',
    ], whys: [
      'With the map eaten they are lost, so asking the way deals with it.',
      'Leo needs a ladder, so getting one is the next step.',
      'After making a plan, Sione carries it out.',
      'The lamb is safe, so the worry is over and they can rest.',
      'The ferry will not start, so someone looks for what is wrong.',
    ] },
  ],
};
