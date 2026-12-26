import type { BankSkill } from '../bank';

/** RS.Y1.CMP.TXT.P1: Poems and stories, Year 1 */
export const POEM_STORY_Y1: BankSkill = {
  id: 'poem-story-y1',
  help: { title: 'Parts of poems and stories', steps: ['Who is in it, and where?', 'Is there a problem to fix?', 'Do words rhyme or come again?'] },
  texts: {
    tide: 'The tide comes in, the tide goes out, ¶ swish, swish, swish! ¶ The little crabs all dance about, ¶ swish, swish, swish!',
    march: 'Clap your hands and stamp your feet, ¶ here we go! ¶ March with me along the street, ¶ here we go!',
    ruru: 'Ruru sits in the tall, dark tree. ¶ Hoo, hoo, hoo! ¶ “Who will come and sing with me?” ¶ Hoo, hoo, hoo!',
    pancake: 'Stir the mix round and round. ¶ Yum, yum, pancakes! ¶ Flip one up. It hits the ground! ¶ Yum, yum, pancakes!',
    sock: 'My sock is not under the bed. ¶ Where can it be? ¶ It is not on the dog’s big head. ¶ Where can it be? ¶ Oh! It is on my foot.',
    kite: 'Hedgehog’s kite got stuck in a tree at the park. Hedgehog could not climb. Tūī flew up and pulled it free. “Thank you!” said Hedgehog.',
    school: 'Tāne was at his new school. He had no one to play with. Then Priya rolled a ball to him. He rolled it back. Soon they were both laughing.',
    duckling: 'Dot the duckling was lost in the long grass. “Peep, peep!” she called. Mum heard her and came fast. They swam home side by side.',
    robot: 'Zip the robot sat in the shed. He would not go. Grandad saw a spring on the floor. He put it back in Zip. Beep! Zip got up and danced.',
    giant: 'Gus the giant had a cold. His sneezes blew the roofs off the town! The people made him hot soup. Gus got better, and he fixed every roof.',
  },
  readTexts: true,
  types: [
    { id: 'rhyme', ask: '', tip: 'Say the words out loud and listen to how they end.', lines: [
      'tide: Which word rhymes with “out”?|about|crabs|in',
      'march: Which word rhymes with “feet”?|street|hands|go',
      'ruru: Which word rhymes with “tree”?|me|dark|sing',
      'pancake: Which word rhymes with “round”?|ground|flip|mix',
      'sock: Which word rhymes with “bed”?|head|sock|dog',
    ] },
    { id: 'repeated-line', ask: '', tip: 'Listen for a line that comes back.', lines: [
      'tide: Which line comes more than once?|swish, swish, swish|the tide goes out|all dance about',
      'march: Which line comes more than once?|here we go|clap your hands|along the street',
      'ruru: Which line comes more than once?|hoo, hoo, hoo|sing with me|the tall, dark tree',
      'pancake: Which line comes more than once?|yum, yum, pancakes|flip one up|it hits the ground',
      'sock: Which line comes more than once?|where can it be|under the bed|on my foot',
    ] },
    { id: 'setting', ask: '', tip: 'The setting is the place where it happens.', lines: [
      'tide: Where does this poem happen?|at the beach|at a farm|in a town',
      'march: Where are they marching?|on the street|on the sand|in a hall',
      'kite: Where does this story happen?|at the park|at the beach|at school',
      'school: Where does this story happen?|at school|at home|at a shop',
      'robot: Where does this story happen?|in a shed|in a shop|in a park',
    ] },
    { id: 'character', ask: '', tip: 'Characters are the people or animals in it.', lines: [
      'tide: Who dances in this poem?|the crabs|the fish|the children',
      'ruru: Who is talking in this poem?|a bird|a tree|a child',
      'kite: Who helped Hedgehog?|Tūī|a dog|Mum',
      'duckling: Who is Dot?|a duckling|a girl|a frog',
      'giant: Who is Gus?|a giant|a robot|a cook',
    ] },
    { id: 'does', ask: '', tip: 'Think about what they do, say or want.', lines: [
      'march: What does the poem tell your feet to do?|stamp|clap|hop',
      'ruru: What does Ruru want?|a singing friend|some food to eat|a new tree',
      'pancake: What gets stirred round and round?|the mix|some soup|the paint',
      'sock: What is the child doing?|looking for a sock|washing the dog|going to sleep',
      'duckling: What did Dot do when she was lost?|called out|went to sleep|swam away',
    ] },
    { id: 'problem', ask: '', tip: 'The problem is the thing that goes wrong.', lines: [
      'kite: What is the problem in this story?|The kite is stuck.|The kite is ripped.|There is no wind.',
      'school: What is Tāne’s problem at the start?|He has no friends.|He lost his ball.|He is late.',
      'duckling: What is the problem in this story?|Dot is lost.|Dot can’t swim.|Mum is lost.',
      'robot: What is the problem in this story?|Zip won’t go.|Zip is too loud.|The shed is locked.',
      'giant: What is the problem in this story?|The roofs blow off.|The soup is cold.|Gus is hungry.',
    ] },
    { id: 'fixing-it', ask: '', tip: 'What did someone do to make it better?', lines: [
      'kite: How did they fix the problem?|Tūī got the kite.|Hedgehog climbed up.|The kite blew away.',
      'school: What did Priya do to help?|rolled a ball|told a joke|gave him lunch',
      'duckling: How did Mum find Dot?|She heard Dot.|She saw Dot’s hat.|A frog told her.',
      'robot: What did Grandad do to help Zip?|put a spring back|gave him a push|gave him a wash',
      'giant: What did the people do to help Gus?|made him soup|made him a bed|sang him a song',
    ] },
    { id: 'ending', ask: '', tip: 'Think about how things turn out.', lines: [
      'pancake: What happens to one pancake?|It falls.|It burns.|It sticks.',
      'sock: Where was the sock all along?|on the child’s foot|on the dog’s head|under the bed',
      'school: How does the story end?|with two friends|with a lost ball|with a sad boy',
      'robot: What does Zip do at the end?|dances|falls over|goes to sleep',
      'giant: What does Gus do at the end?|fixes the roofs|makes more soup|sneezes again',
    ] },
  ],
};
