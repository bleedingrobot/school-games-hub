import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { f as startPosition, i as Board, l as mustCapture, n as pretty, r as CheckersWindow, t as Captured, u as replay } from "./moveText-BpaWXOY3.js";
import { i as sideToMove, n as checkersColour, t as FriendGameScreen } from "./FriendGameScreen-dh-kWTVF.js";
//#region src/games/checkers/CheckersFriendGame.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ENDINGS = {
	"no-pieces": {
		won: "You captured every one of {them}’s pieces. Brilliant!",
		lost: "{them} captured all of your pieces this time."
	},
	"no-moves": {
		won: "{them}’s pieces are all blocked, so they can’t move. You win!",
		lost: "All of your pieces are blocked, so you can’t move. {them} wins this time."
	},
	"forty-moves": { drawn: "40 moves each with no capture and no new king, so it’s a draw." }
};
/** A checkers game against another student. The server referees; this just draws it. */
function CheckersFriendGame({ session }) {
	const { game, mySide, busy, act } = session;
	const [hint, setHint] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(null);
	const moves = (0, import_react.useMemo)(() => pending ? [...game.moves, pending] : game.moves, [game.moves, pending]);
	const { position, played } = (0, import_react.useMemo)(() => {
		for (const list of [moves, game.moves]) {
			const replayed = replay(list);
			if (replayed.ok) return replayed;
		}
		return {
			position: startPosition(),
			played: []
		};
	}, [moves, game.moves]);
	const rows = [];
	played.forEach((move, i) => {
		const row = Math.floor(i / 2);
		rows[row] ??= { number: row + 1 };
		rows[row][i % 2 === 0 ? "first" : "second"] = pretty(move.notation) + (move.crowns ? " ♛" : "");
	});
	const myColour = checkersColour(mySide);
	const theirColour = myColour === "red" ? "white" : "red";
	const capturedBy = (colour) => played.filter((_, i) => (i % 2 === 0 ? "red" : "white") === colour).reduce((n, m) => n + m.captures.length, 0);
	const canMove = game.status === "playing" && sideToMove(moves.length) === mySide && !pending && !busy;
	const jumpRequired = canMove && mustCapture(position);
	const last = played[played.length - 1];
	async function move(notation) {
		setPending(notation);
		await act({
			action: "move",
			gameId: game.id,
			move: notation,
			ply: game.moves.length
		});
		setPending(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckersWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FriendGameScreen, {
		session,
		board: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
			position,
			orientation: myColour,
			canMove,
			lastMove: last?.path ?? null,
			onMove: (m) => void move(m.notation),
			onHint: setHint
		}),
		rows,
		alert: jumpRequired ? "Your turn: you must jump!" : null,
		note: hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "chess-note",
			role: "alert",
			children: hint
		}) : jumpRequired ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "chess-note",
			children: "When you can jump, you have to. The pieces that can jump are glowing."
		}) : null,
		endings: ENDINGS,
		lastMoveSound: !last ? null : last.crowns ? "alert" : last.captures.length > 0 ? "capture" : "move",
		captured: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
			count: capturedBy(theirColour),
			colour: myColour,
			who: session.opponent?.display_name ?? "Your opponent"
		}, "them"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
			count: capturedBy(myColour),
			colour: theirColour,
			who: "You"
		}, "me")]
	}) });
}
//#endregion
export { CheckersFriendGame };
