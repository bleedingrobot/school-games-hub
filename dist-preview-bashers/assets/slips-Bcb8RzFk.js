//#region shared/kit/slips.ts
/**
* For each go, the kind of its first wrong tap, or null when it was right first time (or never reached). A right tap moves on
* to the next go; later wrong taps on the same go are not counted, only the first.
*/
function slipsOf(goes, taps) {
	const slips = goes.map(() => null);
	let at = 0;
	let tried = false;
	for (const { pick } of taps) {
		const go = goes[at];
		if (!go) break;
		if (pick === go.answer) {
			at++;
			tried = false;
			continue;
		}
		if (!tried) slips[at] = go.kindOf(pick);
		tried = true;
	}
	return slips;
}
/**
* The commonest kind in a list of slips (nulls are right-first-time goes and are ignored), only if it was seen at least `min`
* times; null otherwise, including when two kinds tie, so the line is "no single slip stands out yet".
*/
function topSlip(slips, min = 3) {
	const counts = /* @__PURE__ */ new Map();
	for (const s of slips) if (s) counts.set(s, (counts.get(s) ?? 0) + 1);
	const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
	if (!ranked.length || ranked[0][1] < min) return null;
	if (ranked[1] && ranked[1][1] === ranked[0][1]) return null;
	return ranked[0][0];
}
//#endregion
export { topSlip as n, slipsOf as t };
