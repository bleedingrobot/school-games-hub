import type { BankSkill } from '../bank';

/** RS.Y8.CMP.VOC.P4: Dictionary meanings, harder words */
export const DICTIONARY_Y8: BankSkill = {
  id: 'dictionary-y8',
  help: { title: 'Choosing the right meaning', steps: ['Read every numbered meaning, not just the first.', 'Try each one in the sentence.', 'Check the label: is the word a thing or an action there?'] },
  texts: {
    sanction: 'sanction ¶ 1. (verb) to give official permission for something. ¶ 2. (noun) a penalty for breaking a rule. ¶ From a club newsletter: The committee has agreed to sanction the winter tramp. Walkers who leave the marked track will face a sanction, which last year meant washing every pot in the hut.',
    hoki: 'hoki ¶ 1. (verb) to return, to go back. ¶ 2. (particle) also, too. ¶ 3. (noun) a silvery fish that lives in deep sea water. ¶ Note on the fridge: Kua hoki a Pāpā ki te mahi, so he can’t cook tonight. There is some hoki for tea. Put the oven on at five.',
    temper: 'temper ¶ 1. (noun) how calm or angry a person is. ¶ 2. (verb) to make something less strong or harsh. ¶ 3. (verb) to make metal tough by heating and cooling it. ¶ From a story: Grandad worked at the forge, and he could temper a blade better than anyone. He was strict about safety, but he would always temper a telling-off with a biscuit.',
    macron: 'keke (noun) cake. ¶ kēkē (noun) armpit. ¶ matua (noun) father; uncle. ¶ mātua (noun) parents. ¶ From a school newsletter: Our gala sign said “Kēkē: $2 a slice”. We sold out by noon, but the kaiako could not stop laughing. Ngā mihi to all the mātua who baked.',
    yield: 'yield ¶ 1. (verb) to produce a crop or a result. ¶ 2. (verb) to give way. ¶ 3. (noun) the amount that is produced. ¶ From an orchard report: The old trees yield small but tasty apples. This year’s yield was four tonnes, even though our fence had to yield to a very hungry bull.',
    tau: 'tau ¶ 1. (noun) a year. ¶ 2. (noun) a number. ¶ 3. (verb) to land, to come to rest. ¶ From a picture book: I whānau mai a Moana i te tau 2019. (Moana was born then.) ¶ Kua tau te manu ki runga i te rākau. Moana kept very still, so that it would not fly away.',
    abstract: 'abstract ¶ 1. (adjective) about ideas, not things you can touch. ¶ 2. (adjective) of art: made of shapes and colours, not showing real things. ¶ 3. (noun) a short summary of a report. ¶ Science fair advice: Judges read the abstract first, so make it clear. “Happiness” is too abstract to weigh, so test something you can count.',
    draft: 'draft ¶ 1. (noun) a first, rough version of a piece of writing. ¶ 2. (verb) to write a first version. ¶ 3. (verb) on a farm: to sort animals into groups. ¶ Ana’s diary: Got up at six to help Mum draft the ewes. Then I sat down to draft my speech about it. The first draft had mud on it.',
  },
  types: [
    { id: 'meaning-in-the-passage', ask: '', tip: 'Find the words in the passage, then try each meaning there.', lines: [
      'sanction: In “sanction the winter tramp”, which meaning is it?|meaning 1|meaning 2',
      'hoki: In “some hoki for tea”, which meaning is it?|meaning 3|meaning 1|meaning 2',
      'temper: In “temper a telling-off”, which meaning is it?|meaning 2|meaning 1|meaning 3',
      'yield: In “This year’s yield”, which meaning is it?|meaning 3|meaning 1|meaning 2',
      'draft: In “draft the ewes”, which meaning is it?|meaning 3|meaning 1|meaning 2',
    ] },
    { id: 'meaning-in-a-new-sentence', ask: '', tip: 'Use the clues around the word in the new sentence.', lines: [
      'macron: “My mum and dad came to help.” Which word from the entries fits them?|mātua|matua|kēkē',
      'tau: The pilot smiles. “Kua tau te waka rererangi.” (The plane.) Which meaning fits?|meaning 3|meaning 1|meaning 2',
      'abstract: “Her abstract painting is all red squares.” Which meaning fits?|meaning 2|meaning 1|meaning 3',
      'sanction: “The sanction was a one-match ban.” Which meaning fits?|meaning 2|meaning 1',
      'hoki: “Kei te hoki au ki te kāinga.” (I’m off home.) Which meaning fits?|meaning 1|meaning 2|meaning 3',
    ] },
    { id: 'find-the-sentence', ask: '', tip: 'Read the meaning first, then test it in each choice.', lines: [
      'temper: Which sentence uses meaning 1?|Aroha lost her temper.|They temper steel in the shed.|Temper your hopes a little.',
      'macron: What should the gala sign have said?|Keke: $2 a slice|Mātua: $2 a slice|Matua: $2 a slice',
      'yield: Which sentence uses meaning 2?|The gate began to yield.|The yield was very high.|These vines yield grapes.',
      'tau: Which English sentence has the idea of meaning 2 in it?|Eight is a lucky number.|It has been a long year.|The duck came down to land.',
      'draft: Which sentence uses meaning 2?|I’ll draft a letter tonight.|My draft was a real mess.|We draft the calves in March.',
    ] },
    { id: 'swap-the-word', ask: '', tip: 'The swap must keep the sense of the sentence.', lines: [
      'sanction: Which word could replace “sanction” in “face a sanction”?|punishment|permission|committee',
      'macron: What did the gala sign really say was for sale?|armpit|cake|parents',
      'yield: Which words could replace “yield to” in the part about the bull?|give way to|grow food for|be sold to',
      'abstract: In the advice, what does “too abstract to weigh” tell us about happiness?|It isn’t a solid thing|It is only a short report|It is a colourful picture',
      'draft: Which word could replace “draft” in “draft the ewes”?|sort|feed|write',
    ] },
    { id: 'reading-the-entry', ask: '', tip: 'Labels and spelling marks in an entry carry information.', lines: [
      'macron: What do these entries show about macrons?|They can change the meaning|They are only for decoration|They always show more than one',
      'tau: What kind of word is “tau” in the sentence about the manu?|a verb|a noun',
      'abstract: In “read the abstract first”, what kind of word is it?|a noun|an adjective',
      'temper: What does the label “(verb)” tell you about meanings 2 and 3?|They are actions|They are feelings|They are names of tools',
      'hoki: Which meaning names something you could hold?|meaning 3|meaning 1|meaning 2',
    ] },
    { id: 'what-it-tells-us', ask: '', tip: 'Put the right meaning in, then picture what is going on.', lines: [
      'temper: What did Grandad do when he told people off?|He softened it with a treat|He got angrier as he spoke|He made them work the forge',
      'yield: What happened to the orchard’s fence?|It gave way|It was replaced|It grew over',
      'tau: In the second sentence, what has the bird done?|settled in a tree|turned one year old|hatched from an egg',
      'abstract: What do the judges read first?|a short summary|the whole report|the list of results',
      'draft: Which thing had mud on it?|a rough version of a speech|a sheep that Ana had sorted|a diary from the farm',
    ] },
    { id: 'fix-the-mix-up', ask: '', tip: 'Someone has used the wrong meaning. Find the one that fits.', lines: [
      'sanction: Kit thinks walkers who “face a sanction” get a reward. What do they get?|a job as a penalty|a place on the committee|permission to leave the track',
      'hoki: Jo sees “Kua hoki a Pāpā” and thinks of fish. What has Dad really done?|gone back to work|cooked the tea|gone out fishing',
      'temper: Lee thinks “temper a blade” means getting cross with it. What does it mean?|to make it tough|to make it blunt|to put it away',
      'abstract: Max painted squares when asked for “the abstract”. What was wanted?|a few clear sentences|a brighter painting|something to count',
      'tau: Ali thinks “i te tau 2019” is about landing. What does “tau” mean there?|year|tree|bird',
    ] },
    { id: 'turn-it-round', ask: '', tip: 'Be sure of the meaning first, then turn it round.', lines: [
      'sanction: Which word is the opposite of “sanction”, meaning 1?|forbid|allow|agree',
      'hoki: Which is the opposite of “hoki”, meaning 1?|to set out|to come home|to join in',
      'macron: How do you turn “father” into “parents” in these entries?|add a macron to matua|add two macrons to keke|take the macrons off kēkē',
      'yield: Which is the opposite of “yield”, meaning 2?|to hold firm|to grow well|to give in',
      'draft: Which is the opposite of “draft”, meaning 3?|to mix the animals up|to sort the animals by age|to write a final copy',
    ] },
  ],
};
