//#region src/games/archery/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
export { factText as t };
