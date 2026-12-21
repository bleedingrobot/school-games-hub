//#region src/teacher/shortCache.ts
/**
* Today asks each game for its alerts and its hardest questions at the same moment, and both come from the same class report.
* This shares one request between them: the same key within a few seconds gets the same answer. A failed request is not kept.
*/
var KEEP_MS = 1e4;
var kept = /* @__PURE__ */ new Map();
function shortCache(key, load) {
	const now = Date.now();
	const hit = kept.get(key);
	if (hit && now - hit.at < KEEP_MS) return hit.value;
	const value = load();
	kept.set(key, {
		at: now,
		value
	});
	value.catch(() => {
		if (kept.get(key)?.value === value) kept.delete(key);
	});
	return value;
}
//#endregion
export { shortCache as t };
