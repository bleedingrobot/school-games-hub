import type { BankSkill } from '../bank';

/** RS.Y8.CMP.VOC.P2: Roots in unfamiliar words */
export const ROOTS_Y8: BankSkill = {
  id: 'roots-y8',
  help: { title: 'Use a root to unlock a new word', steps: ['Look for a root or word part you know.', 'Join its meaning to the other parts.', 'A few words only look like they have the root, so check the meaning.'] },
  types: [
    { id: 'find-root', ask: '', tip: 'The root’s letters and its meaning must both fit.', lines: [
      'Aud means hear. Which word has this root?|audience|autumn|author',
      'Cred means believe. Which word has this root?|incredible|crowded|sacred',
      'Chron means time. Which word has this root?|chronic|chrome|crown',
      'Mort means death. Which word has this root?|mortal|mortar|more',
      'Ben means good. Which word has this root?|benefit|bent|bench',
    ] },
    { id: 'hear-see', ask: '', tip: 'Put the root’s meaning into the word.', lines: [
      'Aud means hear. What does “audible” mean?|able to be heard|able to be read|very brave',
      'Vis means see. What does “envision” mean?|see in your mind|hear from afar|lose your sight',
      'Phon means sound. What is a symphony?|music with sounds together|a shared meal|a phone call',
      'Spec means look. What does “introspective” mean?|looking inside yourself|looking at others|looking for a fight',
      'Voc means call or voice. What does “vocal” mean?|using the voice|using the hands|using the eyes',
    ] },
    { id: 'move', ask: '', tip: 'These roots are about moving, pulling and turning.', lines: [
      'Tract means pull. What does “extract” mean?|pull out|push in|turn around',
      'Vert means turn. What does “invert” mean?|turn upside down|make bigger|pull apart',
      'Mot means move. What does “demotion” mean?|a move down|a move up|no movement',
      'Grad means step. What does “gradual” mean?|step by step|all at once|by mistake',
      'Fract means break. What is a fracture?|a break|a bandage|a pull',
    ] },
    { id: 'belief-mind', ask: '', tip: 'These roots are about thinking and believing.', lines: [
      'Cred means believe. What does “credible” mean?|able to be believed|full of money|hard to spell',
      'Cogn means know. What does “recognise” mean?|know from before|forget|introduce',
      'Phil means love, and biblio means book. What does a bibliophile love?|books|birds|maps',
      'Phobia means fear. What does someone with claustrophobia fear?|small closed spaces|loud music|spiders',
      'Sci means know. What does “conscious” mean?|awake and aware|fast asleep|very clever',
    ] },
    { id: 'people', ask: '', tip: 'These roots are about people and ruling.', lines: [
      'Dem means people, and cracy means rule. What is a democracy?|rule by the people|rule by one king|rule by the army',
      'Mono means one, and arch means rule. What is a monarch?|a single ruler|a group of rulers|a voter',
      'Anthrop means human. What does anthropology study?|humans|ants|music',
      'Popul means people. What does “populous” mean?|having many people|well liked by one|empty',
      'Civ means citizen. What is a civilian?|a person not in the army|a soldier|a city wall',
    ] },
    { id: 'against-with', ask: '', tip: 'The beginning tells you how the parts join.', lines: [
      'Co means together. What does “coexist” mean?|live at the same time|live alone|stop living',
      'Syn means together. What does “synchronise” mean?|make happen at the same time|make louder|take apart',
      'Counter means against. What does “counteract” mean?|work against|count again|act the same',
      'Pro means forward. What does “progress” mean?|move forward|move back|stand still',
      'Ex means out. What does “exclude” mean?|keep out|let in|explain',
    ] },
    { id: 'size', ask: '', tip: 'These roots tell you how big, how many or how much.', lines: [
      'Omni means all. What does an omnivore eat?|plants and meat|only plants|only meat',
      'Poly means many, and gon means angle. What is a polygon?|a shape with many angles|a shape with no angles|a missing parrot',
      'Magn means great. What does “magnify” mean?|make look bigger|make look smaller|make colder',
      'Equ means equal. What does “equidistant” mean?|the same distance away|far from water|very close',
      'Semi means half or partly. What is a semi-permanent mark like?|It lasts a while, not forever.|It never fades.|It cannot be seen.',
    ] },
    { id: 'in-context', ask: '', tip: 'Find a root you know, then check it with the sentence.', lines: [
      '“The benevolent queen fed the poor.” Bene means good. What was she like?|kind|cruel|greedy',
      '“It was an anachronism: a watch in ancient Rome.” Chron means time. What is wrong?|It is from the wrong time.|It is broken.|It is too big.',
      '“The subterranean river was cold.” Terr means land. Where was the river?|under the ground|on a hill|in the sky',
      '“He was loquacious and talked all night.” Loqu means speak. What was he like?|talkative|sleepy|shy',
      '“The verdict was guilty.” Ver means true, and dict means say. What is a verdict?|a decision in court|a prison|a crime',
    ] },
  ],
};
