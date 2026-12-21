//#region src/games/pipi/words.ts
var LEVEL_WORDS = {
	1: "up to 5",
	2: "6 and 7",
	3: "up to 10"
};
var WORDS = {
	/** What changes each day, for the next-part chip (src/components/NextPartChip.tsx). */
	part: "shell",
	title: "Pipi's Hidden Shells",
	wants: (name) => `The tide is coming in! Help ${name} find the pipi hiding in the sand.`,
	nextFriend: (name) => `A new beach! Help ${name} find the pipi hiding in the sand.`,
	level: (level) => `Pipi families ${LEVEL_WORDS[level]}`,
	dayCount: (day) => `Day ${day} of 30`,
	play: "Play",
	playAgain: "Play again",
	pickShell: "Tap the shell with the right number.",
	hearAgain: "Hear it again",
	goesDone: (n, of) => `${n} of ${of}`,
	altogether: (n) => `${n} altogether`,
	howManyHiding: "How many are hiding?",
	howManyAltogether: "How many altogether?",
	parts: (here, popped) => `${here} and ${popped}`,
	hereAndPopped: "here and popped up",
	howManyNow: "Splash! Now how many are hiding?",
	/** Said once in a round, when three goes in a row began with a wrong shell and the frame and outlines come back (R6). */
	outlinesBack: "Here are the outlines again to help.",
	guideStart: "Look at the sand. Then tap the shell the hand points to.",
	guideHere: "try this one",
	/** Wrong shell 2 of a go (maths review R5): the sand lifts and the split is read out. */
	lookTogether: "Let's look together.",
	nowTry: "Now you try one like it.",
	skip: "Skip",
	demoTitle: "Watch Pipi show one first.",
	goOn: "Go on",
	/** The labels of the two tides in the picture for a wrong answer that is the first tide's number. */
	firstTide: "before",
	nowTide: "now",
	yes: (n) => `Yes! ${n}!`,
	/** The tail of the finish title, after the opening for how the day went (S33). */
	shellTurned: (metal) => `A magic shell turned ${metal}.`,
	doneToday: "Come back tomorrow to change another magic shell.",
	/** The opening of the finish title and, on a pearl day, the chip: about the pipi, not about the child (S33). */
	how: {
		most: "You found the hiding pipi!",
		some: "Some were tricky and you kept going.",
		tricky: "Those were tricky ones."
	},
	/** The chip on a tricky day: a wrong first shell brings the fact's full help back. */
	trickyChip: "The tricky ones will come back with more help.",
	levelUp: (level) => `Your practice is paying off. Next time the pipi families are ${LEVEL_WORDS[level]}.`,
	/** The "what's next" card on the finish screen, once the top level is secure and Kiwi's Beanstalk is on for the class. */
	whatsNext: "You know your pairs to ten. Try Kiwi's Beanstalk.",
	tryBeanstalk: "Try Kiwi's Beanstalk",
	pearl: (name) => `All the magic shells are gold! ${name} found the Golden Pearl!`,
	wentWrong: "Something went wrong. Please try again soon.",
	home: "Home",
	voiceOn: "Voice on",
	voiceOff: "Voice off",
	pearls: (n) => `${n} Golden ${n === 1 ? "Pearl" : "Pearls"}`
};
var countTo = (n) => Array.from({ length: n }, (_, i) => i + 1).join(", ");
var are = (n) => n === 0 ? "none are" : n === 1 ? "1 is" : `${n} are`;
/** The split said out: the line for "Let's look together" after a second wrong shell. */
var lookLine = (kind, whole, showing, hiding) => kind === "altogether" ? whyLine("part", kind, whole, showing, hiding) : `${whole} is ${showing} and ${hiding}. So ${are(hiding)} hiding.`;
/**
* Why a wrong shell is wrong, said after the first wrong shell of a go (maths review R5). The numbers are the go's own,
* so a line is the same wherever the same numbers turn up (and so shares one recorded clip).
*/
function whyLine(kind, goKind, whole, showing, hiding) {
	switch (kind) {
		case "shown": return `${showing} ${showing === 1 ? "is" : "are"} showing. How many are hiding?`;
		case "whole": return `${whole} is all the pipi. Some are hiding.`;
		case "add": return `We started with ${whole}. The answer cannot be more.`;
		case "part": return `${showing} here and ${hiding} popped up. Together that is ${whole}.`;
		case "before": return `The whole stays ${whole}. Only the split changes.`;
		case "off1":
			if (goKind === "altogether") return `Let's count all of them: ${countTo(whole)}.`;
			return hiding === 0 ? "Look: none are hiding." : `Look: ${countTo(hiding)} hiding.`;
	}
}
/** The teacher's "Usual slip" phrase for each kind of wrong choice a child can make here: short, plain, after "Usual slip:" (LEARNING-DESIGN rule 9). */
var SLIP_WORDS = {
	shown: "picks the number showing",
	whole: "picks the whole when asked what is hiding",
	add: "adds the whole and the number showing",
	off1: "is one out",
	part: "picks just one part when asked how many altogether",
	before: "picks the number from the first tide"
};
//#endregion
export { whyLine as i, WORDS as n, lookLine as r, SLIP_WORDS as t };
