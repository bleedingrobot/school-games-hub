//#region shared/kit/help.ts
var HELP_SETTINGS = [
	"fade",
	"always",
	"off"
];
/** The teacher's setting on top of the child's own help. The game says what 'always' and 'off' show. */
var helpWithSetting = (help, setting, shown) => setting === "always" ? shown.always : setting === "off" ? shown.off : help;
/** The numbers in LEARNING-DESIGN rule 5, for a round of ten goes. The game adds its `topLevel`. */
var ROUND_OF_TEN = {
	good: 8,
	hard: 4,
	goodToFade: 2
};
//#endregion
export { ROUND_OF_TEN as n, helpWithSetting as r, HELP_SETTINGS as t };
