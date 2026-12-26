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
    ] },
    { id: 'size', ask: '', tip: 'Compare the sizes. Who seems to have the power?', lines: [
      '[a boat in a storm] Why is the boat drawn so small?|to show it is in danger|to show it is a toy|to show the sea is calm',
      '[a mouse and a shadow] Why is the cat’s shape so big?|to show the threat|to show the mouse is brave|to show the cat is kind',
      '[a child and a tree] What does the size of the tree suggest?|Nature is powerful.|The child is very strong.|The tree is still young.',
      '[one wide eye] Why does the eye fill the picture?|You can’t avoid the feeling.|It shows the whole room.|It makes the person far away.',
      '[a wave of rubbish] Why is the wave so big?|The problem looks huge.|The problem looks small.|The sea looks shallow.',
    ] },
    { id: 'colour', ask: '', tip: 'Which colour stands out, and what does it make you think of?', lines: [
      '[umbrellas in the rain] Why is only one umbrella red?|to make one person stand out|to show it has stopped raining|to show they all agree',
      '[a tree in two halves] What do the bare and gold halves show?|two different seasons|two different countries|day and night in one day',
      '[umbrellas in the rain] What does all the grey suggest?|everyone looks the same|everyone is having fun|everyone is angry',
      '[a wave of rubbish] Why use such a lovely sunset?|The rubbish is more shocking.|The rubbish looks natural.|It hides the rubbish.',
      '[a boat in a storm] What mood do the dark colours create?|danger|comfort|celebration',
    ] },
    { id: 'light', ask: '', tip: 'Find the brightest place. What is it telling you?', lines: [
      '[a dark corridor] What does the glowing door suggest?|hope|boredom|anger',
      '[a lighthouse at night] What could the beam of light stand for?|safety|greed|sadness',
      '[a girl at a window] What does the dark room suggest?|She feels shut away.|She is having fun.|She has just woken up.',
      '[a dark corridor] Where does the light pull your eye?|to the door|to the floor by you|to the ceiling',
      '[a lighthouse at night] Why is the sky almost black?|to make the beam stand out|to show it is morning|to make the sea look warm',
    ] },
    { id: 'angle', ask: '', tip: 'Where would you be standing to see this?', lines: [
      '[one wide eye] How close does the artist put us?|close enough to touch|across a big room|on a far-off hill',
      '[a child and a tree] How does the huge tree make the child look?|small|bored|in charge',
      '[umbrellas in the rain] Where are we looking from?|above the crowd|under the umbrellas|down at street level',
      '[a girl at a window] Why do we see the girl from behind?|We look out with her.|We can see her smile.|She is walking to us.',
      '[one wide eye] What does such a close-up do?|It makes the feeling seem near|It shows where the person is|It makes the scene calm',
    ] },
    { id: 'contrast', ask: '', tip: 'What two opposite things are side by side?', lines: [
      '[a forest and stumps] What two things does it set side by side?|a living forest and a lost one|a town and a farm|summer and winter',
      '[a girl at a window] What two things does it set side by side?|alone and together|old and young|rich and poor',
      '[a mouse and a shadow] What two things does it set side by side?|tiny and gigantic|summer and winter|clean and dirty',
      '[a tree in two halves] Why show one tree in two halves?|to show how it changes|to show it is a forest|to show it is not real',
      '[a wave of rubbish] Which two things clash in this picture?|beauty and waste|night and day|old and new',
    ] },
    { id: 'eye-path', ask: '', tip: 'Follow the lines. Where do they take you?', lines: [
      '[a path to a house] What does the path do for the viewer?|leads your eye to the house|stops you seeing the hills|splits the picture into boxes',
      '[a path to a house] What does the small house at the end suggest?|a place to head for|a place to run from|a place that is hidden',
      '[people at a table] Where does the picture want you to look?|at the person alone|at the ceiling|at the floor',
      '[a path to a house] Why is the path widest at the front?|It invites you to walk in.|It shows the path is closed.|It makes the hills look flat.',
      '[umbrellas in the rain] Where does your eye go first?|to the red umbrella|to the edge of the street|to the puddles',
    ] },
    { id: 'message', ask: '', tip: 'Put the clues together. What is the artist saying?', lines: [
      '[a wave of rubbish] What is this picture trying to say?|We are harming the sea.|Surfing is dangerous.|The sea cleans itself.',
      '[a forest and stumps] Who might use this picture?|a group that saves forests|a firm that sells timber|a group that plants gardens',
      '[umbrellas in the rain] Which idea fits this picture best?|It is fine to be different.|Rain ruins every day.|Always follow the crowd.',
      '[people at a table] Which idea fits this picture best?|You can be lonely in company.|Good food fixes everything.|Families always agree.',
      '[a mouse and a shadow] What does the artist want us to feel?|afraid for the mouse|sorry for the cat|bored by the wall',
    ] },
  ],
};
