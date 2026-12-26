import type { BankSkill } from './bank';

export const CONTRACTIONS_Y4: BankSkill = {
  id: 'contractions-y4',
  help: { title: 'The apostrophe stands where letters were left out', steps: ['’ll is short for will.', '’ve is short for have.', '’d can be short for would.'] },
  types: [
    { id: 'will', ask: '', tip: 'Which letters are left at the end of will?', lines: [
      'What is the short way to write “she will”?|she’ll|she’d|she’s',
      'What is the short way to write “we will”?|we’ll|we’ve|we’d',
      'What is the short way to write “they will”?|they’ll|they’ve|they’d',
      'What is the short way to write “I will”?|I’ll|I’ve|I’m',
      'What is the short way to write “you will”?|you’ll|you’ve|you’d',
      'What is the short way to write “he will”?|he’ll|he’d|he’s',
    ] },
    { id: 'have', ask: '', tip: 'Which letters are left at the end of have?', lines: [
      'What is the short way to write “they have”?|they’ve|they’ll|they’d',
      'What is the short way to write “I have”?|I’ve|I’ll|I’m',
      'What is the short way to write “we have”?|we’ve|we’ll|we’re',
      'What is the short way to write “you have”?|you’ve|you’re|you’ll',
      'What is the short way to write “could have”?|could’ve|couldn’t|can’t',
      'What is the short way to write “should have”?|should’ve|shouldn’t|shan’t',
    ] },
    { id: 'would', ask: '', tip: 'Which letter is left at the end of would?', lines: [
      'What is the short way to write “I would”?|I’d|I’ll|I’ve',
      'What is the short way to write “she would”?|she’d|she’ll|she’s',
      'What is the short way to write “we would”?|we’d|we’ll|we’re',
      'What is the short way to write “they would”?|they’d|they’ve|they’re',
      'What is the short way to write “you would”?|you’d|you’ll|you’re',
      'What is the short way to write “he would”?|he’d|he’ll|he’s',
    ] },
    { id: 'long-will', ask: '', tip: 'Put each choice into the sentence and see which one keeps the meaning.', lines: [
      '“We’ll be late.” What does We’ll mean here?|We will|We have|We would',
      '“I’ll feed the dog.” What does I’ll mean here?|I will|I have|I would',
      '“They’ll love this cake.” What does They’ll mean here?|They will|They have|They are',
      '“You’ll need a coat.” What does You’ll mean here?|You will|You have|You are',
      '“She’ll ring us tonight.” What does She’ll mean here?|She will|She has|She would',
    ] },
    { id: 'long-have', ask: '', tip: 'Put each choice into the sentence and see which one keeps the meaning.', lines: [
      '“I’ve lost my hat.” What does I’ve mean here?|I have|I will|I am',
      '“We’ve been to Napier.” What does We’ve mean here?|We have|We will|We are',
      '“They’ve won the cup!” What does They’ve mean here?|They have|They will|They are',
      '“You’ve grown so tall.” What does You’ve mean here?|You have|You will|You are',
      '“I should’ve gone to bed.” What does should’ve mean here?|should have|should not|should be',
    ] },
    { id: 'long-would', ask: '', tip: 'Put each choice into the sentence and see which one keeps the meaning.', lines: [
      '“I’d love to come.” What does I’d mean here?|I would|I will|I have',
      '“She’d like a drink.” What does She’d mean here?|She would|She will|She is',
      '“We’d love to see you.” What does We’d mean here?|We would|We have|We are',
      '“They’d like more rice.” What does They’d mean here?|They would|They will|They have',
      '“You’d look great in that hat.” What does You’d mean here?|You would|You have|You are',
    ] },
    { id: 'fit', ask: 'Which one fits?', tip: 'Say the long way in the gap: I will, I have, I would or I am.', lines: [
      '__ already eaten my lunch.|I’ve|I’ll|I’m',
      '__ love to come to your party.|I’d|I’ve|I’m',
      'Wait here. __ be back in a minute.|I’ll|I’ve|I’m',
      'Look! __ found a crab.|We’ve|We’ll|We’re',
      'Tomorrow __ go to the beach.|we’ll|we’ve|we’re',
      '__ never been on a plane before.|They’ve|They’ll|They’re',
    ] },
    { id: 'not', ask: '', tip: 'Not turns into n’t. What happens to the word before it?', lines: [
      'What is the short way to write “would not”?|wouldn’t|won’t|weren’t',
      'What is the short way to write “have not”?|haven’t|hasn’t|hadn’t',
      'What is the short way to write “will not”?|won’t|wouldn’t|wasn’t',
      '“I won’t tell.” What does won’t mean here?|will not|would not|was not',
      '“We haven’t started.” What does haven’t mean here?|have not|has not|had not',
      '“It wouldn’t stop.” What does wouldn’t mean here?|would not|will not|was not',
    ] },
  ],
};
