/**
 * The cats, and the five boss cats with a trick each. They are only after the den's biscuits: bump one enough and it runs home. `hp`: how much
 * bumping. `takes`: hearts the den loses if it gets there. `pay`: bones for sending it home. Tabby to Lion-Cat after Pom Patrol (Mangodude1, MIT).
 */
export const CATS = {
  tabby: { id: 'tabby', name: 'Tabby', hp: 10, speed: 7, takes: 1, pay: 10, size: 1 },
  zoom: { id: 'zoom', name: 'Zoom Cat', say: 'Very fast!', hp: 7, speed: 12, takes: 1, pay: 12, size: 0.95 },
  chonk: { id: 'chonk', name: 'Chonk', say: 'Slow and big.', hp: 60, speed: 4.2, takes: 3, pay: 30, size: 1.6 },
  shadow: { id: 'shadow', name: 'Shadow Cat', say: 'Only Fetch and clever noses can find it.', hp: 14, speed: 8, takes: 2, pay: 18, size: 1.05, hidden: true },
  bubble: { id: 'bubble', name: 'Bubble Cat', say: 'Its bubble soaks up the first 6 bumps, big or small.', hp: 26, speed: 6.4, takes: 2, pay: 20, size: 1.1, bubble: 6 },
  nurse: { id: 'nurse', name: 'Nurse Cat', say: 'Makes the cats around it better.', hp: 34, speed: 6, takes: 2, pay: 26, size: 1.1, heal: 2.4, near: 7 },
  roarsworth: { id: 'roarsworth', name: 'Sir Roarsworth', say: 'Three Tabbies hide in his mane!', hp: 340, speed: 3.6, takes: 10, pay: 200, size: 2.5, boss: true },
  swipe: { id: 'swipe', name: 'Swipe', say: 'He dashes when he is tired.', hp: 460, speed: 5, takes: 10, pay: 220, size: 1.9, boss: true },
  duchess: { id: 'duchess', name: 'Duchess Fluffington', say: 'She makes the cats around her better.', hp: 620, speed: 3.6, takes: 10, pay: 240, size: 2.2, boss: true, heal: 5, near: 10 },
  frostpaw: { id: 'frostpaw', name: 'Frostpaw', say: 'She freezes Poms. Tap a frozen Pom to thaw it!', hp: 760, speed: 3.6, takes: 10, pay: 260, size: 2.3, boss: true, cold: true },
  midnight: { id: 'midnight', name: 'Emperor Midnight', say: 'He vanishes, and calls Shadow Cats!', hp: 980, speed: 3.2, takes: 12, pay: 400, size: 2.6, boss: true },
};
export const BOSSES = ['roarsworth', 'swipe', 'duchess', 'frostpaw', 'midnight'];
/** The Cat Book: every cat in the order they turn up. */
export const BOOK = Object.keys(CATS);
