import type { BankSkill } from '../bank';

/** RS.Y1.WRD.PRT.P4: What did they say? */
export const WHO_SAID_IT: BankSkill = {
  id: 'who-said-it',
  help: { title: 'Speech marks hold the talking', steps: ['Find the first speech mark.', 'Read up to the next speech mark.', 'Those are the words that were said.'] },
  types: [
    { id: 'words-said-first', ask: '', tip: 'The words that were said are inside the speech marks.', lines: [
      '“Come in,” said Nana. Which words did Nana say?|Come in|said Nana',
      '“I am hungry,” said the bear. Which words did the bear say?|I am hungry|said the bear',
      '“Wait for me!” yelled Sam. Which words did Sam yell?|Wait for me|yelled Sam',
      '“Go to bed,” said Dad. Which words did Dad say?|Go to bed|said Dad',
      '“It is raining,” said Mere. Which words did Mere say?|It is raining|said Mere',
    ] },
    { id: 'words-said-last', ask: '', tip: 'Look for the speech marks at the end this time.', lines: [
      'Pip said, “I can do it.” Which words did Pip say?|I can do it|Pip said',
      'The hen said, “Look at my egg.” Which words did the hen say?|Look at my egg|The hen said',
      'Mum said, “Time to go.” Which words did Mum say?|Time to go|Mum said',
      'Tama yelled, “Catch the ball!” Which words did Tama yell?|Catch the ball|Tama yelled',
      'The fox said, “You are too slow.” Which words did the fox say?|You are too slow|The fox said',
    ] },
    { id: 'who-first', ask: 'Who is talking?', tip: 'Look just after the speech marks for the name.', lines: [
      '“I can see the sea,” said Ana.|Ana|the sea|Mum',
      '“Where is my mum?” asked the duckling.|the duckling|Mum|the farmer',
      '“That is my hat, Ben,” said Lily.|Lily|Ben|the hat',
      '“Give the dog a bath,” said Koro.|Koro|the dog|Nana',
      '“Come here, Rex!” called Finn.|Finn|Rex|Dad',
    ] },
    { id: 'who-last', ask: 'Who is talking?', tip: 'Look just before the speech marks for the name.', lines: [
      'Dad said, “Your turn, Hana.”|Dad|Hana|Nana',
      'The troll said, “Get off my bridge, goat.”|the troll|the goat|the bridge',
      'Ruby said, “Tom has my pen.”|Ruby|Tom|the pen',
      'The teacher said, “Sit down, Max.”|the teacher|Max|Mum',
      'Mia said, “Look at that kea!”|Mia|the kea|Dad',
    ] },
    { id: 'who-two', ask: '', tip: 'Two people talk. Find the words, then find the name beside them.', lines: [
      '“Hi,” said Jo. “Hello,” said Ari. Who said hello?|Ari|Jo',
      '“Run!” said Kea. “I am,” said Tūī. Who said run?|Kea|Tūī',
      '“Is it far?” asked Sia. “No,” said Mum. Who said no?|Mum|Sia',
      '“I won!” said Leo. “Well done,” said Pop. Who won?|Leo|Pop',
      '“Can I play?” asked Eva. “Yes,” said Rua. Who asked to play?|Eva|Rua',
    ] },
    { id: 'what-marks-show', ask: '', quiet: true, tip: 'What are these marks for?', lines: [
      '“I like kiwifruit,” said Tia. What do the speech marks show?|the words Tia said|the end|a question',
      '“Shh,” said Dad. What do the speech marks show?|the words Dad said|a loud noise|a list',
      '“Hop on,” said the horse. What do the speech marks show?|the words the horse said|a name|the end',
      'Mum said, “Good night.” What do the speech marks show?|the words Mum said|a big feeling|a list',
      'Which marks show someone is talking?|“ ”|. .|! !',
    ] },
    { id: 'not-said', ask: 'Which words did no one say?', tip: 'These words are outside the speech marks.', lines: [
      '“I am here,” said Ned.|said Ned|I am here',
      '“Pass the ball!” shouted Lani.|shouted Lani|Pass the ball',
      'Nana said, “Eat up.”|Nana said|Eat up',
      '“My tower fell,” cried Joe.|cried Joe|My tower fell',
      'The cat said, “I want fish.”|The cat said|I want fish',
    ] },
    { id: 'find-out', ask: '', tip: 'Read the words inside the speech marks. They tell you.', lines: [
      '“I lost my shoe,” said Max. What did Max lose?|a shoe|a hat|a bag',
      '“Let’s swim,” said Isla. What does Isla want to do?|swim|run|sleep',
      'Dad said, “The soup is hot.” What is hot?|the soup|Dad|the pan',
      '“My dog is lost!” cried Ali. How does Ali feel?|worried|happy|sleepy',
      'Mum said, “Put on your coat.” What should they put on?|a coat|a hat|shoes',
    ] },
  ],
};
