import type { BankSkill } from '../bank';

/** RS.Y6.CMP.TXT.P5: Persuasive techniques */
export const PERSUASION_Y6: BankSkill = {
  id: 'persuasion-y6',
  help: { title: 'How is it trying to change your mind?', steps: ['Is it using facts, feelings, or what other people do?', 'Is it asking a question, or giving you an order?', 'Name the trick, and you can think for yourself.'] },
  types: [
    { id: 'everyone', ask: 'How does this try to persuade you?', tip: 'Who else does it talk about?', lines: [
      '“Everyone at school has one. Don’t miss out!”|by saying others have it|by giving a measurement|by telling a joke',
      '“Join the thousands who have already switched.”|by saying others do it|by using rhyme|by asking an expert',
      '“It’s the snack all your friends are eating.”|by saying your friends do it|by listing what’s in it|by giving a warning',
      '“Nine out of ten families choose us.”|by saying most people do|by making you laugh|by making you sad',
      '“Don’t be the only one left behind.”|by making you feel left out|by giving a fact|by showing the price',
    ] },
    { id: 'expert', ask: 'How does this try to persuade you?', tip: 'Why should you trust who is talking?', lines: [
      '“Dentists say to use it twice a day.”|by using experts|by using rhyme|by making you laugh',
      '“As a vet for 20 years, I trust this food.”|by using an expert|by asking a question|by making you feel guilty',
      '“Scientists tested it for five years.”|by using experts|by saying it is cheap|by telling a joke',
      '“Our All Blacks star wears these boots.”|by using a famous person|by giving a recipe|by using a list',
      '“The singer you love drinks it too.”|by using a famous person|by giving a measurement|by giving an order',
    ] },
    { id: 'feelings', ask: 'Which feeling is this trying to use?', tip: 'How does it want you to feel?', lines: [
      '“This puppy has no home. Only you can help.”|pity|pride|boredom',
      '“Without an alarm, who will save your family?”|fear|joy|jealousy',
      '“You work hard. You deserve this treat.”|pride|fear|sadness',
      '“Imagine a turtle choking on your bag.”|guilt|hunger|joy',
      '“Remember summers at the beach with Nana?”|happy memories|anger|fear',
    ] },
    { id: 'numbers-facts', ask: 'How does this try to persuade you?', tip: 'What kind of proof does it give?', lines: [
      '“It uses 40 percent less power.”|by using a number|by using a famous person|by making you sad',
      '“Each year, 8 million birds are lost.”|by using a number|by telling a joke|by using rhyme',
      '“In our test, it lasted twice as long.”|by using a test result|by giving an order|by making you laugh',
      '“It saves you $200 a year.”|by showing you save money|by saying friends do it|by using rhyme',
      '“Six of our seven parks have no shade.”|by using a fact|by using a famous person|by telling a story',
    ] },
    { id: 'question', ask: 'Why does the writer ask this?', tip: 'Does the writer really want an answer?', lines: [
      '“Do you want our rivers to die?”|to make you agree|to find out your name|to give a fact',
      '“Isn’t it time for a change?”|to make you say yes|to ask the time|to be polite',
      '“Who wouldn’t want a longer lunch?”|to make it seem that all agree|to get a list of names|to end the text',
      '“Tired of wet socks?”|to remind you of a problem|to sell wet socks|to find out your size',
      '“How would you feel in a tiny cage?”|to make you imagine it|to measure a cage|to make you laugh',
    ] },
    { id: 'repeat-three', ask: 'Which technique is this?', tip: 'Look at the pattern of the words.', lines: [
      '“Clean water. Clean beaches. Clean future.”|repeating a word|using an expert|using a number',
      '“It’s fast, fun and free.”|a list of three|a question|a warning',
      '“Not tomorrow. Not next week. Now.”|repeating a word|using a famous person|using a statistic',
      '“Slip, slop, slap!”|repeating a sound|using a fact|asking a question',
      '“Stop the waste. Stop the mess. Stop it today.”|repeating a word|telling a story|using an expert',
    ] },
    { id: 'hurry', ask: 'How does this try to persuade you?', tip: 'What does it want you to do right away?', lines: [
      '“Only three left! Buy now!”|by making you rush|by giving you time|by using an expert',
      '“Sale ends tonight.”|by making you rush|by making you sad|by using rhyme',
      '“Act today, before it is too late.”|by making it seem urgent|by telling a joke|by listing facts',
      '“This offer won’t last.”|by making you fear missing out|by proving it works|by asking a friend',
      '“Be quick! First 50 people only.”|by making you rush|by using a memory|by making you calm',
    ] },
    { id: 'words', ask: 'Which word is there to persuade you?', tip: 'Which word gives an opinion or a strong feeling?', lines: [
      '“Our delicious pies are made in Napier.”|delicious|made|pies',
      '“They plan to build an ugly tower.”|ugly|build|tower',
      '“The cruel trade must stop.”|cruel|trade|stop',
      '“Come and see our stunning lake.”|stunning|see|lake',
      '“It is a shameful way to spend money.”|shameful|money|spend',
    ] },
  ],
};
