import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P2: Endings -ed and -ing */
export const ED_ING: BankSkill = {
  id: 'ed-ing',
  help: { title: 'Look at the end of the word', steps: ['“ed” on the end often means it already happened.', '“ing” often means it is happening now.'] },
  types: [
    { id: 'ed', ask: '', quiet: true, tip: 'Look for “ed”.', lines: [
      'Which word tells you it has already happened?|jumped|jumping|jump',
      'Which word says that the walk is over?|walked|walking|walk',
      'Which word says that the help is over?|helped|helping|help',
      'Which word says that the cooking is over?|cooked|cooking|cook',
      'Which word says that the game is over?|played|playing|play',
    ], why: 'The ending “ed” shows it has already happened.' },
    { id: 'ing', ask: '', quiet: true, tip: 'Look for “ing”.', lines: [
      'Which word fits “I am __ now”?|singing|sang|sing',
      'Which word fits “He is __ now”?|kicking|kicked|kick',
      'Which word fits “We are __ now”?|looking|looked|look',
      'Which word fits “She is __ now”?|fishing|fished|fish',
      'Which word fits “They are __ now”?|resting|rested|rest',
    ], why: 'The ending “ing” shows it is happening now.' },
    { id: 'yesterday', ask: 'Which word fits?', quiet: true, tip: 'That time is over. Which ending do you need?', lines: [
      'Yesterday, I __ to the shop.|walked|walking',
      'Last night, it __ a lot.|rained|raining',
      'Last week, Dad __ the car.|washed|washing',
      'Yesterday, we __ in the park.|played|playing',
      'Last night, the dog __ at the moon.|barked|barking',
    ], whys: [
      'Yesterday is over, so walk needs “ed”.',
      'Last night is over, so rain needs “ed”.',
      'Last week is over, so wash needs “ed”.',
      'Yesterday is over, so play needs “ed”.',
      'Last night is over, so bark needs “ed”.',
    ] },
    { id: 'now', ask: 'Which word fits?', quiet: true, tip: 'It is happening now. Which ending do you need?', lines: [
      'Look, the baby is __!|crawling|crawled',
      'Shh, Nana is __.|sleeping|sleep',
      'Mum is __ on the phone.|talking|talked',
      'The tap is __.|dripping|dripped',
      'The birds are __ in the tree.|singing|sang',
    ], whys: [
      'Look means see it now, so use “ing”.',
      'Shh means Nana is asleep right now.',
      'Mum is doing it now, so use “ing”.',
      'The tap is doing it now: “ing”.',
      'The birds are doing it now: “ing”.',
    ] },
    { id: 'base-ed', ask: '', quiet: true, tip: 'Cover the last two letters. Read what’s left.', lines: [
      'Take off -ed. What is left of “jumped”?|jump|jum|pump',
      'Take off -ed. What is left of “looked”?|look|lock|loo',
      'Take off -ed. What is left of “kicked”?|kick|kit|kid',
      'Take off -ed. What is left of “rested”?|rest|nest|red',
      'Take off -ed. What is left of “asked”?|ask|as|sick',
    ], whys: [
      'Cover “ed” in jumped and you see jump.',
      'Cover “ed” in looked and you see look.',
      'Cover “ed” in kicked and you see kick.',
      'Cover “ed” in rested and you see rest.',
      'Cover “ed” in asked and you see ask.',
    ] },
    { id: 'base-ing', ask: '', quiet: true, tip: 'Cover the last three letters. Read what’s left.', lines: [
      'Take off -ing. What is left of “fishing”?|fish|fin|dish',
      'Take off -ing. What is left of “going”?|go|gong|on',
      'Take off -ing. What is left of “helping”?|help|hop|heap',
      'Take off -ing. What is left of “sending”?|send|sand|end',
      'Take off -ing. What is left of “drinking”?|drink|drip|ring',
    ], whys: [
      'Cover “ing” in fishing and you see fish.',
      'Cover “ing” in going and you see go.',
      'Cover “ing” in helping and you see help.',
      'Cover “ing” in sending and you see send.',
      'Cover “ing” in drinking and you see drink.',
    ] },
    { id: 'over-or-now', ask: '', quiet: true, tip: 'Find the action word. Look at its ending.', lines: [
      '“I am eating my lunch.” Is it over, or happening now?|happening now|over',
      '“I packed my bag.” Is it over, or happening now?|over|happening now',
      '“The hen is digging.” Is it over, or happening now?|happening now|over',
      '“We painted the wall.” Is it over, or happening now?|over|happening now',
      '“Tom is running.” Is it over, or happening now?|happening now|over',
    ], whys: [
      'Eating ends in “ing”, so it is now.',
      'Packed ends in “ed”, so it is over.',
      'Digging ends in “ing”, so it is now.',
      'Painted ends in “ed”, so it is over.',
      'Running ends in “ing”, so it is now.',
    ] },
    { id: 'meaning', ask: '', quiet: true, tip: 'Find the action word. Look at its ending.', lines: [
      '“Sam kicked the ball.” Has Sam kicked it yet?|yes|no',
      '“The bus is stopping.” Has the bus gone past?|no|yes',
      '“Dad mixed the cake.” Is the mix done?|yes|no',
      '“She is packing her bag.” Is she still packing?|yes|no',
      '“They fixed the bike.” Is the bike still broken?|no|yes',
    ], whys: [
      'Kicked ends in “ed”, so it has happened.',
      'Stopping ends in “ing”. The bus is still there.',
      'Mixed ends in “ed”, so that job’s done.',
      'Packing ends in “ing”, so she’s still busy.',
      'Fixed ends in “ed”, so the bike works.',
    ] },
  ],
};
