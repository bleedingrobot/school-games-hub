//#region shared/seededRandom.ts
/** A tiny repeatable random number generator, so "random" test games are the same every run. */
function seeded(seed) {
	return () => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return seed / 2147483648;
	};
}
//#endregion
export { seeded as t };
