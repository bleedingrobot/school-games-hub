/**
 * The six villages: where everything stands on the plan (a across 0-400, b down 84-606; world.js `at` turns it upright or
 * lying down), where the cloud can drink ({ b }: everything below b; else an oval), and the still things to draw.
 */
const A = 70, B = 200, C = 325;
export const VILLAGES = {
  seaside: {
    name: 'Seaside Village', sky: ['#6cc5f0', '#d9f3fb'], hills: ['#a6d8a0', '#93cf90'], ground: ['#9ed66a', '#79c456'], path: ['#d9b476', '#f3d79c'], sea: true,
    drink: [{ b: 515 }],
    spots: { snowman: [A, 112], windmill: [C, 112], carrots: [A, 215], washing: [B, 218], nana: [C, 215], barbecue: [A, 328], pond: [B, 330], flowers: [C, 332], pumpkins: [A, 436], hat: [B, 442], icecream: [C, 445], boat: [52, 566] },
    still: [['church', 200, 126], ['tree', 135, 104], ['tree', 20, 150], ['tree', 382, 150], ['house', 72, 300, '#fff1dc', '#e4543f', 54], ['house', 378, 212, '#ffe0c4', '#3f7fd0', 38], ['tree', 22, 340], ['tree', 384, 345], ['tree', 22, 484], ['tree', 386, 488], ['tree', 262, 238]],
  },
  farm: {
    name: 'Buttercup Farm', sky: ['#8fd0f0', '#fff0c4'], hills: ['#c2d873', '#a9cb63'], ground: ['#c0dc62', '#97c84e'], path: ['#c79a5e', '#e6c58c'],
    drink: [{ a: B, c: 332, ra: 60, rb: 46 }],
    spots: { apples: [A, 112], crows: [C, 118], corn: [A, 218], sheep: [B, 220], cow: [C, 218], mud: [A, 332], carrots: [C, 332], pond: [A, 445], washing: [B, 445], bonfire: [C, 445], hat: [118, 556], windmill: [300, 566] },
    still: [['barn', 200, 126], ['tree', 262, 104], ['tree', 384, 160], ['fence', 200, 268], ['lake', 200, 332], ['bale', 268, 392], ['bale', 134, 280], ['tree', 20, 270], ['tree', 384, 285], ['tree', 20, 500], ['tree', 388, 520], ['bale', 222, 520]],
  },
  mountain: {
    name: 'Frosty Peak', sky: ['#7fb6ee', '#eaf5ff'], hills: ['#d6e6f6', '#c0d6ee'], ground: ['#f4faff', '#dcebf6'], path: ['#b9c9da', '#e3d6c4'], snow: true, peaks: true,
    drink: [{ a: C, c: 332, ra: 58, rb: 46 }],
    spots: { ski: [A, 116], kite: [C, 118], yeti: [A, 222], saplings: [B, 218], chimney: [C, 222], snowman: [A, 332], balloon: [B, 332], pond: [A, 445], hat: [B, 445], washing: [C, 445], flowers: [130, 562], bonfire: [290, 562] },
    still: [['lodge', 200, 128], ['pine', 136, 112], ['pine', 262, 116], ['pine', 20, 170], ['pine', 386, 170], ['lake', 325, 332], ['pine', 262, 392], ['pine', 20, 285], ['pine', 386, 395], ['pine', 20, 398], ['pine', 388, 520], ['pine', 24, 540], ['pine', 208, 566]],
  },
  city: {
    name: 'Tram Town', sky: ['#ff9f8a', '#ffe3c2'], hills: ['#e2b6c6', '#cfa3bf'], ground: ['#b8cfae', '#9fc0a0'], path: ['#9aa3b5', '#c9cfdb'], sea: true, blocks: true,
    drink: [{ b: 515 }],
    spots: { clock: [A, 118], kite: [C, 118], flowers: [A, 220], fountain: [B, 222], tram: [C, 222], washing: [A, 334], robot: [B, 332], icecream: [C, 335], barbecue: [A, 446], hat: [B, 445], pond: [C, 442], boat: [52, 566] },
    still: [['tower', 160, 126, '#ffd9a8', 62], ['tower', 200, 126, '#8fd0d8', 84], ['tower', 240, 126, '#f4a6b6', 56], ['tree', 384, 150], ['tree', 20, 160], ['tree', 262, 238], ['house', 28, 296, '#ffe8c8', '#2f9e8f', 36], ['tree', 384, 292], ['tree', 134, 392], ['tree', 384, 392], ['tree', 20, 486], ['tree', 262, 486]],
  },
  island: {
    name: 'Puffin Island', sky: ['#4fc3e8', '#d4fbf1'], hills: [], ground: ['#a9df6a', '#6cc46a'], path: ['#e2bf7c', '#ffe5ae'], sea: true, island: true,
    drink: [{ b: 515 }],
    spots: { volcano: [B, 122], lighthouse: [C, 118], palms: [A, 220], nana: [B, 224], hammock: [C, 222], kite: [A, 334], bonfire: [B, 334], icecream: [C, 334], iceslide: [A, 446], turtles: [B, 440], hat: [C, 446], ship: [52, 566] },
    still: [['palm', 70, 118], ['palm', 20, 160], ['palm', 384, 165], ['palm', 262, 236], ['palm', 384, 286], ['palm', 20, 286], ['palm', 134, 395], ['palm', 386, 395], ['palm', 22, 490]],
  },
  carnival: {
    name: 'Starlight Carnival', sky: ['#1f2a6b', '#6a4aa8'], hills: ['#2f4a7e', '#28406e'], ground: ['#3f7d72', '#2f6470'], path: ['#8a6a9e', '#c79ab0'], sea: true, night: true,
    drink: [{ b: 515 }, { a: B, c: 332, ra: 58, rb: 44 }],
    spots: { fireworks: [A, 118], ferris: [C, 126], bouncy: [A, 224], lanterns: [B, 222], candyfloss: [C, 222], iceslide: [A, 334], flowers: [C, 332], popcorn: [A, 446], hat: [B, 445], robot: [C, 446], boat: [52, 566] },
    still: [['bigtop', 200, 128], ['tree', 134, 108], ['tree', 20, 165], ['tree', 262, 110], ['lake', 200, 332], ['tree', 384, 286], ['tree', 20, 392], ['tree', 262, 240], ['tree', 384, 490], ['tree', 20, 490]],
  },
};
export const ORDER = ['seaside', 'farm', 'mountain', 'city', 'island', 'carnival'];
/** Where a critter hides (four quiet corners of every plan). */
export const NOOKS = [[378, 272], [25, 272], [378, 388], [25, 388]];
