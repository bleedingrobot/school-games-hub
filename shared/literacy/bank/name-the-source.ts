import type { BankSkill } from './bank';

/** NZC English 2026 p. 82: Say where it came from */
export const NAME_THE_SOURCE: BankSkill = {
  id: 'name-the-source',
  help: { title: 'Give credit to the maker', steps: ['Say who made it and where you found it.', 'Creative Commons work can be used if you follow its rules.', 'Note the source as soon as you find it.'] },
  types: [
    { id: 'must-add', ask: '', tip: 'Think about who did the work.', lines: [
      'A photo is Creative Commons. What must you add?|who made it|what it cost|how old you are',
      'You use a song with a CC BY licence. What must you add?|the name of its maker|the price of the song|the date you found it',
      'You copy one sentence from a website. What do you add?|where it came from|your own name under it|nothing, it is only one line',
      'You use a friend’s drawing in your poster. What is fair?|name your friend|sign your own name|leave the name off',
      'You quote a book in your report. What should you note?|the book and its author|the shop that sold it|the number of pages',
    ], whys: [
      'A Creative Commons licence usually asks you to name the maker.',
      'BY means you must name who made the song.',
      'Even one copied sentence needs its source named.',
      'Your friend drew it, so your friend gets the credit.',
      'The book and author show where the words came from.',
    ] },
    { id: 'why', ask: '', tip: 'Think about the reader and the maker.', lines: [
      'Why list the websites you used?|so readers can check them|to show you are fast|to make it longer',
      'Why name the person who took a photo?|the work is theirs|it fills the space|it makes it brighter',
      'Why write down a source as soon as you find it?|so you do not lose it|so the fact comes true|so you can skip reading',
      'Why check the licence before using a picture?|to learn what is allowed|to find out its size|to make it load faster',
      'Why put quote marks around copied words?|to show they are not yours|to make them sound louder|to show they are wrong',
    ], whys: [
      'With your list, readers can look and see if the facts are right.',
      'The photo is their work, so they should get the credit.',
      'Later it is easy to forget or lose where you found it.',
      'The licence says what you can and cannot do with the picture.',
      'Quote marks show that someone else wrote those words.',
    ] },
    { id: 'best-credit', ask: 'Which credit is best?', tip: 'A good credit lets someone find the maker and the work.', lines: [
      'For a photo of a beach:|Photo by Hana Reid, CC BY|A really lovely photo|Found it on the internet',
      'For a drum track:|Music by Sione Vai, CC BY|Music from a website|Drums, very loud',
      'For a map of a walking track:|Map by Priya Nair, CC BY|A map of the track|Map copied by me',
      'For a drawing of a wētā:|Art by Leo Grant, CC BY|Art of a wētā, cool|Picture from a search',
      'For a video of a waterfall:|Video by Mia Tahu, CC BY|Waterfall video, free|Video I saw online',
    ], why: 'It names the maker, the kind of work and the licence, so others can check.' },
    { id: 'missing', ask: 'What is missing from this credit?', tip: 'Check for the maker, the title and the licence.', lines: [
      '“Sunrise” photo, CC BY|who made it|the title|the licence',
      'Photo by Ben Cole, CC BY|the title|who made it|the licence',
      '“Night Rain” song by Aroha Pene|the licence|who made it|the title',
      '“Old Wharf” drawing, CC BY|who made it|the licence|the title',
      'Map by Tama Ruru, CC BY|the title|the licence|who made it',
    ], whys: [
      'It gives the title and licence, but no name of a person.',
      'It has a maker and licence, but no name for the photo.',
      'It has a title and maker, but nothing like CC BY.',
      'No person is named as the one who drew it.',
      'It has a maker and licence, but the map has no title.',
    ] },
    { id: 'letters', ask: '', tip: 'The letters stand for BY, NonCommercial, NoDerivatives and ShareAlike. Think what each one asks.', lines: [
      'In a Creative Commons licence, what does BY ask you to do?|name the maker|pay the maker|phone the maker',
      'In a Creative Commons licence, what does NC mean?|not for making money|no copies at all|no credit needed',
      'In a Creative Commons licence, what does ND mean?|share no changed copies|share it with nobody|name nobody at all',
      'In a Creative Commons licence, what does SA ask of changed work?|share it the same way|keep it to yourself|sell it for a high price',
      'Which letters in a licence tell you to name the maker?|BY|NC|SA',
    ], whys: [
      'BY means the work is by someone, and you must say who.',
      'NC means NonCommercial, and commercial is about making money.',
      'ND means NoDerivatives, so you may not share a changed version.',
      'SA means ShareAlike, so your new work keeps the same licence.',
      'BY is the part that asks you to name the maker.',
    ], clues: [
      'A book cover might say “by” and then a person.',
      'A commercial is an ad that tries to get you to buy something.',
      'A derivative is a new thing made by changing an old one.',
      '“Alike” means matching, as in twins who look alike.',
      'Think how a book cover tells you who wrote it.',
    ] },
    { id: 'rule-break', ask: 'Which one breaks the licence?', tip: 'BY means name the maker, NC no making money, ND no changes, SA same licence. Which breaks one?', lines: [
      'A photo says CC BY.|using it with no name|using it with a name|printing it with a name',
      'A song says CC BY-NC.|selling it for money|playing it with credit|sharing it free with credit',
      'A poster says CC BY-ND.|sharing a changed copy|pinning it up with credit|emailing it with credit',
      'A drawing says CC BY-SA, and you change it.|sharing it under new rules|sharing it under CC BY-SA|naming the first artist',
      'A map says CC BY-NC.|printing copies to sell|using it in homework|giving free copies with credit',
    ], whys: [
      'CC BY asks you to name the maker, so leaving the name off breaks it.',
      'NC means not for making money, and selling it makes money.',
      'ND means you may not share a changed copy.',
      'SA means a changed copy must be shared under the same licence.',
      'NC means you may not sell copies.',
    ], also: { title: 'What the names mean', steps: ['Creative Commons: free licences that say how others may use a work.', 'BY: you must name the maker.', 'NC means NonCommercial: not for making money.', 'ND means NoDerivatives: do not share changed copies.', 'SA means ShareAlike: share your changed version under the same licence.'] } },
    { id: 'may-you', ask: 'May you do this?', tip: 'BY means name the maker, NC no making money, ND no changes, SA same licence. Check the plan.', lines: [
      'Sell T-shirts that show a CC BY-NC picture.|no|yes',
      'Put a CC BY photo in a school report, with the name.|yes|no',
      'Paint over a CC BY-ND photo and post the new version.|no|yes',
      'Play a CC BY song in your video and name the singer.|yes|no',
      'Say a CC BY drawing is your own work.|no|yes',
    ], whys: [
      'NC means not for making money, and selling T-shirts makes money.',
      'CC BY allows this, as long as you name the maker.',
      'ND means you may not share a version you have changed.',
      'Naming the singer does what CC BY asks.',
      'BY means you must name the real maker, so you cannot claim it.',
    ], also: { title: 'What the names mean', steps: ['Creative Commons: free licences that say how others may use a work.', 'BY: you must name the maker.', 'NC means NonCommercial: not for making money.', 'ND means NoDerivatives: do not share changed copies.', 'SA means ShareAlike: share your changed version under the same licence.'] } },
    { id: 'source-note', ask: 'Which note would help most to find it again?', tip: 'Imagine a classmate trying to find the same thing.', lines: [
      'For a fact about glowworms:|the page title and address|the word “internet”|the time of day',
      'For a fact from a library book:|title, author and page|a blue book on a shelf|somewhere near the middle',
      'For a story your koro told you:|his name and the date|a person told me|I heard it somewhere',
      'For a fact from a magazine:|magazine name and issue|it had shiny pages|the one with a fish',
      'For a photo you found online:|maker and web address|it was on a screen|the third one I saw',
    ], whys: [
      'A title and web address lead straight back to the page.',
      'The title, author and page show exactly where the fact is.',
      'The name and date record who told you and when.',
      'The magazine name and issue pick out the exact copy.',
      'The maker and web address show whose it is and where it is.',
    ] },
  ],
};
