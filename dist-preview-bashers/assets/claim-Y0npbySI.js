import "./ladder-DXE0-xb9.js";
import "./focus-BKraHPbi.js";
//#region shared/maths/claim.ts
function showingPack(pack) {
	let shown = null;
	const recordAnswer = (q, given, ms) => {
		shown = {
			q,
			given
		};
		try {
			return pack.recordAnswer(q, given, ms);
		} finally {
			shown = null;
		}
	};
	const onAnswer = (listener) => pack.onAnswer((a) => {
		if (!shown) return;
		const { q, given } = shown;
		listener({
			...a,
			parts: [...q.parts],
			given,
			...q.params ? { params: [...q.params] } : {}
		});
	});
	return new Proxy(pack, { get(target, prop) {
		if (prop === "recordAnswer") return recordAnswer;
		if (prop === "onAnswer") return onAnswer;
		const value = Reflect.get(target, prop, target);
		return typeof value === "function" ? value.bind(target) : value;
	} });
}
//#endregion
export { showingPack as t };
