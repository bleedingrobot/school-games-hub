import type { BankSkill } from './bank';

/** NZC English 2026 p. 63: Disagree kindly */
export const DISAGREE_KINDLY: BankSkill = {
  id: 'disagree-kindly',
  help: { title: 'Disagree and stay kind', steps: ['Talk about the idea, not the person.', 'Say how you see it and why.', 'Make room for others to speak.'] },
  types: [
    { id: 'kindly', ask: '', quiet: true, tip: 'Look for words that are calm and leave the other person feeling respected.', lines: [
      'Which one disagrees kindly?|I see it another way.|That’s just silly.|You’re always wrong.',
      'Which one disagrees kindly?|I’m not sure I agree.|What a daft idea.|Nobody thinks that.',
      'Which one disagrees kindly?|I had a different thought.|Are you even serious?|You clearly didn’t think.',
      'Which one disagrees kindly?|Could there be another way?|That will never work, duh.|Trust you to say that.',
      'Which one disagrees kindly?|I can see why, but I’d differ.|No. Just no.|Whatever you reckon.',
    ] },
    { id: 'invite', ask: '', quiet: true, tip: 'Choose words that make it easy and safe for someone to join in.', lines: [
      'Leo hasn’t spoken yet. What could you say?|What do you think, Leo?|Hurry up, Leo!|Leo has no ideas.',
      'Mei starts to speak but gets cut off. What could you say?|Hang on, Mei was saying.|Too slow, Mei.|Mei can go next week.',
      'Ana looks unsure about the plan. What could you say?|Any worries, Ana?|You agree, don’t you, Ana?|Don’t spoil it, Ana.',
      'Only two people have shared views. What could you say?|Who sees it differently?|We all agree, so stop.|The rest don’t care.',
      'Sione says, “Mine’s probably wrong.” What could you say?|We’d like to hear it.|Probably, but go on.|Then maybe skip it.',
    ] },
    { id: 'could-hurt', ask: '', quiet: true, tip: 'Which one aims at the person, or mocks what they said?', lines: [
      'Which one could make someone stop sharing?|Only a baby would pick that.|I’d choose the other one.|I’m not convinced yet.',
      'Which one could make someone stop sharing?|Here we go, another bad one.|I see a problem with cost.|Can you tell me more?',
      'Which one could make someone stop sharing?|You never get anything right.|My answer was different.|I think the sum is off.',
      'Which one could make someone stop sharing?|Ugh, who asked you?|I’d like to add a point.|I don’t quite follow.',
      'Which one could make someone stop sharing?|Seriously? That’s hopeless.|I’m leaning the other way.|What made you think so?',
    ] },
    { id: 'idea-not-person', ask: 'Which is about the idea, not the person?', quiet: true, tip: 'Check what is being judged: the plan, or the one who said it.', lines: [
      'Tama suggests a night walk.|“It may be too dark to walk.”|“You’re too keen on the dark.”|“You never plan things well.”',
      'Priya wants to paint the fence purple.|“Purple may clash nearby.”|“You have odd taste.”|“You always want your way.”',
      'Ben thinks the class should get a rabbit.|“A rabbit needs weekend care.”|“You’d forget to feed it.”|“You just like fluffy things.”',
      'Mia says homework should be on Mondays.|“Mondays are busy for some.”|“You must have no hobbies.”|“You don’t think of others.”',
      'Kai wants to move the game to the court.|“The court may be too small.”|“You only care about winning.”|“You’re being bossy again.”',
    ] },
    { id: 'starter-gap', ask: 'Which fits best?', tip: 'Choose the words that keep both views welcome.', lines: [
      '“I see why you like it, __ I think differently.”|but|so|because',
      '“You make a good point. __, I wonder about the cost.”|However|Therefore|Luckily',
      '“I agree with part of that, __ not all of it.”|though|so|since',
      '“That’s one way to see it. __ is that it could be a mistake.”|Another|The only|The true',
      '“I might be wrong, but __ there is another reason.”|I suspect|you know|obviously',
    ] },
    { id: 'hear-first', ask: 'Which reply shows you listened first?', quiet: true, tip: 'A good reply picks up the other view before giving a new one.', lines: [
      '“Winter is the best season.”|“I get that. I like summer.”|“No, summer is best.”|“Can we talk about lunch?”',
      '“Cats make better pets than dogs.”|“Cats are calm. I like dogs.”|“Dogs win, end of story.”|“I have a goldfish.”',
      '“We should hold the fair indoors.”|“Dry, yes, but cramped.”|“Outside. I’ve decided.”|“Fairs have stalls.”',
      '“Reading on a screen is as good as paper.”|“Handy, but it tires my eyes.”|“Paper is better. Obviously.”|“My screen is cracked.”',
      '“Every class needs a longer lunch.”|“Fun, but we would end later.”|“That will never happen.”|“I always eat quickly.”',
    ] },
    { id: 'with-reason', ask: 'Which disagrees and says why?', quiet: true, tip: 'Look for a calm view followed by a reason.', lines: [
      'The plan is to walk to the museum.|“I’d bus. It’s a long way.”|“I really don’t want to walk.”|“Walking is a terrible plan.”',
      'Someone wants to skip the practice run.|“A trial run may show snags.”|“No, we are doing it anyway.”|“I just think you’re wrong.”',
      'Someone says the poster should be all text.|“A picture would catch eyes.”|“I don’t like your poster.”|“Not that, please.”',
      'The group plans to sell hot soup in January.|“Hot days may mean few sales.”|“Soup? Definitely not.”|“I’m not keen on that idea.”',
      'Someone says one person should do all the talking.|“If we share, all can learn.”|“That idea is no good.”|“I say we don’t do that.”',
    ] },
    { id: 'safe-space', ask: 'What helps everyone feel safe to speak?', quiet: true, tip: 'Choose what gives the speaker space and respect.', lines: [
      'Someone laughs at Ana’s idea.|“Let’s hear the whole idea.”|“Yes, that was funny.”|“Ana, just give up now.”',
      'Two friends keep talking over Leo.|“Let Leo finish, please.”|“Leo, shout louder.”|“Leo can write it instead.”',
      'Mei changes their mind halfway through.|“It’s fine to rethink things.”|“That’s not what you said!”|“Make up your mind, Mei.”',
      'Everyone agrees except Hana.|“Tell us how you see it.”|“You’re outvoted, so hush.”|“Why can’t you just agree?”',
      'Wiremu uses the wrong word by mistake.|“Take your time. We get it.”|“Ha, that’s not even a word!”|“Someone else should talk.”',
    ] },
  ],
};
