var RUN_AWAY_CHANCE = .65;
/** Selling old gear gives back this share of its price. */
var SELL_BACK = .5;
/** How strong things should be at a level: 10, 15, 23, 34 ... 865. */
var tierPower = (level) => Math.round(10 * Math.pow(1.5, level - 1));
/** Two significant figures, so prices read like 1,300 and not 1,297. */
function friendly(n) {
	if (n < 20) return Math.max(0, Math.round(n));
	const digits = Math.floor(Math.log10(n)) - 1;
	const step = Math.pow(10, digits);
	return Math.round(n / step) * step;
}
/** The hero's base stats on reaching a level (before gear). Level 1: 20 HP, 10 strength, 2 defence. */
function baseStats(level) {
	const p = tierPower(level);
	return {
		maxHp: Math.round(p * 1.2) + 8,
		strength: Math.round(p * .4) + 6,
		defence: Math.round(p * .1) + 1
	};
}
var MONSTER_SKETCHES = [
	[
		["Mud Slug", "It is slow, damp, and extremely sure of itself."],
		["Grumpy Goose", "It honks. It has been honking since breakfast."],
		["Angry Squirrel", "It wants its acorn back. You do not have its acorn."],
		["Rude Crow", "It is calling you names in crow, which is mostly \"CAW\"."],
		["Bog Frog", "It is bigger than a frog should be, and it knows it."]
	],
	[
		["Sneaky Kobold", "It is trying to look like a stump. It is not a good stump."],
		["Stick Spider", "Six of its eight legs are made of twigs. Nobody asked why."],
		["Gloomy Badger", "It sighs. \"Another hero. Of course.\""],
		["Tax Goblin", "It claims the forest path is \"for tax purposes\"."],
		["Mossy Imp", "It giggles and throws a handful of damp moss."]
	],
	[
		["Cave Bat", "It swoops out of nowhere and squeaks very rudely."],
		["Thorn Hog", "A hedgehog the size of a wheelbarrow. Every spike is pointed at you."],
		["Pebble Golem", "It is a pile of rocks that has had enough of being a pile."],
		["Wasp Swarm", "Thirty wasps, one plan, no manners."],
		["Cranky Troll Pup", "It is only small. It is also extremely cranky."]
	],
	[
		["Wolf Pup", "Cute. Then it growls, and it is less cute."],
		["Bandit Trainee", "The badge says \"Apprentice Bandit\". It is still wet from the ink."],
		["Fungus Fiend", "It smells like a school bag left over the holidays."],
		["Giant Beetle", "Its shell shines like a polished boot. It clicks at you."],
		["Hedge Witch", "She cackles and drops her shopping list. It says \"newts, newts, newts\"."]
	],
	[
		["Grey Wolf", "It circles, patient and clever."],
		["Ogre Cook", "He is holding a very large spoon and a very small recipe."],
		["Skeleton Dancer", "It rattles out a jig. You feel strangely rude interrupting."],
		["Bog Troll", "It rises from the swamp holding a lily pad as a hat."],
		["Mirror Imp", "It copies your pose. Then it copies your sword."]
	],
	[
		["Forest Troll", "It eats rocks for breakfast and complains about them."],
		["Dire Boar", "It paws the ground. The ground looks worried."],
		["Shadow Cat", "You only see its eyes, then its claws."],
		["Rock Gnasher", "Crunch. Crunch. It is eating a boulder as if it were toast."],
		["Sock Wraith", "It wails about every sock it ever lost. It is strangely sad."]
	],
	[
		["Ogre Chief", "He wears a crown made of a bucket. Nobody dares mention it."],
		["Stone Harpy", "It shrieks, folds its wings and drops like a rock."],
		["Iron Beetle", "It is armoured, angry, and apparently a beetle."],
		["Bramble Witch", "The thorns around her feet are all pointing at you."],
		["Night Stalker", "It was not there. Now it is. That is the whole trick."]
	],
	[
		["Cave Troll", "It lives in the dark and has opinions about that."],
		["Flame Imp", "It lights a tiny fire in its palm. Then a bigger one."],
		["Gargoyle", "It was a statue until you walked past."],
		["Venom Wyrm", "A long green snake, with a long green temper."],
		["Knight of Rust", "It creaks with every step and it is still scary."]
	],
	[
		["Frost Giant", "It sneezes and the trees grow icicles."],
		["Storm Hawk", "The clouds follow it, and so does the thunder."],
		["Bone Colossus", "Someone built it out of far too many skeletons."],
		["Lava Toad", "It burps a puff of steam and a small fountain of sparks."],
		["Dread Knight", "Its helmet is empty. It is still looking at you."]
	],
	[
		["Hydra Pup", "Three heads, and none of them agree on what to do."],
		["Thunder Ogre", "Every stomp makes a small earthquake."],
		["Doom Spider", "It is the size of a cart and it is unamused."],
		["Ember Drake", "A small dragon. It would like you to know it is not THE dragon."],
		["Grave Lord", "It rises from a grave, stretches and yawns."]
	],
	[
		["Fire Giant", "It warms its hands on a burning tree."],
		["Basalt Wyvern", "Wings of black stone. It lands with a thud like a dropped piano."],
		["Plague Beast", "Nobody wants to be near it. That is rather its point."],
		["Shadow Titan", "It blots out the sun, and then the sky."],
		["Wyrm Queen", "A snake the length of a river, and just as hard to cross."]
	],
	[
		["Dragon Guard", "Red scales, gold buckles. It guards the road to the lair."],
		["Cinder Colossus", "It leaks sparks with every step."],
		["Elder Drake", "It smells like a hot oven and old coins."],
		["Lair Warden", "It has watched the dragon sleep for a hundred years."],
		["Scorch Knight", "Its armour glows red hot. The grass dies under its feet."]
	]
];
/** The other five monsters of each level. Interleaved with the first five so each level has ten, weakest to strongest. */
var EXTRA_SKETCHES = [
	[
		["Hungry Hedgehog", "It has been eating all morning and wants dessert. You look like dessert."],
		["Soggy Scarecrow", "It lost its hat in the pond and blames you."],
		["Cheeky Magpie", "It steals your shoelace, then looks very pleased."],
		["Puddle Imp", "It jumps out of a puddle and splashes your boots on purpose."],
		["Fuzzy Caterpillar", "It is very fuzzy and very, very determined."]
	],
	[
		["Whiny Wisp", "It floats about saying \"it is not fair\" in a tiny voice."],
		["Pinecone Pixie", "It throws pinecones, and it is a lot better at it than you would like."],
		["Bramble Rat", "It has a thorn for a sword and an opinion about everything."],
		["Burr Beast", "It is covered in sticky burrs, and now so are you."],
		["Mudcrab", "It scuttles sideways out of the swamp and waves both claws."]
	],
	[
		["Bridge Troll", "He wants a toll. The bridge is not even there any more."],
		["Thistle Sprite", "It is small, green, spiky and in a terrible mood."],
		["Sneezing Bear", "It has a cold. It would like to share it with you."],
		["Rabid Rabbit", "It looks like a rabbit. It has the manners of a wolf."],
		["Shrieking Owl", "Whoo? Whoo? It is shouting, and it is not a polite question."]
	],
	[
		["Crow Chief", "Twelve crows stand behind him. He is the only one who is allowed to talk."],
		["Stinky Skunk", "You smell it before you see it. Then you really smell it."],
		["Swamp Hag", "She stirs a pot of something green and tells you it is soup."],
		["Goblin Archer", "The arrow has a feather on it and a note: \"Sorry in advance\"."],
		["Tunnel Mole", "It pops out of the ground right in front of your toes."]
	],
	[
		["Lantern Ghost", "A pale glow bobs through the trees. It is holding its own lantern."],
		["Rotting Stump", "It was a stump. Now it has arms. Nobody asked it to."],
		["Giant Toad", "It sits on a toadstool the size of a table and burps a very big burp."],
		["Bandit Captain", "She has a feathered hat, a curved sword and a very long speech."],
		["Wolf Rider", "A goblin on a wolf, both very sure of themselves."]
	],
	[
		["Mud Giant", "It rises out of the riverbank. It is made entirely of mud, and mood."],
		["Cave Spider Queen", "She wears a crown made of her own silk. It is very good silk."],
		["Axe Ogre", "He has one axe and zero patience."],
		["Ghoul Gardener", "He digs, hums and plants things that should not be planted."],
		["Boulder Beetle", "It rolls a rock the size of a barrel and aims it at you."]
	],
	[
		["Wild Gryphon", "Half eagle, half lion, all of it cross about something."],
		["Swamp Serpent", "It slides out of the reeds with a hiss like a leaky kettle."],
		["Haunted Armour", "The armour is empty. It is still marching straight at you."],
		["Troll Brute", "It is a troll who has been to the gym."],
		["Dusk Banshee", "It wails a long, high note. All the birds leave."]
	],
	[
		["Ash Wolf", "Grey as cinders, with embers in its fur. It does not like water."],
		["Obsidian Imp", "It giggles. Where it stands the stones go black and shiny."],
		["Crypt Keeper", "He has a very large ring of keys and nobody to open the doors for."],
		["Giant Scorpion", "It clicks its claws in time, like a very bad drummer."],
		["Thorn Dragonling", "A small dragon covered in thorns. It is still learning to breathe fire."]
	],
	[
		["Mountain Troll", "It lives in a cave, and it will tell you all about it."],
		["Ice Wraith", "A cold gust, then a cold face in the gust."],
		["Snow Yeti", "It has been waiting on this mountain for a very long time, and it is bored."],
		["Frozen Knight", "It has been standing there since last winter. It is just thawing."],
		["Blizzard Owl", "Its wings make the snow swirl. Its eyes make you swirl."]
	],
	[
		["Cursed Minotaur", "It has been lost in a maze for so long that it hates all mazes."],
		["Pit Fiend", "It climbs out of a hole with a smile that does not reach its eyes."],
		["Lightning Wyvern", "Every flap of its wings crackles. Your hair stands up."],
		["Mummy Lord", "Bandaged from head to toe, it is unwinding itself slowly to scare you."],
		["Tomb Spider", "It was asleep in a tomb for a thousand years. It is not rested."]
	],
	[
		["Magma Golem", "It drips hot rock with every step and leaves little footprints of fire."],
		["Smoke Dragonet", "It coughs out a smoky ring, then looks very proud."],
		["Obsidian Giant", "It is made of black glass. It is not at all careful where it steps."],
		["Death Wasp Queen", "She is the size of a horse. Her hive is the size of a house."],
		["Forge Demon", "It carries a red-hot hammer and a long list of grievances."]
	],
	[
		["Dragon Cultist", "The cultist chants the dragon's name and forgets the next bit."],
		["Lava Serpent", "It swims through the lava as if it were a nice cool lake."],
		["Blackscale Guard", "Black scales, red eyes, and a very stern way of standing."],
		["Ash Drake", "Not THE dragon. Its cousin. It would like you to know that."],
		["Sunless Knight", "Its armour is dark as a moonless night, and it stands in the road."]
	]
];
/** Alternate two lists: a0, b0, a1, b1 ... */
var interleave = (a, b) => a.flatMap((x, i) => b[i] === void 0 ? [x] : [x, b[i]]);
/** Variant 0 is the level's weakest monster and `count - 1` its strongest. The spread is the same however many there are. */
function monsterStats(level, variant, count = 10) {
	const p = tierPower(level);
	const v = count > 1 ? variant / (count - 1) * 4 : 0;
	return {
		hp: friendly(p * (1.5 + .3 * v) + 4),
		strength: friendly(p * (.26 + .04 * v) + 2),
		gold: friendly(p * (.8 + .14 * v)),
		exp: friendly(p * (.7 + .12 * v))
	};
}
var MONSTERS = MONSTER_SKETCHES.map((first, i) => {
	const level = i + 1;
	const list = interleave(first, EXTRA_SKETCHES[i]);
	return list.map(([name, intro], v) => ({
		id: `l${level}-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
		name,
		level,
		intro,
		...monsterStats(level, v, list.length)
	}));
});
/** Every monster at a level, weakest first. */
var monstersAt = (level) => MONSTERS[Math.max(1, Math.min(12, level)) - 1];
function averageExp(level) {
	const list = monstersAt(level);
	return list.reduce((s, m) => s + m.exp, 0) / list.length;
}
/** Total exp (never spent) needed to challenge the master who takes you from `level` to `level + 1`. */
var EXP_TO_CHALLENGE = (() => {
	const out = [];
	let total = 0;
	for (let level = 1; level < 12; level++) {
		total += 14 * averageExp(level);
		out.push(friendly(total));
	}
	return out;
})();
var expNeeded = (level) => EXP_TO_CHALLENGE[level - 1] ?? Infinity;
var MASTERS = [
	["Master Pip", "A small, serious person with a very large stick."],
	["Dame Wren", "She sharpens her sword and her tongue."],
	["Sir Tumble", "He falls over a lot. He also never loses."],
	["Old Marrow", "Nobody knows his age, only that he has beaten it."],
	["Madame Quill", "She fights with a blade and a very long list of rules."],
	["Master Basalt", "Hands like boulders and a voice like gravel."],
	["Lady Thistle", "Her smile is sweet. Her sword is sharper."],
	["Captain Brisk", "He has never once been late, and never once been beaten."],
	["Sage Ember", "He warms his hands on a small flame he carries in his hat."],
	["Warden Stonefist", "The gatekeeper of the last road. Nobody passes without a fight."],
	["High Master Orrin", "The last master. After him, the dragon."]
].map(([name, intro], i) => {
	const toLevel = i + 2;
	const p = tierPower(toLevel - 1);
	return {
		level: toLevel,
		name,
		intro,
		hp: friendly(p * 4.2 + 10),
		strength: friendly(p * .55 + 4),
		defence: friendly(p * .12)
	};
});
var masterFor = (heroLevel) => MASTERS[heroLevel - 1];
var WEAPON_NAMES = [
	"Wooden Stick",
	"Rusty Dagger",
	"Short Sword",
	"Hand Axe",
	"Iron Mace",
	"Long Sword",
	"War Hammer",
	"Steel Claymore",
	"Silver Blade",
	"Battle Axe",
	"Dragonbone Sword",
	"Sunforged Blade"
];
var ARMOUR_NAMES = [
	"Old Tunic",
	"Leather Vest",
	"Padded Jacket",
	"Chain Shirt",
	"Iron Helm and Vest",
	"Scale Armour",
	"Steel Breastplate",
	"Knight Plate",
	"Silver Mail",
	"Tower Shield and Plate",
	"Dragonscale Armour",
	"Sunforged Plate"
];
var gearTier = (index) => index + 1;
var WEAPONS = WEAPON_NAMES.map((name, i) => ({
	name,
	cost: i === 0 ? 0 : friendly(tierPower(gearTier(i)) * 6),
	power: Math.max(2, Math.round(tierPower(gearTier(i)) * .6)),
	need: i === 0 ? 0 : baseStats(gearTier(i)).strength
}));
var ARMOURS = ARMOUR_NAMES.map((name, i) => ({
	name,
	cost: i === 0 ? 0 : friendly(tierPower(gearTier(i)) * 4),
	power: Math.max(1, Math.round(tierPower(gearTier(i)) * .2)),
	need: i === 0 ? 0 : baseStats(gearTier(i)).defence
}));
var CLASSES = {
	knight: {
		name: "Knight",
		blurb: "A mighty power strike that hits twice as hard.",
		skills: ["power-strike"]
	},
	mage: {
		name: "Mage",
		blurb: "Small spells: a zap that always hurts, and a mend that heals you.",
		skills: ["zap", "mend"]
	},
	trickster: {
		name: "Trickster",
		blurb: "Dodge the next hit, or pinch a little gold from the monster.",
		skills: ["dodge", "pinch"]
	}
};
/**
* The painted heroes a pupil can pick to look like (src/games/lord/art/heroes/), 40 for each class: ten girls and ten
* boys, each painted twice. "knight-girl-05-2" is the second painting of knight girl 5. Girls and boys take turns.
*/
var LOOKS = Object.fromEntries(Object.keys(CLASSES).map((c) => [c, Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, "0")).flatMap((n) => ["girl", "boy"].flatMap((kid) => [1, 2].map((v) => `${c}-${kid}-${n}-${v}`)))]));
var SKILL_NAMES = {
	"power-strike": "Power strike",
	zap: "Zap",
	mend: "Mend",
	dodge: "Dodge",
	pinch: "Pinch"
};
(() => {
	const p = tierPower(12);
	const stage = (n, name, intro, hpMul, strMul) => ({
		id: `dragon-${n}`,
		name,
		level: 13,
		intro,
		hp: friendly(p * hpMul),
		strength: friendly(p * strMul),
		gold: n === 3 ? friendly(p * 40) : 0,
		exp: n === 3 ? friendly(p * 20) : 0
	});
	return [
		stage(1, "Scorchtail, the Red Dragon", "The Red Dragon wakes. The cave floor is warm, and the village's stolen treasure is piled beneath it.", 3.05, .43),
		stage(2, "Scorchtail, Roaring", "It roars so loudly the stolen lanterns rattle. The Red Dragon is angry now.", 3.05, .51),
		stage(3, "Scorchtail, Last Stand", "One last great breath. Whoever wins this wins the village its light back.", 3.05, .59)
	];
})();
//#endregion
//#region shared/lord/events.ts
/**
* Forest events, as data, not code (LORD's scripted events work the same way), so going from a
* dozen to fifty is writing work. A maths event's text only sets the scene: the question itself comes from a shared maths pack, so the text must not state numbers. Events never use up a forest fight. The ones with `maths` become
* a question on the screen (L.2): the reward is paid only for a right answer, and a wrong answer
* shows the worked solution and costs nothing. Events with no maths are just luck and jokes.
*/
var EVENTS = [
	{
		id: "lost-purse",
		title: "A lost purse",
		text: "Under a bush: a purse. Someone has very kindly lost it for you.",
		gold: 25
	},
	{
		id: "fairy",
		title: "The fairy",
		text: "A fairy tumbles out of a flower and sneezes. Magic dust settles over you, and your aches float away.",
		heal: "full"
	},
	{
		id: "rubbish-map",
		title: "The treasure map",
		text: "A treasure map! It is a very detailed map of the village rubbish tip. You keep it anyway.",
		exp: 5
	},
	{
		id: "old-man",
		title: "The old man's cart",
		text: "An old man's cart is stuck in the mud. You push. He gives you a little gold and a lot of thanks.",
		gold: 15,
		kindness: 1
	},
	{
		id: "sleeping-bear",
		title: "The sleeping bear",
		text: "A huge bear is snoring in the path. You tiptoe round it. The bear dreams about honey and does not notice.",
		exp: 10
	},
	{
		id: "gem-glint",
		title: "Something shiny",
		text: "A glint in the stream. A gem! A real one, and only slightly chewed by a fish.",
		gems: 1
	},
	{
		id: "echo",
		title: "The shouting hill",
		text: "You shout \"HELLO!\" from the top of the hill. The hill shouts back \"HELLO!\" and then, a moment later, \"WHO ARE YOU?\"",
		exp: 5
	},
	{
		id: "treasure-piles",
		title: "The treasure piles",
		text: "Two chests sit side by side, each stamped with a number of coins. A sign says: \"Only those who can read numbers may open the chests.\"",
		maths: {
			topic: "place-value",
			reward: { gold: 40 }
		}
	},
	{
		id: "old-woman-riddle",
		title: "The old woman's riddle",
		text: "An old woman on a stump cackles: \"Answer my riddle, hero, and I will pay you well!\"",
		maths: {
			topic: "patterns",
			reward: {
				gold: 30,
				exp: 10
			}
		}
	},
	{
		id: "gem-goblins",
		title: "The gem-sharing goblins",
		text: "Some goblins have found a heap of gems and are having one huge argument about who gets what. They want a hero to settle it with a sum.",
		maths: {
			topic: "division",
			reward: {
				exp: 20,
				gold: 10
			}
		}
	},
	{
		id: "honest-pedlar",
		title: "The honest pedlar",
		text: "A pedlar waves a pie under your nose. \"Bargain!\" he says. You count your gold carefully, because pedlars are good at sums, too.",
		maths: {
			topic: "money",
			reward: { gold: 15 }
		}
	},
	{
		id: "singing-frog",
		title: "The singing frog",
		text: "A frog on a log is singing very badly. You clap politely. It bows, and drops a coin from its hat.",
		gold: 10
	},
	{
		id: "friendly-troll",
		title: "The friendly troll",
		text: "A big troll blocks the path. You hold your breath. He just wants to know where the nearest bakery is. You point. He cries with joy.",
		kindness: 1,
		exp: 8
	},
	{
		id: "mushroom-ring",
		title: "The mushroom ring",
		text: "You step into a ring of mushrooms. They hum a soft tune and you feel better already.",
		heal: .5
	},
	{
		id: "lost-lamb",
		title: "The lost lamb",
		text: "A little lamb is stuck in a bramble bush. You free it, and it follows you home before a farmer thanks you with a coin.",
		gold: 12,
		kindness: 1
	},
	{
		id: "pie-cart",
		title: "The pie cart",
		text: "A cart with a very hot pie sits by the road. There is no one in sight, only a sign: \"Help yourself, and tell no one.\" You do, and feel much better.",
		heal: .25
	},
	{
		id: "woodcutter",
		title: "The woodcutter",
		text: "A woodcutter has locked himself out of his own hut. You lift the latch with a twig. He pays you in firewood and a little coin.",
		gold: 18,
		kindness: 1
	},
	{
		id: "shooting-star",
		title: "The shooting star",
		text: "A shooting star falls into the stream with a small, polite plop. You fish it out. It is a gem now.",
		gems: 1
	},
	{
		id: "echo-cave",
		title: "The echo cave",
		text: "You shout your name into a cave. A voice replies with a different, much better name for you.",
		exp: 6
	},
	{
		id: "wishing-well",
		title: "The wishing well",
		text: "You toss in a coin and wish for a better sword. Something in the well mutters \"we will see\". Then, a few moments later, it gives you back two coins.",
		gold: 16
	},
	{
		id: "wise-owl",
		title: "The wise owl",
		text: "An owl on a branch gives you a long look and a short piece of advice: \"Duck.\"",
		exp: 12
	},
	{
		id: "bridge-toll",
		title: "The bridge toll",
		text: "A grumpy goblin sits by a wobbly bridge with a tin cup. \"Toll!\" he squeaks. He takes payment in coins, but only if you can count them out correctly.",
		maths: {
			topic: "money",
			reward: { gold: 25 }
		}
	},
	{
		id: "stepping-stones",
		title: "The stepping stones",
		text: "A river crosses the path. The stones across it are all marked with numbers. Step on the wrong one and it wobbles. The right ones follow a pattern.",
		maths: {
			topic: "patterns",
			reward: {
				gold: 20,
				exp: 10
			}
		}
	},
	{
		id: "baker-ovens",
		title: "The baker's ovens",
		text: "A baker is in a flap. Her ovens have all been loaded with trays, and she needs the total number of buns, quickly. \"Help, and I will give you a bun!\" She is not good at sums.",
		maths: {
			topic: "times-tables",
			reward: {
				gold: 20,
				exp: 10
			}
		}
	},
	{
		id: "goblin-market",
		title: "The goblin market",
		text: "A goblin market has popped up in a clearing. Every stall has a price and a sum, and the goblins will not let you pass without doing one.",
		maths: {
			topic: "add-sub",
			reward: { gold: 25 }
		}
	},
	{
		id: "cake-fairies",
		title: "The cake fairies",
		text: "Two fairies have baked one enormous cake and cannot agree how to cut it. They need a hero who understands fractions. They offer a gem for the right answer.",
		maths: {
			topic: "fractions",
			reward: {
				gems: 1,
				exp: 10
			}
		}
	},
	{
		id: "merchant-scales",
		title: "The merchant's scales",
		text: "A travelling merchant is weighing out spice on a pair of scales and is sure he is being cheated. He has the numbers, but he cannot read them. He pays for a helping hand.",
		maths: {
			topic: "decimals",
			reward: {
				gold: 25,
				exp: 10
			}
		}
	},
	{
		id: "sleeping-giant",
		title: "The sleeping giant's puzzle",
		text: "A giant dozes beside a chest with a number lock. A sign reads: \"To open, you must know your places.\" The chest looks well stocked.",
		maths: {
			topic: "place-value",
			reward: { gold: 30 }
		}
	}
];
var EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
//#endregion
export { EXP_TO_CHALLENGE as a, RUN_AWAY_CHANCE as c, WEAPONS as d, expNeeded as f, CLASSES as i, SELL_BACK as l, EVENT_BY_ID as n, LOOKS as o, masterFor as p, ARMOURS as r, MASTERS as s, EVENTS as t, SKILL_NAMES as u };
