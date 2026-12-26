import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which beginning fits?' } satisfies Partial<BankType>;

export const PREFIX_Y5: BankSkill = {
  id: 'prefix-y5',
  help: { title: 'A beginning changes what the word means', steps: ['semi- means half and sub- means under.', 'mis- means wrongly, multi- means many and pre- means before.'] },
  types: [
    { id: 'semi', ...FITS, tip: 'Which beginning is about half, or partly?', lines: [
      'Half a circle is a __circle.|semi|sub|pre',
      'The game just before the final is a __-final.|semi|sub|mis',
      'A __-precious stone is pretty but not rare.|semi|sub|multi',
      'We sat in the __-darkness of the cave.|semi|mis|multi',
      'A __-detached house shares one wall.|semi|sub|multi',
      'A __colon looks like a dot over a comma.|semi|mis|multi',
    ] },
    { id: 'sub', ...FITS, tip: 'Which beginning is about being under or below?', lines: [
      'A ship that goes under water is a __marine.|sub|multi|mis',
      'We used the __way to walk under the road.|sub|semi|pre',
      'On the icy peak it was __-zero.|sub|semi|pre',
      'The __soil is under the top layer of soil.|sub|mis|multi',
      'The diver will __merge under the waves.|sub|mis|pre',
      'A small heading under the title is a __heading.|sub|semi|multi',
    ] },
    { id: 'mis', ...FITS, tip: 'Is something being done wrongly or badly?', lines: [
      'To spell a word wrong is to __spell it.|mis|pre|semi',
      'If you __count, you get the wrong total.|mis|sub|semi',
      'Did you __hear me? I said cat, not hat.|mis|sub|multi',
      'It is easy to __read a tiny map.|mis|sub|semi',
      'Please don’t __behave at the pool.|mis|sub|multi',
      'The __leading sign sent us the wrong way.|mis|multi|semi',
    ] },
    { id: 'multi', ...FITS, tip: 'Is there more than one, or lots of something?', lines: [
      'A __coloured kite has many colours.|multi|semi|sub',
      'A car park with many floors is __storey.|multi|semi|mis',
      'A __cultural day shares many cultures.|multi|sub|mis',
      'A __millionaire has many millions.|multi|semi|mis',
      'A __-tool can do lots of different jobs.|multi|sub|mis',
      'To __task is to do many jobs at once.|multi|mis|sub',
    ] },
    { id: 'pre', ...FITS, tip: 'Does something happen ahead of time?', lines: [
      'Please __heat the oven before you bake.|pre|sub|semi',
      'We saw a __view before the film came out.|pre|sub|mis',
      'A __school is for children before they turn five.|pre|sub|mis',
      'Dinosaurs lived in __historic times.|pre|sub|mis',
      'You can __pay for the trip before you go.|pre|sub|semi',
      'We took __made sandwiches to the picnic.|pre|sub|multi',
    ] },
    { id: 'means', ask: '', tip: 'Think of a word you know with this beginning, like submarine.', lines: [
      'What does the beginning semi- mean?|half|under|many',
      'What does the beginning sub- mean?|under|half|before',
      'What does the beginning mis- mean?|wrongly|before|half',
      'What does the beginning multi- mean?|many|half|under',
      'What does the beginning pre- mean?|before|after|wrongly',
    ] },
    { id: 'word-means', ask: '', tip: 'Look at the beginning first, then the rest of the word.', lines: [
      '“Preheat the oven.” What does preheat mean?|heat before|heat wrongly|heat below',
      '“I misheard you.” What does misheard mean?|heard wrongly|heard before|heard half',
      '“A multicoloured hat.” What does multicoloured mean?|many colours|one colour|no colour',
      '“Sit in a semicircle.” What does semicircle mean?|half a circle|a full circle|many circles',
      '“Subzero weather.” What does subzero mean?|below zero|above zero|exactly zero',
      '“We had a preview.” What does preview mean?|an early look|a wrong look|a second look',
    ] },
    { id: 'which-word', ask: '', tip: 'Pick the beginning that matches the meaning, then check the whole word.', lines: [
      'Which word means “to count wrongly”?|miscount|recount|discount',
      'Which word means “a look before others see it”?|preview|review|overview',
      'Which word means “a boat that travels under the sea”?|submarine|seaplane|speedboat',
      'Which word means “half of a circle”?|semicircle|circus|circuit',
      'Which word means “to behave badly”?|misbehave|behave|belong',
      'Which word means “to heat before cooking”?|preheat|reheat|overheat',
    ] },
  ],
};
