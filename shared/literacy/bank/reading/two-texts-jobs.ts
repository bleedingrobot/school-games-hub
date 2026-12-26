import type { BankSkill } from '../bank';

/** RS.Y6.CMP.TXT.P1: Two texts, two jobs */
export const TWO_TEXTS_JOBS: BankSkill = {
  id: 'two-texts-jobs',
  help: { title: 'Compare the two', steps: ['Ask who each text is for and what it wants.', 'Look at its words, layout and features.', 'Decide which does its job better, and why.'] },
  texts: {
    shark: 'One: “Sharks have rows of teeth.” ¶ Two: “Teeth! Rows of them!”',
    road: 'One: a sign that says “STOP!” ¶ Two: a leaflet with four paragraphs about crossing roads safely.',
    soup: 'One: “Pumpkin Soup. 1. Chop. 2. Boil. 3. Mash.” ¶ Two: “The smell of Nana’s pumpkin soup drifted up the stairs and pulled me out of bed.”',
    kiwi: 'One: “Kiwi are birds that cannot fly. They feed mostly at night.” ¶ Two: “SAVE OUR KIWI! Keep your dog on a lead today!”',
    bike: 'One: “Zoom to school on a shiny new bike! Grab yours now!” ¶ Two: “I rode this bike for a month. The brakes work well, but the seat is hard.”',
    fair: 'One: a bright poster reading “School Fair! Saturday, 10 am. Fun for all!” ¶ Two: an email to helpers listing each stall, who runs it and when to set up.',
    frog: 'One: “Hop, hop, little frog. Splash in the bog!” ¶ Two: “A tadpole grows back legs first. Later, its front legs appear.”',
    way: 'One: “1. Leave by the gate. 2. Turn left. 3. Cross at the lights.” ¶ Two: “It’s a lovely stroll. You wander past some shops and end up near the lights somewhere.”',
    hut: 'One: “Day 2. My socks are soaked, but the view from the hut made me grin.” ¶ Two: “WARNING: River rises fast after rain. Do not cross.”',
  },
  types: [
    { id: 'which-does', ask: '', tip: 'Look at how each one sounds.', lines: [
      'shark: Which one is trying to thrill you?|two|one',
      'kiwi: Which one is trying to make you act?|two|one',
      'bike: Which one is trying to sell something?|one|two',
      'frog: Which one is teaching a science fact?|two|one',
      'soup: Which one is helping you cook?|one|two',
    ] },
    { id: 'better-for', ask: '', tip: 'Think what the reader needs, and how fast.', lines: [
      'road: Which is better at a busy road?|the sign|the leaflet',
      'road: Which is better for a class learning road rules?|the leaflet|the sign',
      'fair: You will run a stall. Which do you need?|the email|the poster',
      'way: A visitor is lost. Which is more use?|one|two',
      'bike: You want to know the bike’s weak points. Which helps?|two|one',
    ] },
    { id: 'audience', ask: 'Who is it mainly written for?', tip: 'Look at the words used and what they ask of the reader.', lines: [
      'frog: Text One|very young children|science teachers|pond builders',
      'fair: Text Two|the people helping|passing strangers|visitors’ pets',
      'kiwi: Text Two|dog owners|pilots|bird scientists',
      'hut: Text Two|people about to cross|people baking at home|the writer alone',
      'bike: Text One|people who might buy|people who mend roads|the bike’s maker',
    ] },
    { id: 'main-job', ask: 'What is its main job?', tip: 'Is it telling, selling, warning, guiding or entertaining?', lines: [
      'soup: Text Two|to share a memory|to list what to buy|to sell some pumpkins',
      'shark: Text One|to state a fact|to scare the reader|to tell a joke',
      'hut: Text One|to record a day|to give an order|to sell some socks',
      'fair: Text One|to invite people|to share out the jobs|to give a recipe',
      'way: Text One|to guide someone|to describe a feeling|to tell a made up tale',
    ] },
    { id: 'layout', ask: '', tip: 'Look for numbers, big letters, lines and lists.', lines: [
      'soup: Why does One use numbers?|to show the order of steps|to show how many eat|to rank the best soups',
      'fair: Why is the poster bright, with few words?|so people see it in passing|so helpers know their times|so it can tell a long story',
      'road: Why does the sign have just one word?|so drivers take it in fast|so the leaflet seems short|so people stop to study it',
      'way: Why is One easier to follow than Two?|it has clear, numbered steps|it has more describing words|it is a longer text',
      'fair: Why does the email use a list?|so helpers can find their job|so it catches passing eyes|so it sounds like a poem',
    ] },
    { id: 'language', ask: 'Which words do that job?', tip: 'Find the words that push, warn, or paint a picture.', lines: [
      'bike: Which words in One hurry you to buy?|“Grab yours now!”|“to school”|“a shiny new bike”',
      'kiwi: Which words in Two tell you what to do?|“Keep your dog on a lead”|“OUR KIWI”|“today”',
      'soup: Which words in Two help you imagine a smell?|“drifted up the stairs”|“out of bed”|“Nana’s”',
      'way: Which words in Two are too vague to follow?|“somewhere”|“shops”|“lovely”',
      'hut: Which words in Two forbid an action?|“Do not cross”|“after rain”|“River rises”',
    ] },
    { id: 'why-works', ask: '', tip: 'Think what the writer wants and how this helps.', lines: [
      'shark: Why is Two more exciting?|short bursts and a shout|it gives more facts|it uses longer words',
      'bike: Why might you trust Two more than One?|it gives good and bad points|it shouts more loudly|it promises you will zoom',
      'kiwi: Why does Two use capitals at the start?|to grab attention|to show it is a fact report|to whisper to the reader',
      'frog: Why does One use rhyme?|it is fun to say aloud|it explains how legs grow|it proves frogs are real',
      'hut: Why is Two so short and blunt?|readers must see the danger|the writer felt cheerful|it is part of a diary',
    ] },
    { id: 'improve', ask: 'What would help it do its job better?', tip: 'Add only what suits its purpose and reader.', lines: [
      'fair: Poster One|where the fair is|who washes the pots|a long history of fairs',
      'way: Text Two|clear turns to take|more about the weather|a rhyme about shops',
      'soup: Recipe One|a list of what you need|a poem about pumpkins|a photo of the cook’s cat',
      'bike: Advert One|the price of the bike|a list of road rules|the writer’s diary',
      'kiwi: Text One|a labelled kiwi drawing|a shout to buy now|a made up talking kiwi',
    ] },
  ],
};
