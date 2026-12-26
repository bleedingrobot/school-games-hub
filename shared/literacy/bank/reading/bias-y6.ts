import type { BankSkill } from '../bank';

/** RS.Y6.CRA.CTX.P1: Only one side */
export const BIAS_Y6: BankSkill = {
  id: 'bias-y6',
  help: { title: 'Hear both sides', steps: ['Work out what the writer wants you to think.', 'Ask who might disagree, and whether they get a say.', 'Look for something important that is missing.'] },
  texts: {
    pool: 'Save our outdoor pool! It has given us eighty golden summers. Children learn to swim there. Friends meet there. Only a heartless council could think of closing it. Come to the hall on Tuesday and tell them: hands off our pool!',
    bay: 'Come to Sunny Bay Camp! Wake to birdsong. Swim from golden sand. Toast marshmallows under the stars. Every one of our cabins has a sea view. Families tell us that they never want to leave. Book today, because summer places go fast.',
    uniform: 'Should our school have a uniform? Some parents say that it would save time, since nobody has to choose an outfit. Others say that it would cost too much, and that children should be able to choose. Our survey found that the school is split almost in half.',
    cats: 'Cats should be kept inside at night. They hunt in the dark, and native birds, lizards and wētā pay the price. One cat can do terrible harm. Owners who let their cats roam simply don’t care about our wildlife. Shut the cat door tonight.',
    scooter: 'Scooters have ruined our footpaths. They whizz past without any warning. Last week one nearly hit my neighbour. Riders are rude and careless. The council must ban every scooter at once, before somebody gets hurt.',
    wind: 'A wind farm is planned for Long Hill. The company says that it will make clean power for thousands of homes. Some farmers welcome the rent. Walkers worry that the turbines will spoil the view, and people who live close by are worried about noise. There will be a meeting in May.',
    match: 'Kauri School were robbed on Saturday. Our brave team played beautifully, and the ref missed a clear penalty. The other side were lucky to score at all. Everyone who was there knows who the real winners were. ¶ Final score: Kauri School 1, Hilltop School 4.',
    mall: 'From the newsletter of Riverside Mall: ¶ Our new mall is a gift to the town. It has fifty shops, free parking and a giant slide. It has brought new jobs. On opening day, smiling crowds filled every floor. Riverside truly has something for everyone!',
    puppy: 'Dear Mum, ¶ Here is why we need a puppy. Puppies are loyal. They get you out of the house. They make people happy, and Zara’s puppy can even shake hands. There is not one single reason to say no. I have already picked a name. ¶ Love, Manaia',
  },
  types: [
    { id: 'which-side', ask: '', tip: 'Ask what the writer would say if you met them.', lines: [
      'uniform: Which side does the writer of this text take?|neither side|the side against a uniform|the side that wants a uniform',
      'wind: Whose side is this writer on?|nobody’s|the company’s|the walkers’',
      'cats: Who would agree most with this writer?|people who protect birds|people who let cats roam|people who find wētā ugly',
      'scooter: What is the writer’s view of scooters?|They don’t belong here.|They are fine with a bell.|They need a wider path.',
      'mall: What does the writer want us to think about the mall?|It is good for the whole town.|It gets far too crowded.|It took too long to build.',
    ] },
    { id: 'missing-view', ask: '', tip: 'Think of everyone the subject touches. Who doesn’t get a say?', lines: [
      'pool: Whose reasons does the writer never explain?|the council’s|the swimmers’|the children’s',
      'cats: Who is blamed but never gets to answer?|owners of cats that go out|people who study birds|people who keep cats inside',
      'match: Whose side of the game is left out?|Hilltop School’s|Kauri School’s|the writer’s',
      'mall: Whose view might be missing from this newsletter?|shops in the old main street|the people who run the mall|the crowds on opening day',
      'puppy: Whose worries does Manaia skip over?|Mum’s|Zara’s|Manaia’s',
    ] },
    { id: 'left-out', ask: '', tip: 'Ask which fact would weaken what the writer wants you to believe.', lines: [
      'pool: If all of these are true, which one would the writer rather not mention?|The pool leaks badly.|The pool is good for fitness.|The pool runs swimming clubs.',
      'bay: If all of these are true, which one would the writer rather not mention?|The showers are often cold.|The sand is soft and clean.|The birds sing at sunrise.',
      'scooter: If all of these are true, which one would the writer rather not mention?|Most riders slow down.|Two riders had a crash.|Some riders have no bell.',
      'mall: If all of these are true, which one would the writer rather not mention?|Six older shops have closed.|The slide is free to use.|Two new cafés are opening.',
      'puppy: If all of these are true, which one would the writer rather not mention?|Vet visits cost a lot.|Puppies love to play.|Zara’s puppy is well behaved.',
    ] },
    { id: 'loaded-words', ask: '', tip: 'Look for words that push your feelings instead of giving a fact.', lines: [
      'bay: Which word is there to make the camp sound perfect?|golden|cabins|summer',
      'cats: Which words are chosen to alarm the reader?|terrible harm|cat door|at night',
      'scooter: Which word shows the writer’s dislike most strongly?|ruined|footpaths|neighbour',
      'match: Which word tells you that the writer thinks the result was unfair?|robbed|Saturday|penalty',
      'mall: Which words give an opinion and not a fact?|a gift to the town|fifty shops|free parking',
    ] },
    { id: 'add-a-line', ask: '', tip: 'Read the text again with each new line in it. How does it change?', lines: [
      'wind: Which new line would make this text one-sided?|Only a fool would say no.|The hill is north of the town.|The meeting starts at seven.',
      'pool: Which new line would make this text fairer?|The council has bills to pay.|The water sparkles in summer.|Please bring your neighbours.',
      'cats: Which new line would make this text fairer?|Many cat owners do care.|Lizards are hunted as well.|Cats see well in the dark.',
      'scooter: Which new line would make this text fairer?|Some riders are polite.|Riders never say sorry.|My neighbour was very upset.',
      'mall: Which new line would make this text fairer?|Some miss the old shops.|The slide has three bends.|There are more shops to come.',
    ] },
    { id: 'influence', ask: '', tip: 'Notice how the text makes you feel, then ask why the writer wants that.', lines: [
      'uniform: What does this text help readers to do?|weigh up both views|vote against a uniform|buy cheaper clothes',
      'pool: How does the writer want readers to feel about the council?|angry|grateful|sorry for it',
      'bay: What does the writer hope readers will do?|book without waiting|compare it with other camps|bring their own tent',
      'scooter: How does “before somebody gets hurt” try to make readers feel?|worried|amused|proud',
      'puppy: What does Manaia want Mum to believe?|There are no problems.|Zara’s puppy is for sale.|Names are hard to choose.',
    ] },
    { id: 'one-or-both', ask: '', tip: 'Count the views. Does anyone get to disagree?', lines: [
      'uniform: Does this text give one side or both sides?|both sides|one side',
      'wind: Does this text share one view of the wind farm, or more?|more than one view|only one view',
      'pool: Does this text give one side or both sides?|one side|both sides',
      'match: Does this report tell the game from one side or both?|one side|both sides',
      'puppy: Does this letter give one side or both sides?|one side|both sides',
    ] },
    { id: 'how-tell', ask: '', tip: 'Point to the part of the text that gives it away.', lines: [
      'uniform: How can you tell that this text is trying to be fair?|the words “some” and “others”|It begins with a question.|It mentions saving time.',
      'wind: How can you tell that this text is trying to be fair?|It gives hopes and worries.|It says when the meeting is.|It names the hill.',
      'bay: How can you tell that this text is one-sided?|It has only good points.|It names the camp.|It talks about families.',
      'cats: Which part is most unfair to cat owners?|saying that they don’t care|asking them to shut a door|saying that cats hunt at night',
      'match: Which part of the report makes you doubt what the writer says?|the final score|the day of the game|the name of the school',
    ] },
  ],
};
