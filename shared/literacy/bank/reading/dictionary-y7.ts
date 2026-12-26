import type { BankSkill } from '../bank';

/** RS.Y7.CMP.VOC.P4: Which dictionary meaning fits */
export const DICTIONARY_Y7: BankSkill = {
  id: 'dictionary-y7',
  help: { title: 'Try each meaning', steps: ['Read every numbered meaning, not just the first.', 'Put each one into the sentence.', 'Keep the one that makes sense with the words around it.'] },
  texts: {
    draft: 'draft ¶ 1. (noun) a first, rough version of a piece of writing. ¶ 2. (verb) to write a first version of something. ¶ 3. (verb) to sort farm animals into groups. ¶ Word family: drafts, drafting, drafted.',
    current: 'current ¶ 1. (adjective) happening or being used now. ¶ 2. (noun) water or air that moves in one direction. ¶ 3. (noun) a flow of electricity. ¶ Take care: a currant, with an a, is a small dried fruit.',
    pitch: 'pitch ¶ 1. (noun) a field where a sport is played. ¶ 2. (verb) to put up a tent. ¶ 3. (verb) to throw. ¶ 4. (noun) how high or low a sound is.',
    season: 'season ¶ 1. (noun) one of the four parts of the year. ¶ 2. (noun) the time of year when a sport is played or an event happens. ¶ 3. (verb) to add salt, pepper or herbs to food. ¶ Phrase: out of season, not ripe or ready at that time of year.',
    sound: 'sound ¶ 1. (noun) something that you can hear. ¶ 2. (adjective) in good condition, or sensible. ¶ 3. (noun) a long, narrow stretch of sea between two areas of land. ¶ Phrase: sound asleep, sleeping deeply.',
    kai: 'kai (te reo Māori) ¶ 1. (verb) to eat. Kei te kai au: I am eating. ¶ 2. (noun) food. He reka te kai: The food is tasty. ¶ Related word: wharekai, a dining hall.',
    ra: 'rā (te reo Māori) ¶ 1. (noun) the sun. Kei te whiti te rā: The sun is shining. ¶ 2. (noun) a day. ¶ 3. (noun) a sail. ¶ Phrase: rā whānau, a birthday.',
    reo: 'reo (te reo Māori) ¶ 1. (noun) a language. ¶ 2. (noun) a voice. ¶ Phrase: te reo Māori, the Māori language. ¶ Phrase: reo irirangi, radio.',
    waka: 'waka (te reo Māori) ¶ 1. (noun) a canoe. ¶ 2. (noun) a vehicle, such as a car, a van or a bus. ¶ Phrase: waka ama, an outrigger canoe. ¶ Phrase: waka rererangi, an aeroplane.',
    wai: 'wai (te reo Māori) ¶ 1. (noun) water. He makariri te wai: The water is cold. ¶ 2. (question word) who. Ko wai ia? Who is he? or Who is she? ¶ Related word: waipuke, a flood.',
  },
  types: [
    { id: 'pick-number', ask: '', tip: 'Try every meaning in the sentence before you choose.', lines: [
      'draft: “Dad will draft the lambs before lunch.” Which meaning is it?|meaning 3|meaning 1|meaning 2',
      'current: “The current carried our raft towards the rocks.” Which meaning is it?|meaning 2|meaning 1|meaning 3',
      'pitch: “She sang the last note at a lower pitch.” Which meaning is it?|meaning 4|meaning 1|meaning 3',
      'season: “Taste the soup before you season it.” Which meaning is it?|meaning 3|meaning 1|meaning 2',
      'ra: “The rā filled with wind and we sped across the bay.” Which meaning is it?|meaning 3|meaning 1|meaning 2',
    ] },
    { id: 'pick-sentence', ask: '', tip: 'Read the numbered meaning first, then test it in each sentence.', lines: [
      'current: Which sentence uses meaning 1 of current?|Here is the current timetable.|The current is too strong.|Turn off the current first.',
      'pitch: Which sentence uses meaning 2 of pitch?|We can pitch the tent here.|The pitch was wet and muddy.|Can you pitch the ball to Sam?',
      'sound: Which sentence uses meaning 3 of sound?|Dolphins swam into the sound.|A strange sound woke the dog.|That is a sound plan.',
      'reo: Which sentence uses meaning 2 of reo?|Her reo was soft and low.|Which reo do they speak there?|He is learning a new reo.',
      'waka: Which sentence uses meaning 1 of waka?|We paddled the waka home.|Park the waka by the shops.|The waka has a flat tyre.',
    ] },
    { id: 'word-class', ask: '', tip: 'Is the word naming a thing, doing an action, describing, or asking?', lines: [
      'draft: “I will draft my speech tonight.” What kind of word is draft here?|verb|noun',
      'season: “The netball season starts in May.” What kind of word is season here?|noun|verb',
      'sound: “Nana always gives sound advice.” What kind of word is sound here?|adjective|noun',
      'kai: “There is plenty of kai on the table.” What kind of word is kai here?|noun|verb',
      'wai: “Ko wai tō hoa?” asks about a friend. What kind of word is wai here?|question word|noun',
    ] },
    { id: 'swap-in', ask: '', tip: 'Swap the word for each choice and see if the sentence still makes sense.', lines: [
      'draft: “My draft still had no ending.” Which words could take the place of draft?|rough version|finished book|group of animals',
      'current: “Who is the current captain?” Which words mean the same as current here?|the one now|the fastest one|the first one ever',
      'pitch: “It is too windy to pitch it here,” said the camper. What does pitch mean?|put up|throw|play on',
      'sound: “The old boat is still sound.” Which words mean the same as sound here?|in good condition|easy to hear|out at sea',
      'waka: “Our waka broke down on the motorway.” What is waka most likely here?|a van|a canoe|an aeroplane',
    ] },
    { id: 'te-reo', ask: '', tip: 'Use the English words around it, or the example in the entry, to help.', lines: [
      'kai: “Kei te kai a Mere.” What is Mere doing?|eating|cooking|buying food',
      'ra: “It is only seven rā until camp.” What is being counted?|days|suns|sails',
      'reo: “Tongan is the reo that we speak at home.” What does reo mean here?|language|voice|radio',
      'waka: Which of these could be called a waka?|a school bus|a bus stop|a bus driver',
      'wai: “He makariri te wai.” What is this sentence about?|water|a person|the weather',
    ] },
    { id: 'phrases', ask: '', tip: 'A phrase can have its own meaning, so look near the end of the entry.', lines: [
      'season: “Plums are out of season in July.” What does this tell you?|It’s the wrong time for them.|They need more salt.|They taste best that month.',
      'sound: “Tavita was sound asleep by seven.” How was Tavita sleeping?|deeply|noisily|beside the sea',
      'kai: What would you most likely do in a wharekai?|have a meal|catch a bus|borrow a book',
      'ra: “Today is Koro’s rā whānau.” What might you bring?|a present|a sun hat|a boat sail',
      'reo: “I heard it on the reo irirangi.” Where did the news come from?|the radio|a language class|a choir',
    ] },
    { id: 'entry-parts', ask: '', tip: 'Every part of an entry has a job. Ask what it helps you to do.', lines: [
      'current: Why does the entry mention a currant?|The words are easily mixed up.|The words mean the same thing.|One word comes from the other.',
      'kai: What do the labels “(verb)” and “(noun)” tell you about kai?|the job it does in a sentence|which language it comes from|how to say it aloud',
      'reo: What are the last two lines of this entry for?|to show the word in phrases|to add two new spellings|to name people who speak it',
      'waka: In meaning 2, what does “such as” tell you?|Other vehicles count too.|Only those three count.|Those three are canoes.',
      'wai: Why is “Ko wai ia” in this entry?|to show the word in use|to give a third meaning|to show how it is spelled',
    ] },
    { id: 'not-this-one', ask: '', tip: 'Test the sentences one at a time and look for the one that breaks the rule.', lines: [
      'draft: Which sentence does not use meaning 1 of draft?|They drafted the ewes.|This draft is very messy.|Read me your draft.',
      'pitch: Which sentence uses a meaning that is not in this entry?|He made a sales pitch.|Pitch it over the plate.|The pitch needs mowing.',
      'season: Which sentence does not use meaning 1 of season?|Rugby season is over.|Autumn is a cool season.|Which season is the wettest?',
      'ra: Which sentence does not use meaning 2 of rā?|The rā was hot on my back.|It rained for three rā.|I walk to school every rā.',
      'wai: Which sentence does not use meaning 1 of wai?|Ko wai tō ingoa?|The wai is too deep here.|Fill the jug with wai.',
    ] },
  ],
};
