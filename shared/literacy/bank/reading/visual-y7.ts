import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P5: Visual features */
export const VISUAL_Y7: BankSkill = {
  id: 'visual-y7',
  help: { title: 'Read a picture', steps: ['Where does your eye go first?', 'Look at the colour, light, size, space and angle.', 'What does that choice make you think or feel?'] },
  types: [
    { id: 'space', ask: '', tip: 'Look at how much of the picture is empty, and who is in it.', lines: [
      '[a penguin on the snow] What does all the empty space suggest?|The penguin is alone.|The penguin is huge.|The ice is busy.',
      '[people at a table] What does the gap at the table suggest?|One person is left out.|The food is too hot.|Everyone is close friends.',
      '[a boat in a storm] What does the wide sea around the boat suggest?|Help is far away.|The land is near.|The trip is almost over.',
      '[a dark corridor] What does the long empty corridor create?|a feeling of being alone|a feeling of being crowded|a busy, noisy mood',
      '[a penguin on the snow] How would many penguins change it?|It would feel less lonely.|It would feel even emptier.|Nothing would change.',
    ], whys: [
      'One small penguin with nothing around it looks all by itself.',
      'A space between one person and the rest sets that person apart.',
      'Water all around, with nothing else near, shows there is nobody to help.',
      'A long corridor with nobody in it feels lonely.',
      'With others close by, the penguin would no longer be by itself.',
    ] },
    { id: 'size', ask: '', tip: 'Compare the sizes. How would it feel to be near something huge, or to be very small?', lines: [
      '[a boat in a storm] Why is the boat drawn so small?|to show it is in danger|to show it is a toy|to show the sea is calm',
      '[a mouse and a shadow] Why is the cat’s shape so big?|to show the threat|to show the mouse is brave|to show the cat is kind',
      '[a child and a tree] What does the size of the tree suggest?|Nature is powerful.|The child is very strong.|The tree is still young.',
      '[one wide eye] Why does the eye fill the picture?|You can’t avoid the feeling.|It shows the whole room.|It makes the person far away.',
      '[a wave of rubbish] Why is the wave so big?|The problem looks huge.|The problem looks small.|The sea looks shallow.',
    ], whys: [
      'A tiny boat among huge waves looks as if it could easily be sunk.',
      'A giant shape looming over a small mouse looks dangerous.',
      'A tree towering over a child shows how big and strong nature is.',
      'An eye that fills the picture leaves you nothing else to look at.',
      'A huge wave carrying so much rubbish makes the problem look huge.',
    ] },
    { id: 'colour', ask: '', tip: 'Which colour stands out, and what does it make you think of?', lines: [
      '[umbrellas in the rain] Why is only one umbrella red?|to make one person stand out|to show it has stopped raining|to show they all agree',
      '[a tree in two halves] What do the bare and gold halves show?|two different seasons|two different countries|day and night in one day',
      '[umbrellas in the rain] What does all the grey suggest?|everyone looks the same|everyone is having fun|everyone is angry',
      '[a wave of rubbish] Why use such a lovely sunset?|The rubbish is more shocking.|The rubbish looks natural.|It hides the rubbish.',
      '[a boat in a storm] What mood do the dark colours create?|danger|comfort|celebration',
    ], whys: [
      'Red stands out from all the grey, so your eye goes to that person.',
      'Leaves turn gold in autumn and trees are bare in winter.',
      'When everyone is in grey, nobody seems different from anybody else.',
      'We expect beauty at sunset, so rubbish there feels even worse.',
      'Dark colours like a stormy sky make us feel something bad may happen.',
    ] },
    { id: 'light', ask: '', tip: 'Look at what is light and what is dark. How might being there feel?', lines: [
      '[a dark corridor] What does the glowing door suggest?|hope|boredom|anger',
      '[a lighthouse at night] What could the beam of light stand for?|safety|greed|sadness',
      '[a girl at a window] What does the dark room suggest?|She feels shut away.|She is having fun.|She has just woken up.',
      '[a dark corridor] Where does the light pull your eye?|to the door|to the floor by you|to the ceiling',
      '[a lighthouse at night] Why is the sky almost black?|to make the beam stand out|to show it is morning|to make the sea look warm',
    ], whys: [
      'A bright door in the dark looks like a way out to something better.',
      'A lighthouse beam warns boats and guides them away from danger.',
      'She sits in the dark room and looks out at the bright day.',
      'In a dark place, your eye goes to the brightest part, the door.',
      'A pale beam shows up most clearly against a very dark sky.',
    ] },
    { id: 'angle', ask: '', tip: 'Where would you be standing to see this?', lines: [
      '[one wide eye] How close does the artist put us?|close enough to touch|across a big room|on a far-off hill',
      '[a child and a tree] How does the huge tree make the child look?|small|bored|in charge',
      '[umbrellas in the rain] Where are we looking from?|above the crowd|under the umbrellas|down at street level',
      '[a girl at a window] Why do we see the girl from behind?|We look out with her.|We can see her smile.|She is walking to us.',
      '[one wide eye] What does such a close-up do?|It makes the feeling seem near|It shows where the person is|It makes the scene calm',
    ], whys: [
      'We can see only one eye, very large, as if it were right in front of us.',
      'Beside a huge tree, the child seems tiny.',
      'We see the tops of the umbrellas, so we are looking down from high up.',
      'We face the same way she does, so we see what she sees.',
      'A close-up fills your view, so the feeling is right in front of you.',
    ] },
    { id: 'contrast', ask: '', tip: 'What two opposite things are side by side?', lines: [
      '[a forest and stumps] What two things does it set side by side?|a living forest and a lost one|a town and a farm|summer and winter',
      '[a girl at a window] What two things does it set side by side?|alone and together|old and young|rich and poor',
      '[a mouse and a shadow] What two things does it set side by side?|tiny and gigantic|summer and winter|clean and dirty',
      '[a tree in two halves] Why show one tree in two halves?|to show how it changes|to show it is a forest|to show it is not real',
      '[a wave of rubbish] Which two things clash in this picture?|beauty and waste|night and day|old and new',
    ], whys: [
      'Trees on one side and stumps on the other show before and after cutting.',
      'She is by herself at the window, while others are together outside.',
      'The mouse is very small and the shadow is huge.',
      'One half is bare and one is gold, as the same tree changes with the season.',
      'A lovely sunset sits behind a wave full of ugly rubbish.',
    ] },
    { id: 'eye-path', ask: '', tip: 'Find what looks different by colour, space or where it sits. Follow any lines too.', lines: [
      '[a path to a house] What does the path do for the viewer?|leads your eye to the house|stops you seeing the hills|splits the picture into boxes',
      '[a path to a house] What does the small house at the end suggest?|a place to head for|a place to run from|a place that is hidden',
      '[people at a table] Where does the picture want you to look?|at the person alone|at the ceiling|at the floor',
      '[a path to a house] Why is the path widest at the front?|It invites you to walk in.|It shows the path is closed.|It makes the hills look flat.',
      '[umbrellas in the rain] Where does your eye go first?|to the red umbrella|to the edge of the street|to the puddles',
    ], whys: [
      'The path runs toward the house, and your eye follows it there.',
      'The path ends at the house, so it feels like where you are heading.',
      'One person sits apart with a gap beside them, so you notice them.',
      'A wide path at your feet seems to start where you are standing.',
      'Red is the one bright colour among the grey.',
    ] },
    { id: 'message', ask: '', tip: 'Name the biggest or oddest thing you see. Why does the artist want you to notice it?', lines: [
      '[a wave of rubbish] What is this picture trying to say?|We are harming the sea.|Surfing is dangerous.|The sea cleans itself.',
      '[a forest and stumps] Who might use this picture?|a group that saves forests|a firm that sells timber|a group that plants gardens',
      '[umbrellas in the rain] Which idea fits this picture best?|It is fine to be different.|Rain ruins every day.|Always follow the crowd.',
      '[people at a table] Which idea fits this picture best?|You can be lonely in company.|Good food fixes everything.|Families always agree.',
      '[a mouse and a shadow] What does the artist want us to feel?|afraid for the mouse|sorry for the cat|bored by the wall',
    ], whys: [
      'A giant wave full of rubbish shows our waste filling the sea.',
      'Stumps next to living forest show what is lost, so people may want to save it.',
      'One red umbrella stands out clearly from a crowd of grey ones.',
      'Others are laughing together, yet one person sits apart and alone.',
      'The huge cat shadow looming over a tiny mouse makes us fear for it.',
    ] },
  ],
};
