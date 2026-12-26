import type { BankSkill } from '../bank';

/** RS.Y4.CMP.TXT.K7: Contents, index and glossary */
export const FIND_IN_BOOK: BankSkill = {
  id: 'find-in-book',
  help: { title: 'Finding things in a book', steps: ['The contents page at the front lists the parts in page order.', 'The index at the back lists topics in ABC order.', 'The glossary tells what words mean.'] },
  types: [
    { id: 'which-part', ask: '', tip: 'Think what each part of a book is for.', lines: [
      'You want to know what a hard word means. Where in the book do you look?|the glossary|the cover|the contents page',
      'You want every page that mentions eels. Where do you look?|the index|the title page|the glossary',
      'You want to see what chapters a book has. Where do you look?|the contents page|the glossary|the back cover',
      'You want to know who wrote the book. Where do you look first?|the front cover|the glossary|the index',
      'You want to find where chapter three starts. Where do you look?|the contents page|the glossary|the last page',
    ] },
    { id: 'part-job', ask: '', tip: 'Picture that part of a book you have read.', lines: [
      'What does a glossary do?|tells what words mean|lists the chapters|shows who drew the art',
      'What does an index help you do?|find pages about a topic|learn who printed it|pick a book cover',
      'What does a contents page show?|where each part starts|what hard words mean|every page with one word',
      'What is a heading for?|to say what a part is about|to number the pages|to explain one hard word',
      'What does a sub-heading do?|names a smaller part|names the whole book|lists words in ABC order',
    ] },
    { id: 'read-contents', ask: '', tip: 'Match the topic to the number beside it.', lines: [
      'Contents: Eggs 3, Chicks 8, Food 12. On which page does Chicks start?|8|3|12',
      'Contents: Rivers 4, Lakes 11, Seas 19. Where do you turn for lakes?|page 11|page 4|page 19',
      'Contents: Seeds 2, Roots 7, Leaves 15. Which part starts on page 7?|Roots|Seeds|Leaves',
      'Contents: Sun 5, Moon 9, Stars 14. Which part comes last in the book?|Stars|Moon|Sun',
      'Contents: Ants 6, Bees 13, Wasps 21. On which page does the Ants part end?|12|13|6',
    ] },
    { id: 'read-index', ask: '', tip: 'A comma means more pages. The word “to” means a run of pages.', lines: [
      'Index: kiwi 4, 9. moa 7. Which pages tell about kiwi?|4 and 9|7 only|4 to 9',
      'Index: coral 12 to 15. crab 20. How many pages are about coral?|four|two|fifteen',
      'Index: flax 3, 18. fern 10. Which page tells about fern?|10|3|18',
      'Index: tuna 6. weka 2, 11, 30. Which word is on the most pages?|weka|tuna|both the same',
      'Index: snow 8. storm 5, 16. You are on page 16. What are you reading about?|storms|snow|sun',
    ] },
    { id: 'abc-order', ask: '', tip: 'Say the alphabet and check the first letters.', lines: [
      'Which word comes first in a glossary?|beak|claw|feather',
      'Which word comes last in an index?|wētā|kauri|pipi',
      'Which word goes between “lava” and “rock”?|magma|ash|volcano',
      'In a glossary, which word comes just after “seed”?|stem|petal|root',
      'Which word would be listed before “shark” in an index?|seal|squid|whale',
    ] },
    { id: 'pick-heading', ask: '', tip: 'Choose the heading that covers the question.', lines: [
      'A penguin book has headings. Where would you learn what penguins eat?|Food|Homes|Chicks',
      'A book is about bikes. Where would you learn to fix a flat tyre?|Repairs|History|Racing',
      'A book is about the marae. Where would you read about hāngī?|Food|Buildings|Songs',
      'A book is about space. Where would you read how big Mars is?|Planets|Rockets|Astronauts',
      'A garden book has headings. Where would you read about snails?|Pests|Tools|Watering',
    ] },
    { id: 'pick-subheading', ask: '', tip: 'A sub-heading must belong to the bigger heading.', lines: [
      'A chapter is called Bees. Which sub-heading fits under it?|Making honey|Growing wheat|Building roads',
      'The heading is Sea Animals. Which sub-heading fits under it?|Octopus|Tractor|Mountain',
      'The heading is Keeping Fit. Which sub-heading fits under it?|Stretching|Baking bread|Painting walls',
      'A chapter is called Weather. Which sub-heading fits under it?|Why it rains|How cows eat|Making a kite',
      'The heading is Our School Garden. Which sub-heading fits?|Planting kūmara|Feeding sharks|Riding the bus',
    ] },
    { id: 'key-word', ask: 'Which word should you look up in the index?', tip: 'Pick the word that names the topic.', lines: [
      'You want to know how kea make nests.|kea|want|how',
      'You want to know why volcanoes erupt.|volcanoes|why|know',
      'You want to read about how glass is made.|glass|read|made',
      'You want to know what tuatara like to eat.|tuatara|like|what',
      'You want to know when the first trains ran.|trains|first|when',
    ] },
  ],
};
