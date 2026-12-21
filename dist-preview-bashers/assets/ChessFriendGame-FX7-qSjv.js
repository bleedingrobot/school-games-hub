import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as Chess, i as replay } from "./rules-BYIjcisD.js";
import { i as sideToMove, r as chessColour, t as FriendGameScreen } from "./FriendGameScreen-dh-kWTVF.js";
import { a as checkUnlocks, i as Board, n as figurine, r as ChessWindow, t as Captured } from "./moveText-CWstxt7t.js";
//#region src/games/chess/ChessFriendGame.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** After the checkmate show and the result card, a treasure chest can burst open for a new unlock. */
var CHEST_AFTER_MS = 3600;
var ENDINGS = {
	checkmate: {
		won: "Checkmate! {them}’s king is trapped. Brilliant!",
		lost: "Checkmate. {them} trapped your king this time."
	},
	stalemate: { drawn: "Stalemate! It’s someone’s turn, but they have no legal moves and aren’t in check. That’s a draw." },
	"threefold-repetition": { drawn: "The same position happened three times, so it’s a draw." },
	"fifty-moves": { drawn: "50 moves each without a capture or a pawn move, so it’s a draw." },
	"not-enough-pieces": { drawn: "There aren’t enough pieces left for anyone to checkmate, so it’s a draw." }
};
/** A chess game against another student. The server referees; this just draws it. */
function ChessFriendGame({ session }) {
	const { game, mySide, busy, act } = session;
	const [pending, setPending] = (0, import_react.useState)(null);
	const moves = (0, import_react.useMemo)(() => pending ? [...game.moves, pending] : game.moves, [game.moves, pending]);
	const chess = (0, import_react.useMemo)(() => {
		for (const list of [moves, game.moves]) {
			const replayed = replay(list);
			if (replayed.ok) return replayed.chess;
		}
		return new Chess();
	}, [moves, game.moves]);
	const finishedId = game.status === "finished" ? game.id : void 0;
	(0, import_react.useEffect)(() => {
		if (finishedId === void 0) return;
		const t = setTimeout(() => void checkUnlocks(), CHEST_AFTER_MS);
		return () => clearTimeout(t);
	}, [finishedId]);
	const history = chess.history({ verbose: true });
	const rows = [];
	history.forEach((move, i) => {
		const row = Math.floor(i / 2);
		rows[row] ??= { number: row + 1 };
		rows[row][move.color === "w" ? "first" : "second"] = figurine(move.san, move.color);
	});
	const last = history[history.length - 1];
	const captured = (by) => history.filter((m) => m.color === by && m.captured).map((m) => ({
		type: m.captured,
		colour: by === "w" ? "b" : "w"
	}));
	const myCode = mySide === "first" ? "w" : "b";
	const theirCode = myCode === "w" ? "b" : "w";
	const myTurn = game.status === "playing" && sideToMove(moves.length) === mySide;
	async function move(from, to, promotion) {
		const uci = from + to + (promotion ?? "");
		setPending(uci);
		await act({
			action: "move",
			gameId: game.id,
			move: uci,
			ply: game.moves.length
		});
		setPending(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChessWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FriendGameScreen, {
		session,
		board: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
			chess,
			orientation: chessColour(mySide),
			canMove: myTurn && !pending && !busy,
			lastMove: last ? {
				from: last.from,
				to: last.to
			} : null,
			onMove: (from, to, promotion) => void move(from, to, promotion)
		}),
		rows,
		alert: chess.inCheck() ? "Check! Your king is under attack. Keep it safe!" : null,
		endings: ENDINGS,
		lastMoveSound: !last ? null : chess.inCheck() ? "alert" : last.captured ? "capture" : "move",
		captured: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
			pieces: captured(theirCode),
			who: session.opponent?.display_name ?? "Your opponent"
		}, "them"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
			pieces: captured(myCode),
			who: "You"
		}, "me")]
	}) });
}
//#endregion
export { ChessFriendGame };
