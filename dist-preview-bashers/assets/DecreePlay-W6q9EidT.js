import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { cl as METER_NAME, ll as liveDecree, sl as METERS } from "./registry-CrLE76EO.js";
import { a as seededRandom } from "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
//#region shared/decree/cast.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var CAST = [
	{
		id: "steward",
		name: "Hale",
		role: "the royal steward"
	},
	{
		id: "reeve",
		name: "Marigold",
		role: "the head farmer"
	},
	{
		id: "ratcatcher",
		name: "Nettle",
		role: "the rat catcher"
	},
	{
		id: "trader",
		name: "Quince",
		role: "the trader"
	},
	{
		id: "healer",
		name: "Rowan",
		role: "the healer"
	},
	{
		id: "builder",
		name: "Bram",
		role: "the builder"
	},
	{
		id: "baker",
		name: "Pip",
		role: "the baker"
	},
	{
		id: "fisher",
		name: "Tama",
		role: "the fisher"
	},
	{
		id: "knight",
		name: "Sir Ash",
		role: "the youngest knight"
	},
	{
		id: "wizard",
		name: "Old Fern",
		role: "the castle wizard"
	},
	{
		id: "goatherd",
		name: "Hettie",
		role: "the goat farmer"
	},
	{
		id: "jester",
		name: "Bobbin",
		role: "the jester"
	},
	{
		id: "smith",
		name: "Ingrid",
		role: "the blacksmith"
	},
	{
		id: "shepherd",
		name: "Kit",
		role: "the young shepherd"
	},
	{
		id: "merchant",
		name: "Lady Saffron",
		role: "the spice merchant"
	},
	{
		id: "inventor",
		name: "Cog",
		role: "the inventor"
	},
	{
		id: "musician",
		name: "Lark",
		role: "the musician"
	},
	{
		id: "gardener",
		name: "Moss",
		role: "the royal gardener"
	},
	{
		id: "captain",
		name: "Captain Bryn",
		role: "the captain of the guard"
	},
	{
		id: "scholar",
		name: "Ada",
		role: "the librarian"
	},
	{
		id: "explorer",
		name: "Rua",
		role: "the explorer"
	},
	{
		id: "beekeeper",
		name: "Honey",
		role: "the beekeeper"
	},
	{
		id: "dragonkeeper",
		name: "Wren",
		role: "the dragon keeper"
	},
	{
		id: "cook",
		name: "Lupe",
		role: "the castle cook"
	},
	{
		id: "fortune",
		name: "Opal",
		role: "the fortune teller"
	},
	{
		id: "taxman",
		name: "Penny",
		role: "the tax counter"
	},
	{
		id: "ringmaster",
		name: "Dash",
		role: "the circus ringmaster"
	},
	{
		id: "miller",
		name: "Ox",
		role: "the miller"
	},
	{
		id: "cat",
		name: "Sir Whiskers",
		role: "the royal cat"
	},
	{
		id: "messenger",
		name: "Zip",
		role: "the messenger"
	},
	{
		id: "queen",
		name: "Queen Ysolde",
		role: "the queen next door"
	},
	{
		id: "ghost",
		name: "Gilbert",
		role: "the friendly castle ghost"
	}
];
var villager = (id) => CAST.find((v) => v.id === id);
//#endregion
//#region shared/decree/cards.ts
/** Build a Choice from [food, gold, happy, safe]. */
function ch(label, fx, reply, sets) {
	const names = [
		"food",
		"gold",
		"happy",
		"safe"
	];
	const effect = {};
	names.forEach((m, i) => {
		if (fx[i] !== 0) effect[m] = fx[i];
	});
	const c = {
		label,
		effect
	};
	if (reply) c.reply = reply;
	if (sets) c.sets = sets;
	return c;
}
/** Build a Card: `no` is the left swipe, `yes` the right. */
function card(id, who, text, no, yes, extra = {}) {
	return {
		id,
		who,
		text,
		no,
		yes,
		...extra
	};
}
var CARDS = [
	card("steward-roof", "steward", "The roof leaks in 4 rooms. Bram says fixing them costs 40 gold coins.", ch("Use buckets", [
		0,
		1,
		-1,
		0
	], "Plink. Plonk. Plink. The buckets are playing a song."), ch("Fix the roof", [
		0,
		-2,
		1,
		1
	], "Lovely and dry! Even the spiders say thanks.")),
	card("steward-flags", "steward", "We have 9 old flags. Shall we sew one big new flag for the town fair?", ch("Keep the old ones", [
		1,
		1,
		-1,
		0
	], "Hale pats the flags. They fall apart a little."), ch("Big new flag!", [
		0,
		-1,
		1,
		0
	], "It is so big, three people got lost inside it.")),
	card("reeve-seeds", "reeve", "I need 50 bags of seed to plant the big field. Peas, mostly.", ch("Plant less", [
		-1,
		1,
		0,
		0
	], "Marigold sighs. The field looks a bit bald."), ch("Buy the seed", [
		2,
		-2,
		0,
		0
	], "Pea-rfect! Sorry. Pea-rfect!")),
	card("reeve-crows", "reeve", "Crows ate 30 of my turnips! Can we build a very scary scarecrow?", ch("Share with crows", [
		-1,
		0,
		1,
		0
	], "The crows sent a thank-you feather. Very polite."), ch("Build one", [
		2,
		-1,
		0,
		0
	], "The scarecrow is so scary that even I jumped.")),
	card("ratcatcher-rats", "ratcatcher", "There are 20 rats in the pantry! I have a plan with lots of cheese.", ch("They seem polite", [
		-1,
		0,
		1,
		0
	], "One rat is wearing a tiny hat. I cannot catch him now."), ch("Use the plan", [
		2,
		-1,
		0,
		0
	], "Done! The rats moved to the barn. They left a note.")),
	card("ratcatcher-flute", "ratcatcher", "My magic flute makes rats follow me out of town. It costs 15 gold.", ch("Too loud", [
		-1,
		1,
		0,
		0
	], "Nettle puts the flute away. A rat sighs sadly."), ch("Play the flute", [
		2,
		-2,
		1,
		0
	], "Everyone danced. Even the rats. Even the cat. Rude cat.")),
	card("trader-cheese", "trader", "I will pay 30 gold for 20 wheels of your best cheese.", ch("Keep the cheese", [
		1,
		0,
		-1,
		0
	], "Quince sulks and counts his coins twice."), ch("Sell the cheese", [
		-2,
		2,
		0,
		0
	], "A good deal! The mice are very upset.")),
	card("trader-road", "trader", "A new road to the next town brings 5 more shops. It costs 25 gold.", ch("No new road", [
		0,
		1,
		-1,
		0
	], "The old road is bumpy. Quince calls it \"cosy\"."), ch("Build the road", [
		1,
		-2,
		1,
		0
	], "Five new shops! One only sells hats for dogs.")),
	card("healer-soup", "healer", "30 people have the sniffles. I need a giant pot of onion soup!", ch("Hanky time", [
		1,
		0,
		0,
		-1
	], "ATCHOO! That one was a whopper."), ch("Make the soup", [
		-1,
		0,
		1,
		1
	], "Everyone cried a bit from the onions. Then felt better.")),
	card("healer-garden", "healer", "A herb garden would grow 8 kinds of medicine plants. Mint is my favourite.", ch("Not now", [
		0,
		1,
		0,
		-1
	], "Rowan sniffs a dried leaf and sighs."), ch("Plant it", [
		1,
		-1,
		0,
		2
	], "Smells so minty that the whole town breathes better.")),
	card("builder-bridge", "builder", "The river bridge has 3 loose planks. Fix it now, or wait for spring?", ch("Hop over them", [
		0,
		1,
		0,
		-2
	], "Boing! Bram counts four people who fell in."), ch("Fix it now", [
		0,
		-1,
		0,
		2
	], "Smooth as a pancake. A very wooden pancake.")),
	card("builder-slide", "builder", "Can I build a 10-metre slide down the castle hill? Just for fun!", ch("Too slippery", [
		0,
		1,
		-1,
		0
	], "Bram pats the hill. It looks disappointed."), ch("Build the slide!", [
		0,
		-2,
		2,
		-1
	], "WHEEEE! Hale went down 11 times. Hale says he was \"inspecting\".")),
	card("builder-gap", "builder", "The town wall has 5 gaps. Sheep keep walking through to say hello.", ch("Welcome, sheep", [
		1,
		1,
		0,
		-1
	], "Baaa. Hello sheep."), ch("Patch the gaps", [
		0,
		-2,
		0,
		2
	], "The sheep are cross. One baa-ed rudely.")),
	card("baker-pies", "baker", "I need 12 sacks of flour for 60 pies. The whole town smells hungry!", ch("Not today", [
		0,
		1,
		-1,
		0
	], "Pip eats a pie to feel better. Just one. Maybe two."), ch("Yes, bake them!", [
		2,
		-2,
		0,
		0
	], "Sixty pies! One has a surprise inside. It is a sock.")),
	card("baker-bell", "baker", "My new oven rings a bell when bread is ready. It rings at 4 in the morning.", ch("Quiet bread", [
		-1,
		0,
		1,
		0
	], "Pip tiptoes. The bread sulks in the oven."), ch("Keep the bell", [
		1,
		0,
		-1,
		0
	], "DING! The whole street is awake and very hungry.")),
	card("baker-pumpkin", "baker", "Moss has a pumpkin as big as a cart. It could make 100 pies!", ch("Save the seeds", [
		1,
		0,
		-1,
		0
	], "Pip is sad. But the seeds are very nice."), ch("Pumpkin pie party", [
		3,
		-2,
		1,
		0
	], "Pie for everyone! One slice was shaped like a cat."), {
		needs: "giant-pumpkin",
		from: 8
	}),
	card("baker-sprinkles", "baker", "I want 5 jars of rainbow sprinkles for the birthday cakes. Pretty please?", ch("Plain cakes", [
		0,
		1,
		-1,
		0
	], "Plain cakes. Pip pretends it is fine. It is not fine."), ch("Add sprinkles", [
		0,
		-1,
		1,
		0
	], "The cakes sparkle! The cat sparkled too, by accident.")),
	card("fisher-catch", "fisher", "I caught 40 fish and one very grumpy boot!", ch("Sell the fish", [
		-1,
		2,
		0,
		0
	], "Fish for sale! The boot is not for sale. It is Tama's now."), ch("Share them", [
		2,
		-1,
		1,
		0
	], "Fish for supper! The boot got a bath.")),
	card("fisher-storm", "fisher", "Dark clouds are coming! Should the boats stay in the harbour for 3 days?", ch("Fish anyway", [
		2,
		0,
		0,
		-2
	], "Splash! The fish were great. The wet socks were not."), ch("Stay safe", [
		-2,
		0,
		0,
		2
	], "Everyone plays cards in the boats. Tama wins 17 times.")),
	card("fisher-net", "fisher", "My net has 7 holes. Mostly the fish use them to wave goodbye.", ch("Patch it up", [
		-1,
		1,
		0,
		0
	], "Tama ties a knot. Then another. Then eleven more."), ch("Buy a new net", [
		2,
		-1,
		0,
		0
	], "The new net is so big it caught a small island.")),
	card("knight-boots", "knight", "3 knights want new boots. Our old ones let in puddles.", ch("Puddle patrol", [
		0,
		1,
		-1,
		-1
	], "Squelch squelch squelch. The knights march sadly."), ch("Buy boots", [
		0,
		-2,
		1,
		1
	], "Shiny boots! Sir Ash jumped in a puddle on purpose.")),
	card("knight-joust", "knight", "May we hold a jousting day? Two teams, 20 hobby horses, no real horses!", ch("Not this year", [
		0,
		1,
		-1,
		0
	], "Sir Ash trots away sadly on his hobby horse."), ch("Joust away!", [
		0,
		-1,
		2,
		0
	], "The winning horse was a stick. He got a medal.")),
	card("knight-armour", "knight", "My armour squeaks when I walk. Squeak, squeak, squeak, all day!", ch("Squeak on", [
		0,
		0,
		1,
		-1
	], "Squeak. Every thief hears him coming. Maybe that is good."), ch("Oil the armour", [
		0,
		-1,
		-1,
		1
	], "Sir Ash sneaks up behind Hale. Hale screams. Oops.")),
	card("wizard-rain", "wizard", "I can make it rain for 5 days. The crops are thirsty and so am I.", ch("Skip the rain", [
		-1,
		0,
		1,
		0
	], "Old Fern sulks. A small grey cloud follows him anyway."), ch("Make it rain", [
		2,
		0,
		-1,
		0
	], "Splash! Everyone's hair goes frizzy. The crops cheer.")),
	card("wizard-frogs", "wizard", "Oops! I turned 6 guards into frogs. Only for an hour, I think.", ch("Turn them back", [
		0,
		0,
		-1,
		1
	], "Pop! Six guards, slightly green, very embarrassed."), ch("Let them hop", [
		0,
		0,
		1,
		-2
	], "Ribbit! The frogs did a great show. The gate is open.")),
	card("wizard-shield", "wizard", "A spell can keep the gates strong for a year. It uses 10 gold of sparkle dust.", ch("Save the dust", [
		1,
		1,
		0,
		-1
	], "Old Fern puts the sparkle dust away. Achoo. Sparkles everywhere."), ch("Cast the spell", [
		0,
		-2,
		0,
		2
	], "The gates glow. They hum a happy little tune.")),
	card("goatherd-garden", "goatherd", "My 25 goats want to eat in the royal garden. They asked nicely. Maaa.", ch("Not the roses!", [
		-1,
		0,
		1,
		0
	], "The goats look at the roses. Then at you. Then at the roses."), ch("Let them graze", [
		2,
		0,
		-1,
		0
	], "The garden is trimmed! Moss is crying a bit.")),
	card("goatherd-cheese", "goatherd", "Goat cheese festival! We have 8 kinds of cheese. One is blue and one is bouncy.", ch("No festival", [
		0,
		1,
		-1,
		0
	], "Hettie nibbles the bouncy cheese. It bounces away."), ch("Cheese party!", [
		-1,
		0,
		1,
		0
	], "Everyone ate cheese. Everyone smelled of cheese. Happy cheese.")),
	card("goatherd-curtains", "goatherd", "A goat ate the town hall curtains. She says they were \"crunchy\".", ch("Goat curtains", [
		0,
		1,
		0,
		-1
	], "The new curtains are a bit nibbled. Very stylish."), ch("Buy new ones", [
		0,
		-1,
		1,
		0
	], "New curtains! The goat is looking at them too.")),
	card("jester-show", "jester", "I have a new show with 12 jokes. Three are good and one has a wobbly bit.", ch("No show", [
		1,
		1,
		-1,
		0
	], "Bobbin does one sad cartwheel. Plop."), ch("Big show!", [
		0,
		-1,
		1,
		0
	], "Everyone laughed. At joke number 9, a goat laughed too.")),
	card("jester-cushion", "jester", "I put a squeaky cushion on the throne. May I do it to the whole council too?", ch("Be serious", [
		0,
		0,
		-1,
		1
	], "Bobbin sits on his own cushion. Pffft. He is sad."), ch("Squeak them all!", [
		0,
		0,
		1,
		-1
	], "Pffft! Hale went the colour of a tomato.")),
	card("jester-eggs", "jester", "I can juggle 7 eggs! Please can I borrow 7 eggs?", ch("Boo, no eggs", [
		1,
		0,
		-1,
		0
	], "Bobbin juggles 7 grapes instead. They are rude to him."), ch("Juggle away", [
		-1,
		0,
		1,
		0
	], "He dropped 5 eggs. Omelette day! Splat.")),
	card("smith-shoes", "smith", "I need iron for 40 horseshoes. The horses are walking with their toes out.", ch("Hmm, later", [
		-1,
		1,
		0,
		0
	], "The horses will use socks. Ingrid is not amused."), ch("Order the iron", [
		1,
		-2,
		0,
		1
	], "Clip-clop! The horses are so proud they are prancing.")),
	card("smith-shields", "smith", "The guards need 6 shiny new shields. Their old ones are for the cat's bed.", ch("Old shields do", [
		1,
		1,
		0,
		-1
	], "The guards hold up the cat's bed. The cat stays inside."), ch("Forge shields", [
		0,
		-2,
		0,
		2
	], "Shiny! The guards see themselves in them and wave.")),
	card("smith-bell", "smith", "I made a bell as big as a cow. It goes BONG. It is also quite shiny.", ch("Too loud", [
		0,
		1,
		-1,
		0
	], "Ingrid sulks and gives the bell a tiny tap. bong."), ch("Hang the bell", [
		0,
		-1,
		-1,
		2
	], "BONG! Everyone jumps. The cat falls off the wall.")),
	card("shepherd-lamb", "shepherd", "I counted 100 sheep but 1 is missing! It is on the hill, I think.", ch("It will come back", [
		0,
		1,
		-1,
		0
	], "The lamb wandered home alone. It was a bit embarrassed."), ch("Send a search", [
		0,
		-1,
		1,
		0
	], "Found it! It was in a barrel. It was wearing a barrel.")),
	card("shepherd-wool", "shepherd", "We have 60 bags of wool. Shall we knit warm scarves for winter?", ch("Sell the wool", [
		0,
		2,
		-1,
		0
	], "Kit sighs. The sheep look cold."), ch("Knit the scarves", [
		0,
		-1,
		1,
		1
	], "Everyone has a scarf! The tallest one is 7 metres.")),
	card("shepherd-dog", "shepherd", "A new sheepdog costs 8 gold. She is very bouncy and loves hats.", ch("No dog", [
		-1,
		1,
		0,
		0
	], "The sheep run in circles. Kit runs in circles too."), ch("Get the dog", [
		1,
		-1,
		0,
		0
	], "The dog herded all the sheep into the barn. And the mayor.")),
	card("merchant-spices", "merchant", "I have 15 jars of spice from far away. It makes soup taste like a party!", ch("No, thank you", [
		0,
		1,
		-1,
		0
	], "Lady Saffron sniffs. \"Your soup will stay boring.\""), ch("Buy the spice", [
		1,
		-2,
		1,
		0
	], "Achoo! The soup was so tasty. Everyone sneezed.")),
	card("merchant-silk", "merchant", "Silk sale! 20 gold of silk for just 10. The market will shimmer!", ch("Pass", [
		0,
		1,
		-1,
		0
	], "She puts the silk away. It shimmers sadly in the dark."), ch("Buy silk", [
		-1,
		-1,
		1,
		0
	], "Everyone looked like a rainbow. The cat wore a silk bow tie.")),
	card("inventor-wings", "inventor", "I built wings out of 12 umbrellas! May I test them off the castle tower?", ch("Too high", [
		0,
		0,
		-1,
		1
	], "Cog tests them off a chair. Flap. Flap. Small hop."), ch("Test them!", [
		0,
		0,
		1,
		-2
	], "Whoosh! Cog flew 3 metres and landed in the haystack.", "flying-machine")),
	card("inventor-flight", "inventor", "Cog's wings flew 40 metres and landed in the pond. Fund Wings Mark Two?", ch("Stay on the ground", [
		0,
		1,
		-1,
		0
	], "Cog pats his wings. They drip a bit."), ch("Fund it", [
		0,
		-2,
		1,
		-1
	], "Mark Two has a seat belt and a very tiny cup holder.", "sky-post"), {
		needs: "flying-machine",
		from: 8
	}),
	card("inventor-washer", "inventor", "My machine washes 50 dishes by itself! It also washes the cat. He is not pleased.", ch("Wash by hand", [
		0,
		1,
		-1,
		0
	], "Pip ends up with 50 soapy plates and bubbles in his hair."), ch("Build it", [
		0,
		-1,
		1,
		0
	], "Sparkly plates! The cat is damp and furious, but clean.")),
	card("musician-concert", "musician", "Shall I play in the square? 3 songs, and 1 is very long. It has a dancing bit.", ch("Not today", [
		0,
		0,
		-1,
		1
	], "Lark plays to a pigeon. The pigeon claps."), ch("Play for us!", [
		-1,
		1,
		1,
		0
	], "A snack stall sold out in 5 minutes. Everybody danced.")),
	card("musician-drum", "musician", "A new drum costs 9 gold. The old one has a hole in it and a mouse inside.", ch("Keep the mouse", [
		1,
		1,
		-1,
		0
	], "Boom! Squeak. Boom! Squeak. It is a duet."), ch("Buy the drum", [
		0,
		-1,
		1,
		0
	], "BOOM! The mouse now has a tiny drum of its own.")),
	card("musician-lullaby", "musician", "I wrote a lullaby so 20 babies sleep. The guards might nap too.", ch("No lullaby", [
		0,
		0,
		-1,
		1
	], "The babies cry. The guards wake up. Everyone is cranky."), ch("Play it", [
		0,
		0,
		1,
		-1
	], "Zzz. Even Captain Bryn nodded off at his post.")),
	card("gardener-seed", "gardener", "A magic seed! It might grow a giant pumpkin in 5 days. It drinks 6 buckets a day.", ch("Too thirsty", [
		0,
		1,
		-1,
		0
	], "Moss sets it on the windowsill. It looks at him sadly."), ch("Plant it!", [
		0,
		-1,
		1,
		0
	], "Glug glug. The seed is already making a tiny sprout.", "giant-pumpkin")),
	card("gardener-pumpkin", "gardener", "The pumpkin is as big as a cart! 200 people could eat from it.", ch("Pumpkin contest", [
		-1,
		1,
		2,
		0
	], "Contest day! First prize: a very small trophy shaped like a pumpkin."), ch("Pumpkin soup", [
		3,
		0,
		-1,
		0
	], "A week of soup! Orange moustaches everywhere."), {
		needs: "giant-pumpkin",
		from: 8
	}),
	card("gardener-compost", "gardener", "A compost heap of 30 wheelbarrows grows super veggies. It also stinks.", ch("Smells too bad", [
		-1,
		0,
		1,
		0
	], "Moss holds his nose and walks away. The heap waves."), ch("Dig it in", [
		2,
		0,
		-1,
		0
	], "Phew! But the carrots are as big as my arm.")),
	card("gardener-hedge", "gardener", "May I clip the hedge into a dragon? It will need 40 leaves for scales.", ch("Plain hedge", [
		0,
		1,
		-1,
		0
	], "The hedge stays boring. Moss draws a tiny dragon in the dirt."), ch("Dragon hedge!", [
		0,
		-1,
		1,
		0
	], "It looks so real that Wren says hello to it.")),
	card("captain-night", "captain", "The gates need a 5th guard for the night watch. He snores a bit.", ch("Four is enough", [
		0,
		1,
		0,
		-1
	], "Four guards watch. They sing songs to stay awake."), ch("Hire him", [
		0,
		-1,
		0,
		2
	], "Snore. A new guard stays awake for 20 minutes. Then, snore.")),
	card("captain-parade", "captain", "A parade! 30 guards in a straight line. Mostly straight. Sort of.", ch("No parade", [
		0,
		0,
		-1,
		1
	], "The guards stay on duty. They march on the spot, softly."), ch("March, march!", [
		0,
		0,
		1,
		-1
	], "The line wobbled. Bryn did not notice. Everyone cheered.")),
	card("captain-helmet", "captain", "A seagull stole my helmet! May I send 3 guards to get it back?", ch("Wear a pan", [
		0,
		0,
		-1,
		1
	], "Bryn wears a saucepan. It is quite shiny. It dings."), ch("Chase the gull", [
		0,
		0,
		1,
		-1
	], "Three guards chased a seagull. The seagull won.")),
	card("scholar-shelves", "scholar", "The library needs 3 new shelves. 200 books are sleeping on the floor.", ch("Floor is fine", [
		1,
		1,
		-1,
		0
	], "Ada tiptoes around the books. Squeak. Thud. Oops."), ch("Build shelves", [
		0,
		-2,
		1,
		0
	], "Every book has a bed now. One book is already snoring.")),
	card("scholar-shh", "scholar", "Can we have a \"shh\" rule on Fridays? Only 1 day a week. Whisper time!", ch("No whispering", [
		0,
		0,
		1,
		-1
	], "Loud Friday! The library has a drum solo. Ada hides."), ch("Shh Fridays", [
		0,
		0,
		-1,
		1
	], "Whisper whisper. The whole town sounds like leaves.")),
	card("explorer-map", "explorer", "I found an old map in a bottle. It shows an X near the old oak. 20 steps from the bridge.", ch("Too muddy", [
		1,
		1,
		-1,
		0
	], "Rua puts the map in a frame. It says \"X\". Very nice."), ch("Let's dig!", [
		0,
		-1,
		1,
		-1
	], "Everyone got a shovel. Marigold brought a spoon.", "treasure-map")),
	card("explorer-dig", "explorer", "We dug 3 holes and found an old boot. Shall we dig 2 more holes?", ch("No more holes", [
		0,
		0,
		-1,
		1
	], "Rua fills the holes. The boot stays. It is a good boot."), ch("Dig, dig, dig!", [
		0,
		-1,
		1,
		0
	], "Clang! A shovel hit something metal. Something big.", "big-treasure"), {
		needs: "treasure-map",
		from: 8
	}),
	card("explorer-chest", "explorer", "The chest is FULL! 200 gold coins and one very old sandwich.", ch("Lock the vault", [
		0,
		3,
		-1,
		0
	], "The vault is heavy. The sandwich is heavier. We do not eat it."), ch("Throw a party", [
		-1,
		1,
		2,
		0
	], "Party! The sandwich got to be guest of honour."), {
		needs: "big-treasure",
		from: 12
	}),
	card("beekeeper-hive", "beekeeper", "My bees want 4 new hives. They are already buzzing about it.", ch("Too many stings", [
		-1,
		0,
		0,
		1
	], "Honey pats the old hive. Bzzzzt. Fine, fine."), ch("Build hives", [
		1,
		-1,
		0,
		0
	], "Bzzz! The bees threw a tiny hive party.", "bee-hive")),
	card("beekeeper-honey", "beekeeper", "We made 100 jars of honey! The bees also made a very tiny crown.", ch("Sell the honey", [
		0,
		3,
		-1,
		0
	], "The honey sold quickly. The bees kept the crown."), ch("Share the honey", [
		2,
		-1,
		1,
		0
	], "Sticky fingers! Sticky doors! Sticky cat! Yum!"), {
		needs: "bee-hive",
		from: 8
	}),
	card("beekeeper-swarm", "beekeeper", "A cloud of 1000 bees landed on the town hall. They are friendly. Mostly.", ch("Shoo gently", [
		0,
		0,
		-1,
		1
	], "Bzz. The bees leave in a tidy line. One waves."), ch("Let them stay", [
		1,
		0,
		1,
		-1
	], "The hall hums a tune. The mayor is wearing a bee hat.")),
	card("dragonkeeper-egg", "dragonkeeper", "I found a big warm egg in the hay! It wobbles when I sing. Can we keep it?", ch("Put it back", [
		0,
		0,
		-1,
		1
	], "Wren puts the egg back. It rolls out again. Cheeky."), ch("Keep it warm", [
		-1,
		0,
		1,
		0
	], "Wren sings a lullaby to the egg. It wobbles in time.", "dragon-egg"), { from: 3 }),
	card("dragonkeeper-hatch", "dragonkeeper", "CRACK! A baby dragon! It is one foot tall and hiccups sparks. It is very hungry.", ch("Find it a farm", [
		1,
		0,
		-2,
		0
	], "Wren waves goodbye. The baby dragon hiccups a small sad spark."), ch("Adopt it", [
		-2,
		0,
		1,
		0
	], "It ate 4 loaves of bread. Then a candle. Then a sock.", "baby-dragon"), {
		needs: "dragon-egg",
		from: 6
	}),
	card("dragonkeeper-grown", "dragonkeeper", "The dragon is horse-sized now! She sneezes sparks and keeps 30 houses warm.", ch("Too hot!", [
		0,
		0,
		-1,
		1
	], "The dragon sulks and sits on the roof to watch."), ch("Warm the town", [
		1,
		0,
		1,
		-1
	], "Toasty! She roasted chestnuts too. She burnt one. Sorry!"), {
		needs: "baby-dragon",
		from: 12
	}),
	card("cook-stew", "cook", "Shall I make a stew for 100 people? I need 30 potatoes, 12 carrots and one big spoon.", ch("Too much work", [
		1,
		0,
		-1,
		0
	], "Lupe stirs a tiny pot. It is for one very small mouse."), ch("Stir the stew", [
		-2,
		0,
		1,
		0
	], "The big spoon was used up. The stew was gone in 10 minutes.")),
	card("cook-cake", "cook", "A cake as tall as 3 cats! It needs 40 eggs and a ladder.", ch("A small cake", [
		1,
		0,
		-1,
		0
	], "A small cake. Lupe says, \"Very small.\" The cat agrees."), ch("Giant cake!", [
		-2,
		0,
		2,
		0
	], "It leaned a bit, like a tower. It still tasted great.")),
	card("cook-feast", "cook", "Queen Ysolde is coming! Feast for 50: 8 roast chickens and a mountain of peas.", ch("Just sandwiches", [
		1,
		0,
		-1,
		0
	], "Sandwiches. The queen ate one in 3 bites. She ate 40."), ch("A grand feast", [
		-2,
		0,
		1,
		0
	], "Chicken! Peas! Even the soup said hello.", "feast-ready"), {
		needs: "queen-coming",
		from: 8
	}),
	card("fortune-tea", "fortune", "My tea leaves show a big surprise coming. For 5 gold I will look more closely.", ch("I like surprises", [
		0,
		1,
		-1,
		0
	], "Opal shrugs. \"Surprises are better as surprises.\""), ch("Look closer", [
		0,
		-1,
		1,
		0
	], "The tea leaves say: \"bird\". Opal shrugs. Birds are good.", "prophecy")),
	card("fortune-bird", "fortune", "A small blue bird landed on the castle at noon, just like the tea leaves said!", ch("Shoo the bird", [
		0,
		0,
		-1,
		1
	], "The bird huffs, flaps once, then lands on Hale."), ch("Feed the bird", [
		-1,
		2,
		0,
		0
	], "It dropped a gold coin. Then it asked for more seed."), {
		needs: "prophecy",
		from: 8
	}),
	card("fortune-picnic", "fortune", "My crystal ball says it will be sunny for 4 days. Throw a picnic by the river?", ch("Stay inside", [
		1,
		0,
		-1,
		0
	], "It was sunny. Opal says, \"Told you.\""), ch("Picnic time!", [
		-1,
		0,
		1,
		0
	], "A seagull ate a whole sausage roll. Rude and funny.")),
	card("taxman-fountain", "taxman", "I counted 90 coins in the wishing fountain! Shall we take them for the treasury?", ch("Keep the wishes", [
		0,
		-1,
		2,
		0
	], "The wishes stay. Penny sighs and writes \"-1\"."), ch("Take the coins", [
		1,
		2,
		-1,
		0
	], "Splash! Penny waded in. She found a frog and 90 coins.")),
	card("taxman-hats", "taxman", "A tiny tax on hats: 1 coin each. There are 200 hats in town. Tiny, tiny tax!", ch("No hat tax", [
		0,
		-1,
		1,
		0
	], "Hats off to the town! Penny puts hers in the bin."), ch("Tax the hats", [
		1,
		3,
		-2,
		0
	], "Hats got smaller. One wore a thimble.")),
	card("ringmaster-circus", "ringmaster", "The circus has 4 elephants, 12 clowns and 1 clever flea! May we stay for 3 days?", ch("Not now", [
		1,
		0,
		-1,
		0
	], "The elephants droop. The flea tips its tiny hat."), ch("Come in!", [
		-2,
		1,
		2,
		0
	], "Clowns in the fountain! The flea jumped over a bread roll.", "circus-came")),
	card("ringmaster-return", "ringmaster", "We're back! New trick: a cannon that shoots confetti. 20 tickets for 10 gold?", ch("Sorry, no", [
		0,
		0,
		-1,
		1
	], "Dash puts the cannon away. A little confetti falls out. Poof."), ch("Fire the cannon", [
		1,
		2,
		0,
		-1
	], "Pop! Confetti in everyone's hair. The cat is covered. Pink."), {
		needs: "circus-came",
		from: 12
	}),
	card("miller-wheel", "miller", "The mill wheel turns slowly and 30 sacks of wheat are waiting.", ch("Wait a bit", [
		-1,
		1,
		0,
		0
	], "The wheat waits. The wheel spins. The wheat dozes."), ch("Oil the wheel", [
		2,
		-1,
		0,
		0
	], "Whirr! The new squeak goes \"eeeee\". Everyone likes it.")),
	card("miller-windmill", "miller", "A second windmill would grind twice the flour. It is three times taller than me.", ch("One is enough", [
		-1,
		1,
		0,
		0
	], "Ox sighs. The first windmill gets a pat."), ch("Build it", [
		2,
		-2,
		1,
		0
	], "Whoosh! Two windmills! The town feels fresh and floury.")),
	card("cat-throne", "cat", "Meow. (Sir Whiskers wants the throne for 1 hour. He is already sitting on it.)", ch("Down, please", [
		0,
		0,
		-1,
		1
	], "Sir Whiskers walks off. He flicks his tail like a very rude cape."), ch("Cat day!", [
		0,
		0,
		1,
		-1
	], "The cat wears the crown. He looks very pleased. Purr.", "cat-king")),
	card("cat-laws", "cat", "Meow. (Sir Whiskers has made 5 laws: fish for cats, naps at noon, and belly rubs.)", ch("No cat laws", [
		1,
		0,
		-1,
		0
	], "The cat gives a long, hard stare. Then he sits on your shoes."), ch("Pass the laws", [
		-1,
		0,
		1,
		0
	], "Everyone naps at noon. The cat naps hardest."), {
		needs: "cat-king",
		from: 8
	}),
	card("cat-fish", "cat", "Meow. (7 fish are missing from the kitchen. There is fur on the table.)", ch("Hide the fish", [
		1,
		0,
		-1,
		0
	], "The cat finds them anyway. Behind the cabbages."), ch("Share the fish", [
		-1,
		0,
		1,
		0
	], "Purrrr. The cat has a very round tummy.")),
	card("messenger-news", "messenger", "News from 3 villages! Reading it takes 1 hour. All of it is very exciting. Probably.", ch("Just headlines", [
		0,
		0,
		1,
		-1
	], "Zip speed-reads: \"Cows. Rain. Cows. The end.\" Good news."), ch("Read it all", [
		0,
		0,
		-1,
		1
	], "Village 2 had a cow who sang. Village 3 had a cow who didn't.")),
	card("messenger-boots", "messenger", "I ran 50 kilometres today! My boots have holes. My toes wave hello to everyone.", ch("Wear thick socks", [
		0,
		1,
		0,
		-1
	], "Zip wears 5 socks. He is not very fast now."), ch("Buy boots", [
		0,
		-1,
		1,
		0
	], "Fast boots! Zip zoomed past and left a trail of dust.")),
	card("messenger-sky", "messenger", "Cog's wings now carry my letters! 6 letters flew in 1 hour and one landed on a goat.", ch("Keep walking", [
		0,
		1,
		-1,
		0
	], "Zip trots on. The goat keeps the letter."), ch("Fund sky post", [
		0,
		-1,
		1,
		1
	], "Letters raced overhead! Zip waves from below."), {
		needs: "sky-post",
		from: 12
	}),
	card("queen-visit", "queen", "Queen Ysolde would like to visit Riverstone with her 12 coaches. May she come?", ch("Not this time", [
		0,
		0,
		-1,
		1
	], "The queen writes back: \"How rude! Well, fine. Another time.\""), ch("Welcome her!", [
		0,
		-1,
		1,
		0
	], "The red carpet comes out. It was a bit short, so we used a blanket.", "queen-coming"), { from: 6 }),
	card("queen-trade", "queen", "My kingdom has 40 wheels of cheese. Yours has 40 pies. Shall we swap for a week?", ch("Keep our pies", [
		1,
		0,
		-1,
		0
	], "The queen sniffs. \"Fine.\" She takes only 1 pie. Then 2."), ch("Swap!", [
		-1,
		1,
		1,
		0
	], "We swapped. Cheese pie! Pie cheese! Very cheesy.")),
	card("queen-return", "queen", "Your feast was the best ever! May we trade grain, 2 boats a month, as friends?", ch("Thank you, no", [
		0,
		1,
		-1,
		0
	], "The queen smiles. \"Perhaps one day.\" She takes a pie."), ch("Be friends", [
		2,
		-1,
		1,
		0
	], "The queen cheered. The grain boat is called \"Pie Friend\"."), {
		needs: "feast-ready",
		from: 12
	}),
	card("ghost-necklace", "ghost", "Whoooo... I lost my silver necklace 100 years ago. May we search the cellar?", ch("Maybe later", [
		0,
		1,
		-1,
		0
	], "Gilbert floats off, singing a tiny sad song."), ch("Search the cellar", [
		0,
		-1,
		1,
		0
	], "We found 3 spoons, 2 socks and an old key. No necklace.", "lost-necklace")),
	card("ghost-found", "ghost", "You found it! It was in a sock! Shall I haunt only on Tuesdays, or throw a ghost party?", ch("Quiet Tuesdays", [
		0,
		0,
		-1,
		1
	], "Gilbert smiles. Only Tuesdays: \"Boooo, but quietly.\""), ch("Ghost party!", [
		-1,
		0,
		1,
		-1
	], "The party was spooky and silly. Even the cat danced. Wooo!"), {
		needs: "lost-necklace",
		from: 8
	}),
	card("ghost-boo", "ghost", "I practised my BOO 8 times. It sounds like a sneeze. May I try on the guards?", ch("Boo a pillow", [
		0,
		0,
		-1,
		1
	], "Gilbert booed the pillow. The pillow did not mind."), ch("Boo the guards", [
		0,
		0,
		1,
		-1
	], "Achoo-OOO! Bryn jumped 2 metres. Then he laughed."))
];
var RIDDLES = [
	{
		who: "steward",
		ask: "The castle books are in a muddle. Could you help me with this sum?",
		meter: "gold",
		thanks: "Splendid! The books balance. Hale does a happy hop."
	},
	{
		who: "reeve",
		ask: "My farm needs counting before the sun sets. Can you help me with this?",
		meter: "food",
		thanks: "That's it! The harvest is all counted. Lovely."
	},
	{
		who: "ratcatcher",
		ask: "I counted the rats three times and got three answers. Help me with this?",
		meter: "safe",
		thanks: "Right! One less problem. Squeak, said the rat."
	},
	{
		who: "trader",
		ask: "A customer is waiting and my head is in a spin. Can you help me work this out?",
		meter: "gold",
		thanks: "Ha! You are a better trader than me. Here is a coin."
	},
	{
		who: "healer",
		ask: "I am mixing up the medicine and need to be careful. Can you help me with this?",
		meter: "safe",
		thanks: "Just right! Everyone will feel better soon."
	},
	{
		who: "builder",
		ask: "I need to measure twice and cut once. Can you help me work this out?",
		meter: "safe",
		thanks: "Perfect fit! Bram hammers in a nail and then another."
	},
	{
		who: "baker",
		ask: "My oven is hot and my head is hotter. Can you help me with this sum?",
		meter: "food",
		thanks: "Yes! Extra pies for everyone. Thank you!"
	},
	{
		who: "fisher",
		ask: "The tide is coming in and I need an answer fast. Can you help me with this?",
		meter: "food",
		thanks: "Hooray! You're a real catch. Here is a fish."
	},
	{
		who: "knight",
		ask: "Even brave knights need help sometimes. Can you help me with this one?",
		meter: "safe",
		thanks: "Brilliant! I knew you would know. Hip hip hooray!"
	},
	{
		who: "wizard",
		ask: "My spell needs an exact number or it all goes funny. Can you help me?",
		meter: "safe",
		thanks: "Abracadabra! It worked. No more frogs. For now."
	},
	{
		who: "goatherd",
		ask: "My goats keep moving and I keep losing count. Can you help me with this?",
		meter: "food",
		thanks: "Maaa-vellous! Thank you. The goats are impressed."
	},
	{
		who: "jester",
		ask: "I have a joke but the answer is a number. Can you help me work it out?",
		meter: "happy",
		thanks: "Ha ha! The best punchline: you got it right!"
	},
	{
		who: "smith",
		ask: "The iron is hot, so I need to be quick. Can you help me with this sum?",
		meter: "safe",
		thanks: "Spot on! Ingrid hits the anvil with joy. Clang!"
	},
	{
		who: "shepherd",
		ask: "The sheep got muddled again. Can you help me count and work this out?",
		meter: "food",
		thanks: "Baa-rilliant! All the sheep clapped. Sort of."
	},
	{
		who: "merchant",
		ask: "My customers are waiting and my spices are spilling. Can you help me with this?",
		meter: "gold",
		thanks: "Wonderful! A pinch of gold for you."
	},
	{
		who: "inventor",
		ask: "My latest invention needs the right numbers. Can you help me check this?",
		meter: "happy",
		thanks: "It works! Whirr, whirr, ding! Thank you!"
	},
	{
		who: "musician",
		ask: "I am counting beats in my song and lost my place. Can you help me with this?",
		meter: "happy",
		thanks: "One, two, three, four! You're in tune with maths!"
	},
	{
		who: "gardener",
		ask: "The plants need exact amounts of water. Can you help me work this out?",
		meter: "food",
		thanks: "The seeds are happy. So am I. Thank you!"
	},
	{
		who: "captain",
		ask: "The guards are lined up and I need to check the numbers. Can you help me?",
		meter: "safe",
		thanks: "Spot on! Not a number out of place. Well done!"
	},
	{
		who: "scholar",
		ask: "This book has a puzzle and the answer is a number. Can you help me?",
		meter: "happy",
		thanks: "Correct! Ada gives a very quiet, very happy cheer. Shhh!"
	},
	{
		who: "explorer",
		ask: "The map is blotchy and I need some numbers to read it. Can you help me?",
		meter: "gold",
		thanks: "You found it! X marks the spot. Rua high-fives you."
	},
	{
		who: "beekeeper",
		ask: "My bees have been busy and I lost count. Can you help me with this sum?",
		meter: "food",
		thanks: "Bzzz-illiant! A jar of honey for you!"
	},
	{
		who: "dragonkeeper",
		ask: "My dragon wants an answer before she sneezes. Can you help me with this?",
		meter: "happy",
		thanks: "Roar-some! The dragon is doing a happy wiggle."
	},
	{
		who: "cook",
		ask: "The soup pot is bubbling and I cannot find my glasses. Can you help me?",
		meter: "food",
		thanks: "Delicious answer! Lupe gives you a spoon of soup."
	},
	{
		who: "fortune",
		ask: "My crystal ball is fuzzy today. Can you help me find this answer?",
		meter: "happy",
		thanks: "The ball says: \"You are very clever!\" It is never wrong."
	},
	{
		who: "taxman",
		ask: "I have a very long list of coins. Can you help me with this one?",
		meter: "gold",
		thanks: "Right to the penny! Penny is delighted. Cling!"
	},
	{
		who: "ringmaster",
		ask: "The show starts in five minutes and the numbers are mixed up! Can you help me?",
		meter: "happy",
		thanks: "Ta-da! The show goes on! Thanks to you!"
	},
	{
		who: "miller",
		ask: "The flour is piling up and my head is dusty. Can you help me with this?",
		meter: "food",
		thanks: "Flour-ishing! That is correct. Thank you, Ox pats your back."
	},
	{
		who: "cat",
		ask: "Meow. (Sir Whiskers pushes a number puzzle off the table. Help him with it?)",
		meter: "happy",
		thanks: "Purrrr. (He knocks over a vase to say thank you.)"
	},
	{
		who: "messenger",
		ask: "I have a message to send, but it has numbers in it. Can you help me?",
		meter: "safe",
		thanks: "Message sent! Zip zoomed off in a puff of dust."
	},
	{
		who: "queen",
		ask: "A royal puzzle for you, my young friend. Can you help me with this one?",
		meter: "gold",
		thanks: "How clever! Riverstone is lucky to have you."
	},
	{
		who: "ghost",
		ask: "I have been floating over this puzzle for 100 years. Can you help me?",
		meter: "happy",
		thanks: "Wooo-hoo! Gilbert does a spooky spin of joy."
	}
];
var ENDINGS = {
	food: {
		title: "The Very Long Picnic",
		text: "Riverstone ran out of food. Everyone packed a blanket and set off on a very long picnic to find more. You led the way, and there was plenty of cheese."
	},
	gold: {
		title: "The Empty Treasure Chest",
		text: "The treasure chest echoed. The town made a deal: you take a long holiday while they save up. Nobody minded. They even made you a thank-you hat."
	},
	happy: {
		title: "The Great Grumpy Day",
		text: "Everybody got a bit grumpy and stayed home with a good book. You went to a seaside to find some fun. Next time, more cake and tickles!"
	},
	safe: {
		title: "The Wobbly Castle",
		text: "The castle gates wobbled, the bridge creaked and the guards napped. You moved to a snug little cottage nearby, with a very strong door."
	},
	full: {
		title: "The Golden Celebration",
		text: "Six whole years! Riverstone throws a golden party with fireworks, pie and the cat in a crown. Everyone cheers for the best ruler ever. Hooray!"
	}
};
//#endregion
//#region shared/decree/engine.ts
/**
* Royal Decree's rules, as pure functions (docs/DECREE-PLAN.md): the same seed and the same moves always give the same
* reign. The browser plays with these for instant feedback; the server replays the same moves to save the reign and
* give points, using only the riddle answers it marked itself.
*
* A reign is a run of cards. Every RIDDLE_EVERY-th card is a riddle (a maths question from the pupil's focus); the
* rest are villagers' requests, answered yes or no, each nudging the four meters. A meter at 0 ends the reign. Each
* new year the food goes down a little. Living through all the cards is a full reign.
*/
/** Is card number n (1-based) a riddle? */
var isRiddleTurn = (n) => n % 3 === 0;
/** The riddle slot (0-based) for card number n. */
var riddleSlot = (n) => n / 3 - 1;
/** The year (1-based) a card number falls in, and its season (0 to SEASONS − 1). */
var yearOf = (n) => Math.ceil(n / 4);
var seasonOf = (n) => (n - 1) % 4;
function pickWeighted(items, weight, random) {
	const total = items.reduce((s, t) => s + weight(t), 0);
	let r = random() * total;
	for (const t of items) {
		r -= weight(t);
		if (r < 0) return t;
	}
	return items[items.length - 1];
}
/** The card that comes next. Same reign, same card: the random numbers come from the seed and the card number. */
function nextCard(reign, deck) {
	if (reign.status !== "playing") return null;
	const n = reign.turn + 1;
	const random = seededRandom(`${reign.seed}:${n}`);
	if (isRiddleTurn(n)) return {
		kind: "riddle",
		riddle: deck.riddles[Math.floor(random() * deck.riddles.length)],
		slot: riddleSlot(n)
	};
	const open = deck.cards.filter((c) => !reign.used.includes(c.id) && (!c.needs || reign.flags.includes(c.needs)) && (c.from ?? 1) <= n);
	if (!open.length) return null;
	return {
		kind: "card",
		card: pickWeighted(open, (c) => (c.weight ?? 1) * (c.needs ? 4 : 1), random)
	};
}
var clampMeter = (v) => Math.max(0, Math.min(10, v));
/** The meters after an effect (each kept between 0 and METER_MOST). */
function applyEffect(meters, effect) {
	const out = { ...meters };
	for (const m of METERS) out[m] = clampMeter(out[m] + Math.max(-3, Math.min(3, effect[m] ?? 0)));
	return out;
}
var emptyMeter = (meters) => METERS.find((m) => meters[m] <= 0);
/** What happens after the card: winter at a new year, an empty meter ending the reign, or a full reign. */
function afterCard(reign) {
	let r = reign;
	let empty = emptyMeter(r.meters);
	if (!empty && r.turn < 24 && r.turn % 4 === 0) {
		r = {
			...r,
			meters: applyEffect(r.meters, { food: -1 })
		};
		empty = emptyMeter(r.meters);
	}
	if (empty) return {
		...r,
		status: "over",
		ending: empty
	};
	if (r.turn >= 24) return {
		...r,
		status: "full",
		ending: "full"
	};
	return r;
}
/**
* Plays one move. For a riddle, `right` says whether the server marked the answer right (false when skipped or
* wrong: nothing is lost). A move that doesn't fit the card (a side on a riddle, or the other way) is refused (null).
*/
var meet = (met, who) => met.includes(who) ? met : [...met, who];
function play(reign, deck, move, right = false) {
	const next = nextCard(reign, deck);
	if (!next) return null;
	if (next.kind === "riddle") {
		if (move !== "riddle") return null;
		const meters = right ? applyEffect(reign.meters, { [next.riddle.meter]: 2 }) : reign.meters;
		return afterCard({
			...reign,
			meters,
			turn: reign.turn + 1,
			stars: reign.stars + (right ? 1 : 0),
			met: meet(reign.met, next.riddle.who)
		});
	}
	if (move === "riddle") return null;
	const choice = next.card[move];
	return afterCard({
		...reign,
		meters: applyEffect(reign.meters, choice.effect),
		turn: reign.turn + 1,
		used: [...reign.used, next.card.id],
		met: meet(reign.met, next.card.who),
		flags: choice.sets && !reign.flags.includes(choice.sets) ? [...reign.flags, choice.sets] : reign.flags
	});
}
/** Which way each meter moves for a choice, for the hints shown while the pupil decides: −2 to +2 "arrows". */
function hintFor(choice) {
	const out = {};
	for (const m of METERS) {
		const v = choice.effect[m] ?? 0;
		if (v) out[m] = v > 0 ? Math.min(2, v) : Math.max(-2, v);
	}
	return out;
}
//#endregion
//#region shared/decree/server.ts
var DECK = {
	cards: CARDS,
	riddles: RIDDLES
};
/** The rulers a pupil can pick (Kingdom Keeper's painted rulers, copied into src/games/decree/art/rulers/). */
var LOOKS = [
	"ruler-girl-1",
	"ruler-boy-1",
	"ruler-girl-2",
	"ruler-boy-2",
	"ruler-girl-3",
	"ruler-boy-3",
	"ruler-girl-4",
	"ruler-boy-4"
];
//#endregion
//#region src/games/decree/art/people/baker-small.webp?url
var baker_small_default = new URL("baker-small-GpxhkiN7.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/baker.webp?url
var baker_default = new URL("baker-Dhpny-Oh.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/beekeeper-small.webp?url
var beekeeper_small_default = new URL("beekeeper-small-CSGSTcXv.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/beekeeper.webp?url
var beekeeper_default = new URL("beekeeper-DDmTCLpo.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/builder.webp?url
var builder_default = new URL("builder-CYVWoso-.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/captain-small.webp?url
var captain_small_default = new URL("captain-small-BgJ3e-nj.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/captain.webp?url
var captain_default = new URL("captain-PlGF9rjk.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/cat-small.webp?url
var cat_small_default = new URL("cat-small-COdhsywY.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/cat.webp?url
var cat_default = new URL("cat-CjeeL6a9.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/cook-small.webp?url
var cook_small_default = new URL("cook-small-BwXOS_Pa.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/cook.webp?url
var cook_default = new URL("cook-CNvPhisI.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/dragonkeeper-small.webp?url
var dragonkeeper_small_default = new URL("dragonkeeper-small-C0tWYDtG.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/dragonkeeper.webp?url
var dragonkeeper_default = new URL("dragonkeeper-CseGXWTl.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/explorer-small.webp?url
var explorer_small_default = new URL("explorer-small-CwunbuBG.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/explorer.webp?url
var explorer_default = new URL("explorer-BWTZBcS6.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/fisher-small.webp?url
var fisher_small_default = new URL("fisher-small-HM30EUzD.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/fisher.webp?url
var fisher_default = new URL("fisher-Bb5XW_0a.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/fortune-small.webp?url
var fortune_small_default = new URL("fortune-small-Cb7qyqok.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/fortune.webp?url
var fortune_default = new URL("fortune-DC0N0DoK.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/gardener-small.webp?url
var gardener_small_default = new URL("gardener-small-B5igsCGA.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/gardener.webp?url
var gardener_default = new URL("gardener-oBf-QoIg.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/ghost-small.webp?url
var ghost_small_default = new URL("ghost-small-DoKd19De.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/ghost.webp?url
var ghost_default = new URL("ghost-0I4rPdmt.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/goatherd-small.webp?url
var goatherd_small_default = new URL("goatherd-small-keh4KO5H.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/goatherd.webp?url
var goatherd_default = new URL("goatherd-OAx59vd3.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/healer.webp?url
var healer_default = new URL("healer-CqFknxGK.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/inventor-small.webp?url
var inventor_small_default = new URL("inventor-small-B96pESJg.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/inventor.webp?url
var inventor_default = new URL("inventor-mprg9MA3.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/jester-small.webp?url
var jester_small_default = new URL("jester-small-BX4m6w5F.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/jester.webp?url
var jester_default = new URL("jester-COokVvw6.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/knight-small.webp?url
var knight_small_default = new URL("knight-small-DKl_Gjwy.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/knight.webp?url
var knight_default = new URL("knight-DCWryy4_.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/merchant-small.webp?url
var merchant_small_default = new URL("merchant-small-DfjCYSdR.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/merchant.webp?url
var merchant_default = new URL("merchant-Dvjo8znv.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/messenger-small.webp?url
var messenger_small_default = new URL("messenger-small-DGAlbx8j.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/messenger.webp?url
var messenger_default = new URL("messenger-CJhz9OdV.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/miller-small.webp?url
var miller_small_default = new URL("miller-small-CJYPFNni.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/miller.webp?url
var miller_default = new URL("miller-DapDJ7rx.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/musician-small.webp?url
var musician_small_default = new URL("musician-small-CwYRptew.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/musician.webp?url
var musician_default = new URL("musician-Dfbe3TQ7.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/queen-small.webp?url
var queen_small_default = new URL("queen-small-pndPHygR.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/queen.webp?url
var queen_default = new URL("queen-C9EX_MAM.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/ratcatcher.webp?url
var ratcatcher_default = new URL("ratcatcher-BS6W7Z75.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/reeve.webp?url
var reeve_default = new URL("reeve-BseGIYRG.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/ringmaster-small.webp?url
var ringmaster_small_default = new URL("ringmaster-small-BZP_wTeI.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/ringmaster.webp?url
var ringmaster_default = new URL("ringmaster-Bvg3WBMe.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/scholar-small.webp?url
var scholar_small_default = new URL("scholar-small-e709crG7.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/scholar.webp?url
var scholar_default = new URL("scholar-DbYaKhEO.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/shepherd-small.webp?url
var shepherd_small_default = new URL("shepherd-small-DydbPCiG.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/shepherd.webp?url
var shepherd_default = new URL("shepherd-rgNAzcCx.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/smith-small.webp?url
var smith_small_default = new URL("smith-small-CH55O15I.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/smith.webp?url
var smith_default = new URL("smith-qM0HMH6J.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/steward.webp?url
var steward_default = new URL("steward-CN4qWBy7.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/taxman-small.webp?url
var taxman_small_default = new URL("taxman-small-Cs0v0uD_.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/taxman.webp?url
var taxman_default = new URL("taxman-i9sH6JUp.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/trader.webp?url
var trader_default = new URL("trader-w4WbZPXL.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/wizard-small.webp?url
var wizard_small_default = new URL("wizard-small-Bomq2naA.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/people/wizard.webp?url
var wizard_default = new URL("wizard-BjpVxitB.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-1-small.webp?url
var ruler_boy_1_small_default = new URL("ruler-boy-1-small-CLmq4Apj.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-1.webp?url
var ruler_boy_1_default = new URL("ruler-boy-1-DlTkzALw.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-2-small.webp?url
var ruler_boy_2_small_default = new URL("ruler-boy-2-small-C4HnOCCR.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-2.webp?url
var ruler_boy_2_default = new URL("ruler-boy-2-BOTBDYlt.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-3-small.webp?url
var ruler_boy_3_small_default = new URL("ruler-boy-3-small-BVRNWQur.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-3.webp?url
var ruler_boy_3_default = new URL("ruler-boy-3-17QObXEU.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-4-small.webp?url
var ruler_boy_4_small_default = new URL("ruler-boy-4-small-MIPfzA6-.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-boy-4.webp?url
var ruler_boy_4_default = new URL("ruler-boy-4-DjicQ7zz.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-1-small.webp?url
var ruler_girl_1_small_default = new URL("ruler-girl-1-small-0obXWhTf.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-1.webp?url
var ruler_girl_1_default = new URL("ruler-girl-1-DcB20FV8.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-2-small.webp?url
var ruler_girl_2_small_default = new URL("ruler-girl-2-small-CljZWT-7.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-2.webp?url
var ruler_girl_2_default = new URL("ruler-girl-2-B1Z87sBr.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-3-small.webp?url
var ruler_girl_3_small_default = new URL("ruler-girl-3-small-CrJvqoal.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-3.webp?url
var ruler_girl_3_default = new URL("ruler-girl-3-BzOV1eLd.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-4-small.webp?url
var ruler_girl_4_small_default = new URL("ruler-girl-4-small-CJgaai_Q.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/rulers/ruler-girl-4.webp?url
var ruler_girl_4_default = new URL("ruler-girl-4-pAVMZcj6.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-1-800.webp?url
var city_1_800_default = new URL("city-1-800-BbLz_fXc.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-1.webp?url
var city_1_default = new URL("city-1-DShKhbMW.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-2-800.webp?url
var city_2_800_default = new URL("city-2-800-CdYt4KmB.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-2.webp?url
var city_2_default = new URL("city-2-OzZaiDjC.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-3-800.webp?url
var city_3_800_default = new URL("city-3-800-DY3QcTXo.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-3.webp?url
var city_3_default = new URL("city-3-BlVJjCIU.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-4-800.webp?url
var city_4_800_default = new URL("city-4-800-DkcJm_28.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/city-4.webp?url
var city_4_default = new URL("city-4-DfRxzb1i.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/council-800.webp?url
var council_800_default = new URL("council-800-Dm8D7vNz.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/council.webp?url
var council_default = new URL("council-D9FmAjk_.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-fair-800.webp?url
var end_fair_800_default = new URL("end-fair-800-DYwPJtQh.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-fair.webp?url
var end_fair_default = new URL("end-fair-C2RyHqKC.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-good-800.webp?url
var end_good_800_default = new URL("end-good-800-BQRW0hPx.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-good.webp?url
var end_good_default = new URL("end-good-BvSVXLMK.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-hard-800.webp?url
var end_hard_800_default = new URL("end-hard-800-CtWjWPY2.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-hard.webp?url
var end_hard_default = new URL("end-hard-CyY3dFXY.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-legendary-800.webp?url
var end_legendary_800_default = new URL("end-legendary-800-BiDr6KTt.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/end-legendary.webp?url
var end_legendary_default = new URL("end-legendary-BViaDK2K.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/harvest-good-800.webp?url
var harvest_good_800_default = new URL("harvest-good-800-N-3Nm-5H.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/harvest-good.webp?url
var harvest_good_default = new URL("harvest-good-CkHwD36-.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/newcomers-800.webp?url
var newcomers_800_default = new URL("newcomers-800-C7opefyY.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/newcomers.webp?url
var newcomers_default = new URL("newcomers-BWEDj7r0.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/title-800.webp?url
var title_800_default = new URL("title-800-CPimrDYY.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art/scenes/title.webp?url
var title_default = new URL("title-b-pq639U.webp", import.meta.url).href;
//#endregion
//#region src/games/decree/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/people/baker-small.webp": baker_small_default,
	"./art/people/baker.webp": baker_default,
	"./art/people/beekeeper-small.webp": beekeeper_small_default,
	"./art/people/beekeeper.webp": beekeeper_default,
	"./art/people/builder.webp": builder_default,
	"./art/people/captain-small.webp": captain_small_default,
	"./art/people/captain.webp": captain_default,
	"./art/people/cat-small.webp": cat_small_default,
	"./art/people/cat.webp": cat_default,
	"./art/people/cook-small.webp": cook_small_default,
	"./art/people/cook.webp": cook_default,
	"./art/people/dragonkeeper-small.webp": dragonkeeper_small_default,
	"./art/people/dragonkeeper.webp": dragonkeeper_default,
	"./art/people/explorer-small.webp": explorer_small_default,
	"./art/people/explorer.webp": explorer_default,
	"./art/people/fisher-small.webp": fisher_small_default,
	"./art/people/fisher.webp": fisher_default,
	"./art/people/fortune-small.webp": fortune_small_default,
	"./art/people/fortune.webp": fortune_default,
	"./art/people/gardener-small.webp": gardener_small_default,
	"./art/people/gardener.webp": gardener_default,
	"./art/people/ghost-small.webp": ghost_small_default,
	"./art/people/ghost.webp": ghost_default,
	"./art/people/goatherd-small.webp": goatherd_small_default,
	"./art/people/goatherd.webp": goatherd_default,
	"./art/people/healer.webp": healer_default,
	"./art/people/inventor-small.webp": inventor_small_default,
	"./art/people/inventor.webp": inventor_default,
	"./art/people/jester-small.webp": jester_small_default,
	"./art/people/jester.webp": jester_default,
	"./art/people/knight-small.webp": knight_small_default,
	"./art/people/knight.webp": knight_default,
	"./art/people/merchant-small.webp": merchant_small_default,
	"./art/people/merchant.webp": merchant_default,
	"./art/people/messenger-small.webp": messenger_small_default,
	"./art/people/messenger.webp": messenger_default,
	"./art/people/miller-small.webp": miller_small_default,
	"./art/people/miller.webp": miller_default,
	"./art/people/musician-small.webp": musician_small_default,
	"./art/people/musician.webp": musician_default,
	"./art/people/queen-small.webp": queen_small_default,
	"./art/people/queen.webp": queen_default,
	"./art/people/ratcatcher.webp": ratcatcher_default,
	"./art/people/reeve.webp": reeve_default,
	"./art/people/ringmaster-small.webp": ringmaster_small_default,
	"./art/people/ringmaster.webp": ringmaster_default,
	"./art/people/scholar-small.webp": scholar_small_default,
	"./art/people/scholar.webp": scholar_default,
	"./art/people/shepherd-small.webp": shepherd_small_default,
	"./art/people/shepherd.webp": shepherd_default,
	"./art/people/smith-small.webp": smith_small_default,
	"./art/people/smith.webp": smith_default,
	"./art/people/steward.webp": steward_default,
	"./art/people/taxman-small.webp": taxman_small_default,
	"./art/people/taxman.webp": taxman_default,
	"./art/people/trader.webp": trader_default,
	"./art/people/wizard-small.webp": wizard_small_default,
	"./art/people/wizard.webp": wizard_default,
	"./art/rulers/ruler-boy-1-small.webp": ruler_boy_1_small_default,
	"./art/rulers/ruler-boy-1.webp": ruler_boy_1_default,
	"./art/rulers/ruler-boy-2-small.webp": ruler_boy_2_small_default,
	"./art/rulers/ruler-boy-2.webp": ruler_boy_2_default,
	"./art/rulers/ruler-boy-3-small.webp": ruler_boy_3_small_default,
	"./art/rulers/ruler-boy-3.webp": ruler_boy_3_default,
	"./art/rulers/ruler-boy-4-small.webp": ruler_boy_4_small_default,
	"./art/rulers/ruler-boy-4.webp": ruler_boy_4_default,
	"./art/rulers/ruler-girl-1-small.webp": ruler_girl_1_small_default,
	"./art/rulers/ruler-girl-1.webp": ruler_girl_1_default,
	"./art/rulers/ruler-girl-2-small.webp": ruler_girl_2_small_default,
	"./art/rulers/ruler-girl-2.webp": ruler_girl_2_default,
	"./art/rulers/ruler-girl-3-small.webp": ruler_girl_3_small_default,
	"./art/rulers/ruler-girl-3.webp": ruler_girl_3_default,
	"./art/rulers/ruler-girl-4-small.webp": ruler_girl_4_small_default,
	"./art/rulers/ruler-girl-4.webp": ruler_girl_4_default,
	"./art/scenes/city-1-800.webp": city_1_800_default,
	"./art/scenes/city-1.webp": city_1_default,
	"./art/scenes/city-2-800.webp": city_2_800_default,
	"./art/scenes/city-2.webp": city_2_default,
	"./art/scenes/city-3-800.webp": city_3_800_default,
	"./art/scenes/city-3.webp": city_3_default,
	"./art/scenes/city-4-800.webp": city_4_800_default,
	"./art/scenes/city-4.webp": city_4_default,
	"./art/scenes/council-800.webp": council_800_default,
	"./art/scenes/council.webp": council_default,
	"./art/scenes/end-fair-800.webp": end_fair_800_default,
	"./art/scenes/end-fair.webp": end_fair_default,
	"./art/scenes/end-good-800.webp": end_good_800_default,
	"./art/scenes/end-good.webp": end_good_default,
	"./art/scenes/end-hard-800.webp": end_hard_800_default,
	"./art/scenes/end-hard.webp": end_hard_default,
	"./art/scenes/end-legendary-800.webp": end_legendary_800_default,
	"./art/scenes/end-legendary.webp": end_legendary_default,
	"./art/scenes/harvest-good-800.webp": harvest_good_800_default,
	"./art/scenes/harvest-good.webp": harvest_good_default,
	"./art/scenes/newcomers-800.webp": newcomers_800_default,
	"./art/scenes/newcomers.webp": newcomers_default,
	"./art/scenes/title-800.webp": title_800_default,
	"./art/scenes/title.webp": title_default
});
var file = (group, name) => FILES[`./art/${group}/${name}.webp`];
function sceneArt(id) {
	const wide = file("scenes", id);
	return {
		wide,
		small: file("scenes", `${id}-800`) ?? wide
	};
}
var personArt = (who) => file("people", who);
var rulerArt = (look) => file("rulers", look);
var rulerThumb = (look) => file("rulers", `${look}-small`) ?? rulerArt(look);
//#endregion
//#region src/games/decree/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
//#region src/games/decree/HowToPlay.tsx
/**
* How to play, in plain words. Every number comes from shared/decree/config.ts, so changing a rule changes this page.
*/
var import_jsx_runtime = require_jsx_runtime();
function HowToPlayBody() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Your job" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You are the ruler of Riverstone. Villagers come to your throne one at a time, asking for things. Say yes or no." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The four meters" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Food, Gold, Happiness and Safety" }),
					" each start at ",
					5,
					" and go up to ",
					10,
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Before you choose, arrows show what will happen: ▲ goes up, ▼ goes down." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "If any meter reaches 0, your reign ends. Try to keep them all in the middle!" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Each new year, everyone has eaten through winter: Food −",
					1,
					"."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Saying yes or no" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Drag the card right for yes, or left for no." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "You can also press the two buttons, or the ← and → keys." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Maths visitors" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Every ",
				"third",
				" visitor asks a maths question. A right answer gives +",
				2,
				" to one meter and a star. A wrong answer or “Not now” costs nothing."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Winning" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"A full reign is ",
					6,
					" years of ",
					4,
					" seasons (",
					24,
					" visitors)."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"The Royal Album keeps every villager you meet (",
					CAST.length,
					" in all) and every ending you see."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Your first ",
					5,
					" reigns each day give points. Longer reigns give more."
				] })
			] })
		]
	});
}
//#endregion
//#region src/games/decree/HubButtons.tsx
/**
* Royal Decree fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit in the game's own title row instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "rd-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "rd-btn rd-btn--quiet",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "rd-btn rd-btn--quiet" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rd-btn rd-btn--quiet",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rd-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "rd-btn rd-btn--quiet" })
		]
	});
}
//#endregion
//#region src/games/decree/tutorial.ts
/**
* Royal Decree's step-by-step tutorial (James, 6 Nov 2026: "on by default, and able to be turned off"). Hale walks the
* player through the real first villager of a new reign: the meters, the year road, the card, the arrows on the
* answers, then the player makes the first choice and sees the meters move. The switch lives on the start screen and is
* kept on this device (never on the server), so turning it off sticks for that pupil's computer.
*/
var nth = "third";
var TOUR = [
	{
		spot: "none",
		text: "Welcome, Your Majesty! I’m Hale, your helper. Let me show you how to rule Riverstone."
	},
	{
		spot: "meters",
		text: "These are your four meters: Food, Gold, Happiness and Safety. If any one of them reaches 0, your reign ends!"
	},
	{
		spot: "road",
		text: `Your reign lasts 6 years. Each dot is one visitor. Reach the last dot to win!`
	},
	{
		spot: "card",
		text: "Here comes a villager. Read what they are asking for."
	},
	{
		spot: "choices",
		text: "Each answer shows what it will do. ▲ means that meter goes up. ▼ means it goes down."
	},
	{
		spot: "card",
		yourTurn: true,
		text: "Your turn! Drag the card right for yes, or left for no. You can press a button too."
	},
	{
		spot: "meters",
		text: "Look at your meters! Every choice helps something, and most cost something too."
	},
	{
		spot: "none",
		text: `Every ${nth} visitor asks a maths question. A right answer gives +2 to a meter. That’s it. Rule well!`
	}
];
/** Hale's tips during play: the first-reign ones (when the tutorial didn't run) and the low-meter warning. */
var TIPS = {
	swipe: "Drag the card right to say yes, or left to say no. You can press the buttons too.",
	arrows: "Before you choose, look at the arrows on the meters. ▲ goes up, ▼ goes down.",
	riddle: `Every ${nth} visitor needs help with a maths question. A right answer gives +2!`,
	low: (m) => `${METER_NAME[m]} is getting low! If it reaches 0, your reign ends. Look for choices with ▲ on ${METER_NAME[m]}.`
};
[
	...TOUR.map((s) => s.text),
	TIPS.swipe,
	TIPS.arrows,
	TIPS.riddle,
	...METERS.map(TIPS.low)
];
/** The words Hale's voice reads for a line: the arrows and "+1" as words. */
var spoken = (text) => text.replace(/▲ means/g, "An up arrow means").replace(/▼ means/g, "A down arrow means").replace(/▲ goes/g, "an up arrow goes").replace(/▼ goes/g, "a down arrow goes").replace(/with ▲ on/g, "with an up arrow on").replace(/\+(\d)/g, "plus $1");
var VOICE_FOLDER = "voice/decree/";
/** The step where the player makes the first choice themselves. */
var YOUR_TURN = TOUR.findIndex((s) => s.yourTurn);
var KEY = "sgh-decree-tutorial";
var VOICE_KEY = "sgh-decree-voice";
/** On unless this device turned it off. */
function tutorialOn() {
	try {
		return localStorage.getItem(KEY) !== "off";
	} catch {
		return true;
	}
}
function setTutorialOn(on) {
	try {
		if (on) localStorage.removeItem(KEY);
		else localStorage.setItem(KEY, "off");
	} catch {}
}
/** Hale's voice (Kokoro af_bella clips, see scripts/voice-clips.py): on unless this device turned it off. */
function haleVoiceOn() {
	try {
		return localStorage.getItem(VOICE_KEY) !== "off";
	} catch {
		return true;
	}
}
function setHaleVoiceOn(on) {
	try {
		if (on) localStorage.removeItem(VOICE_KEY);
		else localStorage.setItem(VOICE_KEY, "off");
	} catch {}
}
//#endregion
//#region src/games/decree/DecreePlay.tsx
/**
* Royal Decree's screens (docs/DECREE-PLAN.md): pick a ruler, then villagers come one at a time. Drag the card right
* for yes or left for no (or press the buttons, or the arrow keys); arrows on the four meters show what a choice will
* do. Every third villager asks a maths question from the pupil's focus. The browser plays ahead with the shared rules
* for instant feedback and saves to the server at the end of each year; the server replays the moves itself.
*/
var SEASON_NAMES = [
	"Spring",
	"Summer",
	"Autumn",
	"Winter"
];
var ENDING_SCENE = {
	full: "end-legendary",
	food: "end-hard",
	gold: "end-fair",
	happy: "end-fair",
	safe: "end-hard"
};
/** How far a card must be dragged to count as a choice, in pixels. */
var SWIPE_AT = 90;
function MeterIcon({ meter, size = 26 }) {
	const common = {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		"aria-hidden": true
	};
	if (meter === "food") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...common,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 22V9",
			stroke: "#7a4b12",
			strokeWidth: "2",
			strokeLinecap: "round"
		}), [
			4,
			8,
			12
		].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "9",
			cy: y + 1,
			rx: "2.4",
			ry: "3.4",
			fill: "#f2b632",
			transform: `rotate(-30 9 ${y + 1})`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "15",
			cy: y + 1,
			rx: "2.4",
			ry: "3.4",
			fill: "#f2b632",
			transform: `rotate(30 15 ${y + 1})`
		})] }, y))]
	});
	if (meter === "gold") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...common,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "9",
			fill: "#f6c431",
			stroke: "#a16207",
			strokeWidth: "2"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "5",
			fill: "none",
			stroke: "#a16207",
			strokeWidth: "1.5"
		})]
	});
	if (meter === "happy") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...common,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "12",
				cy: "12",
				r: "9.5",
				fill: "#fb923c",
				stroke: "#9a3412",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "9",
				cy: "10",
				r: "1.4",
				fill: "#4a1d06"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "15",
				cy: "10",
				r: "1.4",
				fill: "#4a1d06"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M7.5 14c1.2 2.2 7.8 2.2 9 0",
				stroke: "#4a1d06",
				strokeWidth: "1.8",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...common,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z",
			fill: "#60a5fa",
			stroke: "#1e3a8a",
			strokeWidth: "1.8"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 6v12",
			stroke: "#1e3a8a",
			strokeWidth: "1.4"
		})]
	});
}
/** The four meters, with arrows for what the choice being looked at would do. */
function MeterBar({ meters, hint, changed, spot = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: `rd-meters${spot ? " rd-spot" : ""}`,
		"aria-label": "Your kingdom",
		children: METERS.map((m) => {
			const h = hint?.[m] ?? 0;
			const c = changed?.[m] ?? 0;
			const low = meters[m] <= 2;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: `rd-meter rd-meter--${m}${low ? " is-low" : ""}${c > 0 ? " went-up" : c < 0 ? " went-down" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeterIcon, { meter: m }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rd-meter__name",
						children: METER_NAME[m]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rd-meter__track",
						role: "meter",
						"aria-valuemin": 0,
						"aria-valuemax": 10,
						"aria-valuenow": meters[m],
						"aria-label": `${METER_NAME[m]} ${meters[m]} of 10`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rd-meter__fill",
							style: { width: `${meters[m] / 10 * 100}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rd-meter__hint",
						"aria-hidden": !h,
						children: [h > 0 ? "▲".repeat(h) : h < 0 ? "▼".repeat(-h) : "", h !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rd-sr",
							children: h > 0 ? " goes up" : " goes down"
						})]
					})
				]
			}, m);
		})
	});
}
/** What a choice does, shown on its button so it is seen without hovering (tablets have no hover). */
function Effects({ choice }) {
	const h = hintFor(choice);
	const parts = METERS.filter((m) => h[m]);
	if (!parts.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "rd-fx",
		children: parts.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: h[m] > 0 ? "is-up" : "is-down",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeterIcon, {
					meter: m,
					size: 18
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: h[m] > 0 ? "▲".repeat(h[m]) : "▼".repeat(-h[m])
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rd-sr",
					children: [
						METER_NAME[m],
						" ",
						h[m] > 0 ? "up" : "down"
					]
				})
			]
		}, m))
	});
}
/** Six years of four seasons, as dots. */
function Road({ turn, spot = false }) {
	const n = Math.min(24, turn + 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rd-road${spot ? " rd-spot" : ""}`,
		"aria-label": `Year ${yearOf(n)} of 6, ${SEASON_NAMES[seasonOf(n)]}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "rd-road__label",
			children: [
				"Year ",
				yearOf(n),
				" of ",
				6,
				" · ",
				SEASON_NAMES[seasonOf(n)]
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rd-road__dots",
			"aria-hidden": "true",
			children: Array.from({ length: 24 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `rd-dot${i < turn ? " is-done" : i === turn ? " is-now" : ""}${(i + 1) % 4 === 0 ? " is-year" : ""}` }, i))
		})]
	});
}
function Portrait({ who, big = false }) {
	const v = villager(who);
	const src = personArt(who);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `rd-portrait${big ? " rd-portrait--big" : ""}`,
		src,
		alt: "",
		decoding: "async",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rd-portrait rd-portrait--badge${big ? " rd-portrait--big" : ""}`,
		"aria-hidden": "true",
		children: v?.name.replace(/^(Sir|Lady|Captain|Queen) /, "")[0] ?? "?"
	});
}
/** Hale's tip bubble (the guide for new players). */
function Tip({ children, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-tip",
		role: "status",
		children: [
			personArt("steward") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: personArt("steward"),
				alt: "",
				className: "rd-tip__face"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hale:" }),
				" ",
				children
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "rd-btn rd-btn--quiet",
				"data-key": "enter",
				onClick: onClose,
				children: "Got it"
			})
		]
	});
}
/** One step of Hale's tutorial (./tutorial.ts). The player's-turn step has no Next: they make the choice themselves. */
function TourBubble({ step, onNext, onSkip }) {
	const s = TOUR[step];
	const last = step === TOUR.length - 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-tip rd-tour",
		role: "status",
		children: [
			personArt("steward") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: personArt("steward"),
				alt: "",
				className: "rd-tip__face"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rd-tour__count",
					children: [
						"Tutorial ",
						step + 1,
						" of ",
						TOUR.length
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Hale:" }),
				" ",
				s.text
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "rd-tour__buttons",
				children: [!s.yourTurn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rd-btn rd-btn--hot",
					"data-key": "enter",
					autoFocus: true,
					onClick: onNext,
					children: last ? "Start ruling" : "Next step"
				}, step), !last && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rd-btn rd-btn--quiet",
					onClick: onSkip,
					children: "Skip the tutorial"
				})]
			})
		]
	});
}
/** A villager's request. Drag it, use the buttons, or press ← and →. */
function RequestCard({ who, text, no, yes, onChoose, onLean, locked = false, spot = "none" }) {
	const [dx, setDx] = (0, import_react.useState)(0);
	const start = (0, import_react.useRef)(null);
	const v = villager(who);
	const lean = dx > 30 ? "yes" : dx < -30 ? "no" : null;
	(0, import_react.useEffect)(() => onLean(lean), [lean, onLean]);
	const down = (e) => {
		if (e.button !== 0 || locked) return;
		start.current = e.clientX;
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const move = (e) => {
		if (start.current !== null) setDx(e.clientX - start.current);
	};
	const up = () => {
		if (start.current === null) return;
		start.current = null;
		if (dx > SWIPE_AT) onChoose("yes");
		else if (dx < -90) onChoose("no");
		setDx(0);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-deal",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `rd-card${lean ? ` is-leaning-${lean}` : ""}${spot === "card" ? " rd-spot" : ""}`,
			style: { transform: `translateX(${dx}px) rotate(${dx / 18}deg)` },
			onPointerDown: down,
			onPointerMove: move,
			onPointerUp: up,
			onPointerCancel: () => {
				start.current = null;
				setDx(0);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rd-card__lean rd-card__lean--no",
					"aria-hidden": "true",
					children: no.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rd-card__lean rd-card__lean--yes",
					"aria-hidden": "true",
					children: yes.label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
					who,
					big: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rd-card__who",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v?.name }),
						", ",
						v?.role
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rd-card__text",
					children: text
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `rd-choices${spot === "choices" ? " rd-spot" : ""}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rd-btn rd-btn--no",
				"data-key": "1",
				disabled: locked,
				onClick: () => onChoose("no"),
				onMouseEnter: () => onLean("no"),
				onMouseLeave: () => onLean(null),
				onFocus: () => onLean("no"),
				onBlur: () => onLean(null),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rd-choice__label",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "← "
						}), no.label]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Effects, { choice: no })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rd-btn rd-btn--yes",
				"data-key": "2",
				disabled: locked,
				onClick: () => onChoose("yes"),
				onMouseEnter: () => onLean("yes"),
				onMouseLeave: () => onLean(null),
				onFocus: () => onLean("yes"),
				onBlur: () => onLean(null),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "2" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rd-choice__label",
						children: [yes.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: " →"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Effects, { choice: yes })
				]
			})]
		})]
	});
}
var delta = (a, b) => {
	const out = {};
	for (const m of METERS) if (b[m] !== a[m]) out[m] = b[m] - a[m];
	return out;
};
function DecreePlay({ backend = liveDecree }) {
	const [screen, setScreen] = (0, import_react.useState)("loading");
	const [error, setError] = (0, import_react.useState)("");
	const [album, setAlbum] = (0, import_react.useState)(null);
	const [pointsLeft, setPointsLeft] = (0, import_react.useState)(0);
	const [look, setLook] = (0, import_react.useState)(LOOKS[0]);
	const [pub, setPub] = (0, import_react.useState)(null);
	const [local, setLocal] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)({});
	const [after, setAfter] = (0, import_react.useState)(null);
	const [changed, setChanged] = (0, import_react.useState)(null);
	const [lean, setLean] = (0, import_react.useState)(null);
	const [asking, setAsking] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)("idle");
	const [points, setPoints] = (0, import_react.useState)(null);
	const [tips, setTips] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [tour, setTour] = (0, import_react.useState)(null);
	const [toured, setToured] = (0, import_react.useState)(false);
	const [wantTour, setWantTour] = (0, import_react.useState)(tutorialOn);
	const [voice, setVoice] = (0, import_react.useState)(haleVoiceOn);
	const pending = (0, import_react.useRef)([]);
	const savedTurn = (0, import_react.useRef)(0);
	const heading = (0, import_react.useRef)(null);
	const root = (0, import_react.useRef)(null);
	useGameKeys(root);
	const firstReign = (album?.reigns ?? 0) === 0;
	(0, import_react.useEffect)(() => heading.current?.focus(), [screen]);
	const load = (0, import_react.useCallback)(async () => {
		setScreen("loading");
		try {
			const r = await backend.send({ action: "load" });
			setAlbum(r.album);
			setPointsLeft(r.pointReignsLeft);
			if (r.reign) {
				setPub(r.reign);
				setLocal(r.reign.reign);
				setAnswered(r.reign.answered);
				setLook(r.reign.look);
				savedTurn.current = r.reign.reign.turn;
				pending.current = [];
			}
			setScreen("start");
		} catch (e) {
			setError(e.message);
			setScreen("error");
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	async function begin() {
		setBusy(true);
		try {
			const r = await backend.send({
				action: "start",
				look
			});
			setPub(r.reign);
			setLocal(r.reign.reign);
			setAnswered({});
			savedTurn.current = 0;
			pending.current = [];
			setAfter(null);
			setChanged(null);
			setPoints(null);
			setTips([]);
			setTour(wantTour ? 0 : null);
			setToured(wantTour);
			setScreen("play");
		} catch (e) {
			setError(e.message);
			setScreen("error");
		} finally {
			setBusy(false);
		}
	}
	/** Sends the moves since the last save. At the end of a reign, the reply carries the points. */
	async function save(target) {
		if (!pub || !pending.current.length) return;
		const moves = [...pending.current];
		setSaving("saving");
		try {
			const r = await backend.send({
				action: "save",
				reign: pub.id,
				from: savedTurn.current,
				moves
			});
			pending.current = pending.current.slice(moves.length);
			savedTurn.current = r.reign.reign.turn;
			setPub(r.reign);
			if (r.reign.reign.turn === target.turn && JSON.stringify(r.reign.reign.meters) !== JSON.stringify(target.meters)) setLocal(r.reign.reign);
			if (r.reign.points !== void 0) setPoints(r.reign.points);
			setSaving("idle");
		} catch {
			setSaving("failed");
		}
	}
	function moveOn(move, right, reply) {
		if (!local) return;
		const next = play(local, DECK, move, right);
		if (!next) return;
		pending.current.push(move);
		setChanged(delta(local.meters, next.meters));
		setLocal(next);
		setLean(null);
		if (next.status !== "playing" || next.turn % 4 === 0) save(next);
		playSound(next.status === "over" ? "end" : "flick");
		setAfter(reply);
		if (!reply) afterReply(next);
	}
	function afterReply(r = local) {
		if (!r) return;
		setAfter(null);
		if (r.status !== "playing") {
			setScreen("end");
			playSound(r.status === "full" ? "win" : "end");
			return;
		}
		if (r.turn % 4 === 0) {
			setAfter({
				kind: "year",
				year: yearOf(r.turn + 1)
			});
			return;
		}
		setChanged(null);
	}
	const next = (0, import_react.useMemo)(() => local && screen === "play" ? nextCard(local, DECK) : null, [local, screen]);
	function choose(side) {
		if (!next || next.kind !== "card" || after) return;
		if (tour !== null && tour !== YOUR_TURN) return;
		const choice = next.card[side];
		if (tour === YOUR_TURN) setTour(tour + 1);
		moveOn(side, false, choice.reply ? {
			kind: "reply",
			who: next.card.who,
			text: choice.reply
		} : null);
	}
	(0, import_react.useEffect)(() => {
		if (screen !== "play" || after || asking || next?.kind !== "card" || tour !== null && tour !== YOUR_TURN) return;
		const key = (e) => {
			if (e.target instanceof HTMLInputElement) return;
			if (e.key === "ArrowLeft") choose("no");
			if (e.key === "ArrowRight") choose("yes");
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	});
	async function answer(slot, value, ms) {
		if (!pub) throw new Error("That question has gone.");
		const r = await backend.send({
			action: "answer",
			reign: pub.id,
			slot,
			value,
			ms: Math.round(ms)
		});
		setAnswered((a) => ({
			...a,
			[String(slot)]: {
				right: r.right,
				answer: r.answer
			}
		}));
		const q = pub.questions[slot];
		const meter = next?.kind === "riddle" ? next.riddle.meter : "happy";
		return {
			correct: r.right,
			fact: factText(q, r.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: r.answer,
			...r.right ? { reward: `+2 ${METER_NAME[meter]}!` } : {}
		};
	}
	const tip = (() => {
		if (!local || after || asking || screen !== "play" || tour !== null) return null;
		const show = (id, text) => tips.includes(id) ? null : {
			id,
			text
		};
		const lowMeter = METERS.find((m) => local.meters[m] <= 2);
		if (lowMeter) return show(`low-${lowMeter}`, TIPS.low(lowMeter));
		if (!firstReign || toured) return null;
		if (local.turn === 0) return show("swipe", TIPS.swipe);
		if (local.turn === 1) return show("arrows", TIPS.arrows);
		if (next?.kind === "riddle") return show("riddle", TIPS.riddle);
		return null;
	})();
	const haleSays = tour !== null ? TOUR[tour].text : tip?.text ?? null;
	(0, import_react.useEffect)(() => {
		if (voice && haleSays) speak(spoken(haleSays), VOICE_FOLDER);
	}, [voice, haleSays]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	/**
	* Every screen fills the whole window, over the hub's bar, like Star Trader (James, 18 Nov 2026). `art`: that
	* painting fills the window behind the screen (the start, the throne room, the endings); text screens keep the sky.
	*/
	const frame = (body, art, play = false) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: root,
		className: `rd${art ? " rd--art" : ""}${play ? " rd--play" : ""}`,
		style: art ? { backgroundImage: `url("${art}")` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "rd-head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rd-head__name",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Royal Decree" })]
				}), backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rd-trial",
					children: "Trial: saved on this browser only, no points"
				})]
			}),
			body,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["decree"],
				watch: points,
				off: backend.trial
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["decree"],
				watch: points,
				off: backend.trial
			})
		]
	});
	if (screen === "loading") return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rd-panel",
		role: "status",
		children: "Opening the castle doors…"
	}));
	if (screen === "error") return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-panel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				children: "Oh dear"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: error }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "rd-btn rd-btn--hot",
				"data-key": "enter",
				onClick: () => void load(),
				children: "Try again"
			})
		]
	}));
	if (screen === "howto") return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rd-panel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				children: "How to play"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "rd-btn rd-btn--hot",
				"data-key": "enter esc",
				onClick: () => setScreen("start"),
				children: "Back"
			})
		]
	}));
	if (screen === "album") {
		const met = new Set(album?.met ?? []);
		const seen = new Set(album?.endings ?? []);
		return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rd-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					ref: heading,
					tabIndex: -1,
					children: "Royal Album"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Villagers met: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						met.size,
						" of ",
						CAST.length
					] }),
					". Endings seen: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						seen.size,
						" of ",
						Object.keys(ENDINGS).length
					] }),
					"."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "rd-album",
					children: CAST.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: met.has(v.id) ? "is-met" : "is-unmet",
						children: [met.has(v.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, { who: v.id }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rd-portrait rd-portrait--badge",
							"aria-hidden": "true",
							children: "?"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: met.has(v.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							v.role
						] }) : "Not met yet" })]
					}, v.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Endings" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "rd-endings",
					children: Object.keys(ENDINGS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: seen.has(id) ? "is-seen" : "",
						children: seen.has(id) ? ENDINGS[id].title : "? ? ?"
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "rd-btn rd-btn--hot",
					"data-key": "enter esc",
					onClick: () => setScreen("start"),
					children: "Back"
				})
			]
		}));
	}
	if (screen === "start" || !local || !pub) {
		const title = sceneArt("title");
		const open = local?.status === "playing" && pub ? local : null;
		return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rd-hero",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				className: "rd-sign",
				children: "Riverstone needs a ruler"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rd-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Villagers will come to your throne, one at a time, asking for things. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Say yes or no." }),
					" Keep ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Food, Gold, Happiness and Safety" }),
					" above zero for ",
					6,
					" years!"
				] }),
				open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rd-actions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rd-btn rd-btn--hot rd-btn--big",
						"data-key": "enter",
						onClick: () => setScreen("play"),
						children: [
							"Carry on your reign (year ",
							yearOf(open.turn + 1),
							")"
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Choose your ruler" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rd-looks",
					role: "radiogroup",
					"aria-label": "Your ruler",
					children: LOOKS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "radio",
						"aria-checked": look === l,
						className: `rd-look${look === l ? " is-picked" : ""}`,
						onClick: () => setLook(l),
						"aria-label": `Ruler ${LOOKS.indexOf(l) + 1}`,
						children: rulerThumb(l) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: rulerThumb(l),
							alt: ""
						})
					}, l))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rd-actions",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `rd-btn ${open ? "" : "rd-btn--hot rd-btn--big"}`,
							"data-key": open ? void 0 : "enter",
							disabled: busy,
							onClick: () => void begin(),
							children: open ? "Start a new reign" : "Begin your reign"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rd-btn",
							onClick: () => setScreen("album"),
							children: ["Royal Album", album ? ` (${album.met.length}/${CAST.length})` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rd-btn rd-btn--quiet",
							onClick: () => setScreen("howto"),
							children: "How to play"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "rd-switch",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: wantTour,
						onChange: (e) => {
							setWantTour(e.target.checked);
							setTutorialOn(e.target.checked);
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Show me the tutorial when I start a reign" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "rd-switch",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: voice,
						onChange: (e) => {
							setVoice(e.target.checked);
							setHaleVoiceOn(e.target.checked);
							if (!e.target.checked) stopSpeaking();
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hale reads the tips out loud" })]
				}),
				!backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rd-soft",
					children: pointsLeft > 0 ? `Reigns that give points today: ${pointsLeft}.` : "You’ve had today’s points. You can still play!"
				})
			]
		})] }), title.wide);
	}
	if (screen === "end") {
		const ending = ENDINGS[local.ending ?? "full"];
		const scene = sceneArt(ENDING_SCENE[local.ending ?? "full"]);
		const newFaces = local.met.filter((w) => !(album?.met ?? []).includes(w));
		return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rd-hero",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				className: "rd-sign",
				children: ending.title
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rd-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rd-ending",
					children: ending.text
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "rd-stats",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Seasons ruled" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
							local.turn,
							" of ",
							24
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Maths stars" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "★".repeat(local.stars) || "0" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "New villagers met" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: newFaces.length })] }),
						!backend.trial && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Points" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: saving === "saving" ? "…" : points ?? 0 })] })
					]
				}),
				saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rd-warn",
					children: ["Your reign isn’t saved yet. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rd-btn",
						onClick: () => void save(local),
						children: "Try again"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rd-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rd-btn rd-btn--hot rd-btn--big",
						"data-key": "enter",
						disabled: busy || saving === "saving",
						onClick: () => void load().then(() => begin()),
						children: "Rule again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rd-btn",
						disabled: saving === "saving",
						onClick: () => void load().then(() => setScreen("album")),
						children: "Royal Album"
					})]
				})
			]
		})] }), scene.wide);
	}
	const council = sceneArt("council");
	const hint = lean && next?.kind === "card" ? hintFor(next.card[lean]) : null;
	const q = next?.kind === "riddle" ? pub.questions[next.slot] : void 0;
	const spot = tour === null ? "none" : TOUR[tour].spot;
	const endTour = () => setTour(null);
	return frame(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Road, {
			turn: local.turn,
			spot: spot === "road"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeterBar, {
			meters: local.meters,
			hint,
			changed: after ? changed : null,
			spot: spot === "meters"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rd-hall",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					ref: heading,
					tabIndex: -1,
					className: "rd-sr",
					children: "The throne room"
				}),
				rulerArt(pub.look) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "rd-ruler",
					src: rulerArt(pub.look),
					alt: ""
				}),
				tour !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TourBubble, {
					step: tour,
					onNext: () => tour + 1 < TOUR.length ? setTour(tour + 1) : endTour(),
					onSkip: endTour
				}),
				tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tip, {
					onClose: () => setTips((t) => [...t, tip.id]),
					children: tip.text
				}),
				after?.kind === "reply" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rd-after",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, { who: after.who }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rd-bubble",
							children: [
								"“",
								after.text,
								"”"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rd-btn rd-btn--hot",
							"data-key": "enter",
							autoFocus: true,
							onClick: () => afterReply(),
							children: "Next"
						})
					]
				}),
				after?.kind === "year" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rd-after rd-after--year",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rd-year",
							children: [
								"Year ",
								after.year,
								" begins!"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Everyone ate through the winter: Food −",
							1,
							"."
						] }),
						saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rd-soft",
							children: "Not saved yet: it will try again at the end of the year."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rd-btn rd-btn--hot",
							"data-key": "enter",
							autoFocus: true,
							onClick: () => {
								setAfter(null);
								setChanged(null);
							},
							children: "On we go"
						})
					]
				}),
				!after && next?.kind === "card" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestCard, {
					who: next.card.who,
					text: next.card.text,
					no: next.card.no,
					yes: next.card.yes,
					onChoose: choose,
					onLean: setLean,
					locked: tour !== null && tour !== YOUR_TURN,
					spot
				}, next.card.id),
				!after && next?.kind === "riddle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rd-deal",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rd-card rd-card--riddle",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portrait, {
								who: next.riddle.who,
								big: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rd-card__who",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: villager(next.riddle.who)?.name }),
									", ",
									villager(next.riddle.who)?.role
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rd-card__text",
								children: q ? next.riddle.ask : "I was going to ask you a puzzle, but I’ve worked it out myself!"
							}),
							q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rd-soft",
								children: [
									"A right answer: +",
									2,
									" ",
									METER_NAME[next.riddle.meter]
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rd-choices",
						children: [
							q && !answered[String(next.slot)] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rd-btn rd-btn--hot",
								"data-key": "enter",
								onClick: () => setAsking(true),
								children: ["Help ", villager(next.riddle.who)?.name]
							}),
							q && answered[String(next.slot)] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rd-btn rd-btn--hot",
								"data-key": "enter",
								onClick: () => {
									const right = answered[String(next.slot)].right;
									moveOn("riddle", right, {
										kind: "reply",
										who: next.riddle.who,
										text: right ? next.riddle.thanks : "Never mind, thank you for trying!"
									});
								},
								children: "Next"
							}),
							(!q || !answered[String(next.slot)]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rd-btn",
								"data-key": q ? "esc" : "enter",
								onClick: () => moveOn("riddle", false, {
									kind: "reply",
									who: next.riddle.who,
									text: q ? "Maybe next time!" : "Thank you anyway, Your Majesty!"
								}),
								children: q ? "Not now" : "Next"
							})
						]
					})]
				})
			]
		}),
		asking && q && next?.kind === "riddle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				...q,
				id: q.slot
			},
			title: `${villager(next.riddle.who)?.name} asks`,
			note: `A right answer gives +2 ${METER_NAME[next.riddle.meter]}.`,
			spot: "Throne room",
			onSubmit: (value, ms) => answer(next.slot, value, ms),
			onDone: (result) => {
				setAsking(false);
				moveOn("riddle", result.correct, {
					kind: "reply",
					who: next.riddle.who,
					text: result.correct ? next.riddle.thanks : "Never mind, thank you for trying!"
				});
			},
			onClose: () => setAsking(false),
			closeLabel: "Not now"
		})
	] }), council.wide, true);
}
//#endregion
export { DecreePlay };
