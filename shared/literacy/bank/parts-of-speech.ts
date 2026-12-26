import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Name the part of speech */
export const PARTS_OF_SPEECH: BankSkill = {
  id: 'parts-of-speech',
  help: { title: 'What job does the word do?', steps: ['Names: noun. Stands in for a noun: pronoun. Does or is: verb.', 'Describes a noun: adjective. Adds to a verb or an adjective: adverb.', 'Joins: conjunction. Shows where or when before a noun: preposition.'] },
  types: [
    { id: 'noun', ask: 'Which word is a noun?', tip: 'Which word names a person, a place, a thing or an idea?', lines: [
      '“They quickly ate the spicy noodles.”|noodles|spicy|quickly',
      '“Her great courage surprised us.”|courage|great|surprised',
      '“We slowly climbed the steep track.”|track|steep|climbed',
      '“The dentist was very gentle.”|dentist|gentle|very',
      '“It rained during our long journey.”|journey|long|during',
    ], whys: [
      '“noodles” names a thing. “spicy” describes it.',
      '“courage” names an idea.',
      '“track” names a thing. “steep” describes it.',
      '“dentist” names a person.',
      '“journey” names a thing. “long” describes it.',
    ] },
    { id: 'verb', ask: 'Which word is a verb?', tip: 'Which word tells what someone does or is?', lines: [
      '“The hungry gulls stole my lunch.”|stole|hungry|lunch',
      '“Their new puppy seems nervous.”|seems|new|nervous',
      '“Suddenly the lights went out.”|went|Suddenly|lights',
      '“Our old neighbour grows huge pumpkins.”|grows|huge|neighbour',
      '“The answers were under the flap.”|were|under|answers',
    ], whys: [
      '“stole” tells what the gulls did.',
      '“seems” is a verb like “is”. It joins the puppy to “nervous”.',
      '“went” tells what the lights did.',
      '“grows” tells what the neighbour does.',
      '“were” is a being verb.',
    ] },
    { id: 'adjective', ask: 'Which word is an adjective?', tip: 'Which word describes a noun?', lines: [
      '“The shy tuatara slowly hid.”|shy|slowly|hid',
      '“She calmly opened the ancient chest.”|ancient|calmly|chest',
      '“The waves were enormous yesterday.”|enormous|waves|yesterday',
      '“He never eats bitter olives.”|bitter|never|olives',
      '“A curious seal followed our boat.”|curious|seal|followed',
    ], whys: [
      '“shy” describes the tuatara. “slowly” tells how it hid.',
      '“ancient” describes the chest.',
      '“enormous” describes the waves.',
      '“bitter” describes the olives.',
      '“curious” describes the seal.',
    ] },
    { id: 'adverb', ask: 'Which word is an adverb?', tip: 'Which word tells how, when, where or how much?', lines: [
      '“The tired runner finally stopped.”|finally|tired|stopped',
      '“A lovely song played softly.”|softly|lovely|song',
      '“We searched everywhere for the small key.”|everywhere|small|searched',
      '“That is an extremely tall crane.”|extremely|tall|crane',
      '“My friendly cat always greets me.”|always|friendly|greets',
    ], whys: [
      '“finally” tells when the runner stopped.',
      '“softly” tells how it played. “lovely” describes the song.',
      '“everywhere” tells where we searched.',
      '“extremely” tells how tall.',
      '“always” tells how often. “friendly” describes the cat.',
    ] },
    { id: 'pronoun', ask: 'Which word is a pronoun?', tip: 'Which word stands in for a noun?', lines: [
      '“Nan baked bread, and we ate it.”|it|and|bread',
      '“They crept past the guard.”|They|past|guard',
      '“The coach gave him a medal.”|him|gave|medal',
      '“If you ask, Leo will help.”|you|If|help',
      '“The blue tent is ours.”|ours|blue|tent',
    ], whys: [
      '“it” stands in for the bread.',
      '“They” stands in for the people who crept.',
      '“him” stands in for a person.',
      '“you” stands in for the person being spoken to.',
      '“ours” stands in for our tent.',
    ] },
    { id: 'preposition', ask: 'Which word is a preposition?', tip: 'Which word comes before a noun and shows where or when?', lines: [
      '“The shy tuatara hid under a log.”|under|shy|hid',
      '“We often fish from the old wharf.”|from|often|old',
      '“She read quietly until dinner.”|until|quietly|read',
      '“A rope hung between two trees.”|between|hung|two',
      '“They walked slowly along the beach.”|along|slowly|walked',
    ], whys: [
      '“under” shows where, and leads to the noun “log”.',
      '“from” shows where, and leads to the noun “wharf”.',
      '“until” shows when, and leads to the noun “dinner”.',
      '“between” shows where, and leads to the noun “trees”.',
      '“along” shows where, and leads to the noun “beach”.',
    ] },
    { id: 'conjunction', ask: 'Which word is a conjunction?', tip: 'Which word joins two words or two ideas?', lines: [
      '“The lake was icy, but she dived in.”|but|icy|in',
      '“I will wait here while you pay.”|while|here|pay',
      '“Although he was nervous, Max sang.”|Although|nervous|sang',
      '“Bring a hat or a scarf with you.”|or|with|scarf',
      '“We hurried because the tide was rising.”|because|hurried|tide',
    ], whys: [
      '“but” joins the two ideas.',
      '“while” joins the two ideas and shows the time.',
      '“Although” joins the two ideas.',
      '“or” joins “a hat” and “a scarf”.',
      '“because” joins the hurry to the reason.',
    ] },
    { id: 'name-it', ask: '', tip: 'Find what the word does in this sentence.', lines: [
      '“Nan baked bread, and we ate it.” What part of speech is “and”?|a conjunction|a preposition|an adverb',
      '“They crept past the guard.” What part of speech is “past”?|a preposition|a pronoun|an adjective',
      '“The view was spectacular.” What part of speech is “spectacular”?|an adjective|an adverb|a noun',
      '“Her patience ran out.” What part of speech is “patience”?|a noun|an adjective|a pronoun',
      '“The bus nearly left without us.” What part of speech is “us”?|a pronoun|a preposition|a noun',
    ], whys: [
      '“and” joins the two ideas.',
      '“past” shows where they crept, and leads to the noun “guard”.',
      '“spectacular” describes the view.',
      '“patience” names a quality.',
      '“us” stands in for the people waiting.',
    ] },
  ],
};
