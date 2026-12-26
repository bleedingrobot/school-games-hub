import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Change the order for effect */
export const COMBINE_Y6: BankSkill = {
  id: 'combine-y6',
  help: { title: 'Moving a clause changes what the reader notices', steps: ['The start sets the scene.', 'The end is a good place to save the thing that matters most.'] },
  types: [
    { id: 'put-first', ask: '', tip: 'Find the part asked for, then look for it at the very start.', lines: [
      '“We ran home when it rained.” Which one puts the rain first?|When it rained, we ran home.|We ran home in the rain.|We ran when it rained.',
      '“I will help if you ask.” Which one puts the asking first?|If you ask, I will help.|I will help you to ask.|I will ask if you help.',
      '“Leo grinned as he won.” Which one puts the winning first?|As he won, Leo grinned.|Leo grinned and then won.|Leo, grinning, won.',
      '“We stayed in since it was wet.” Which one puts the reason first?|As it was wet, we stayed in.|We stayed in until it was wet.|We stayed in on the wet day.',
      '“We cheered after Mei scored.” Which one puts the score first?|After Mei scored, we cheered.|We cheered after Mei’s goal.|We all cheered for Mei.',
    ], whys: [
      'It opens with “When it rained”, so the rain comes before going home.',
      'It opens with “If you ask”, so the asking comes first.',
      'It opens with “As he won”, so the winning is read first.',
      'It opens with “As it was wet”, so the reason comes first.',
      'It opens with “After Mei scored”, so the score is read first.',
    ] },
    { id: 'save-last', ask: '', tip: 'Look for the sentence that keeps the surprise until the final word.', lines: [
      '“A shark swam under the boat.” Which order saves the shark for last?|Under the boat swam a shark.|A shark was under the boat.|The shark swam underneath.',
      '“A kiwi stepped out of a log.” Which order saves the kiwi for last?|Out of a log stepped a kiwi.|A kiwi came out of a log.|The kiwi left the log behind.',
      '“A gold coin lay in the mud.” Which order saves the coin for last?|In the mud lay a gold coin.|A gold coin was in the mud.|The coin lay there, muddy.',
      '“A huge wave rose behind us.” Which order saves the wave for last?|Behind us rose a huge wave.|A huge wave was behind us.|The wave behind us was huge.',
      '“A tiny gecko sat on my pillow.” Which order saves the gecko for last?|On my pillow sat a tiny gecko.|A tiny gecko was on my pillow.|The gecko on my pillow sat.',
    ], whys: [
      '“shark” is the very last word, so the reader waits to find it.',
      '“kiwi” is the very last word, so the reader waits to find it.',
      '“coin” is the very last word, so the reader waits to find it.',
      '“wave” is the very last word, so the reader waits to find it.',
      '“gecko” is the very last word, so the reader waits to find it.',
    ] },
    { id: 'can-move', ask: 'Which words can move to the front as one chunk?', tip: 'Try each choice at the start. The sentence must still work.', lines: [
      '“We sang as we walked.”|as we walked|sang as we|sang as',
      '“Ana fixed the tyre while I held the bike.”|while I held the bike|the tyre while I|while I held',
      '“Dad lit the barbecue once the rain stopped.”|once the rain stopped|the barbecue once|once the rain',
      '“The seals barked until the boat had gone.”|until the boat had gone|barked until the boat|until the boat',
      '“You may leave when your desk is tidy.”|when your desk is tidy|leave when your desk|when your desk',
    ], whys: [
      '“as we walked” is a whole clause, so it can open the sentence.',
      '“while I held the bike” is a whole clause that tells when.',
      '“once the rain stopped” is a whole clause that tells when.',
      '“until the boat had gone” is a whole clause that stays together.',
      '“when your desk is tidy” is a whole clause that tells when.',
    ] },
    { id: 'noticed-first', ask: 'What does this order make you notice first?', tip: 'Read only the opening words. What do they tell you?', lines: [
      '“Before dawn, the boats set out.”|when it happened|who was on board|why they went',
      '“Deep in the bush, a kākā screeched.”|where it happened|when it happened|how it sounded',
      '“With trembling hands, Ben opened the letter.”|how it was done|what the letter said|where Ben stood',
      '“To save water, we took short showers.”|why it was done|where it was done|when it was done',
      '“Out of breath, the runners crossed the line.”|how the runners felt|how long the race was|where the runners began',
    ], whys: [
      'It opens with “Before dawn”, which tells the time.',
      'It opens with “Deep in the bush”, which tells the place.',
      'It opens with “With trembling hands”, which shows how Ben did it.',
      'It opens with “To save water”, which gives the reason.',
      'It opens with “Out of breath”, which tells how the runners felt.',
    ] },
    { id: 'true-order', ask: 'Which one tells things in the order they happened?', tip: 'Work out what happened first. Watch out: “before” and “after” can tell the later thing first.', lines: [
      '“We swam after we ate.”|We ate, and then we swam.|We swam, and then we ate.|Before we ate, we swam.',
      '“Mia slept when she had read.”|After reading, Mia slept.|Mia slept before reading.|Mia slept, then she read.',
      '“I locked the gate before I left.”|I locked up, then I left.|I left, then I locked up.|After leaving, I locked up.',
      '“Koro smiled once he saw us.”|He saw us, and then smiled.|He smiled, and then saw us.|Before seeing us, he smiled.',
      '“The bell rang after we packed up.”|We packed up, then it rang.|It rang, then we packed up.|Before we packed up, it rang.',
    ], whys: [
      'Eating came first, as “after we ate” shows, and it is told first.',
      'Mia read and then slept, and “After reading” tells it in that order.',
      'The gate was locked before leaving, and that is told first.',
      'Koro saw us first and then smiled, told in that order.',
      'Packing up came first and the bell came after, told in that order.',
    ] },
    { id: 'why-end', ask: '', tip: 'Writers often hold the most interesting thing back.', lines: [
      '“Into the dark cave crept Sione.” Why is the name last?|to make us wait to learn who|to show the cave was small|to ask who went in',
      '“At the bottom of the trunk lay a map.” Why is the map last?|to save the find for the end|to show the trunk was new|to tell us who drew it',
      '“There, on the top step, sat my lost cat.” Why is the cat last?|to build up to a surprise|to describe the steps|to show the cat was leaving',
      '“Through the mist, slowly, came a waka.” Why is “waka” at the end?|to reveal it bit by bit|to show it moved fast|to explain how it was made',
      '“What I wanted more than anything was sleep.” Why is “sleep” last?|to give that word more weight|to show it matters little|to turn it into an order',
    ], whys: [
      'We read about the dark cave first and must wait to learn who crept in.',
      'The map is the exciting find, so it is kept until the end.',
      'The words lead up step by step, so finding the cat is a surprise.',
      'Mist, then “slowly”, then the waka: we see it little by little.',
      'The last word stands out most, so it shows how much sleep was wanted.',
    ] },
    { id: 'action-first', ask: 'Which one opens with an action to hook the reader?', tip: 'Look for a first word that shows someone moving or doing.', lines: [
      'Mei and the ball|Leaping high, Mei caught it.|Mei leapt high to catch it.|High up, Mei caught it.',
      'Tama and the bus|Waving wildly, Tama ran.|Tama ran and waved wildly.|At the stop, Tama waved.',
      'A dog at the beach|Shaking itself, the dog stood.|The dog stood and shook.|The wet dog stood there.',
      'Hana on the stage|Gripping the mic, Hana began.|Hana began, gripping the mic.|On stage, Hana began.',
      'A heron by the creek|Stalking fish, a heron waded.|A heron waded, stalking fish.|By the creek, a heron waded.',
    ], whys: [
      '“Leaping” is an action, and it is the very first word.',
      '“Waving” is an action, and it is the very first word.',
      '“Shaking” is an action, and it is the very first word.',
      '“Gripping” is an action, and it is the very first word.',
      '“Stalking” is an action, and it is the very first word.',
    ] },
    { id: 'best-reorder', ask: 'Which is the clearest new order?', tip: 'The meaning must stay the same, and it should still sound natural.', lines: [
      '“The cat hid when I came.”|When I came, the cat hid.|When the cat hid, I came.|I hid when the cat came.',
      '“We cheered as the yacht won.”|As the yacht won, we cheered.|As we cheered, the yacht sank.|The yacht cheered as we won.',
      '“Nana knits while music plays.”|While music plays, Nana knits.|While Nana plays, music knits.|The music knits for Nana.',
      '“I wore socks because it was icy.”|As it was icy, I wore socks.|As I wore socks, it was icy.|It was icy as socks wore.',
      '“We will swim unless it rains.”|Unless it rains, we will swim.|Unless we swim, it will rain.|It will rain unless we swim.',
    ], whys: [
      'The coming still happens first and the cat still hides. Only the order changed.',
      'The yacht still wins and we still cheer, as before.',
      'Nana still knits and the music still plays, so the meaning is the same.',
      'The ice is still the reason for the socks, so the meaning is the same.',
      'Rain is still the one thing that would stop the swim.',
    ] },
  ],
};
