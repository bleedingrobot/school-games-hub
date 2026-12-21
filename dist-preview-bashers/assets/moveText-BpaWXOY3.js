import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound } from "./AchievementPop-DOZROv5k.js";
import { n as TurnPhoneCard, r as useTouchScreen, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
/* empty css               */
//#region shared/checkers/rules.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function otherColour(colour) {
	return colour === "red" ? "white" : "red";
}
/** Which row (0 = top, Red's back row) and column (0 = left) a square is on. */
function rowCol(square) {
	const row = Math.floor((square - 1) / 4);
	const index = (square - 1) % 4;
	return {
		row,
		col: row % 2 === 0 ? index * 2 + 1 : index * 2
	};
}
/** The square number at a row and column, or null for a light square or off the board. */
function squareAt(row, col) {
	if (row < 0 || row > 7 || col < 0 || col > 7 || (row + col) % 2 === 0) return null;
	return row * 4 + Math.floor(col / 2) + 1;
}
/** The far row, where a man is crowned. */
function crownRow(colour) {
	return colour === "red" ? 7 : 0;
}
/** Red men move down the board (towards row 7), White men move up. */
function directions(piece) {
	const forward = piece.colour === "red" ? 1 : -1;
	const steps = [[forward, -1], [forward, 1]];
	if (piece.king) steps.push([-forward, -1], [-forward, 1]);
	return steps;
}
function startPosition() {
	const board = [];
	for (let square = 1; square <= 32; square++) if (square <= 12) board.push({
		colour: "red",
		king: false
	});
	else if (square >= 21) board.push({
		colour: "white",
		king: false
	});
	else board.push(null);
	return {
		board,
		turn: "red",
		quietPlies: 0
	};
}
function pieceAt(position, square) {
	return position.board[square - 1] ?? null;
}
function makeMove(path, captures, crowns) {
	return {
		path,
		captures,
		crowns,
		notation: path.join(captures.length > 0 ? "x" : "-")
	};
}
/** Every complete jump the piece on `from` can make. Each one carries on as far as it can. */
function jumpsFrom(position, from) {
	const piece = pieceAt(position, from);
	const board = [...position.board];
	board[from - 1] = null;
	const found = [];
	function explore(at, path, captured) {
		const { row, col } = rowCol(at);
		let canJump = false;
		for (const [dr, dc] of directions(piece)) {
			const over = squareAt(row + dr, col + dc);
			const land = squareAt(row + 2 * dr, col + 2 * dc);
			if (over === null || land === null) continue;
			const victim = board[over - 1];
			if (!victim || victim.colour === piece.colour || captured.includes(over) || board[land - 1]) continue;
			canJump = true;
			const nextPath = [...path, land];
			const nextCaptured = [...captured, over];
			if (!piece.king && rowCol(land).row === crownRow(piece.colour)) found.push(makeMove(nextPath, nextCaptured, true));
			else explore(land, nextPath, nextCaptured);
		}
		if (!canJump && captured.length > 0) found.push(makeMove(path, captured, false));
	}
	explore(from, [from], []);
	return found;
}
function stepsFrom(position, from) {
	const piece = pieceAt(position, from);
	const { row, col } = rowCol(from);
	const moves = [];
	for (const [dr, dc] of directions(piece)) {
		const to = squareAt(row + dr, col + dc);
		if (to === null || pieceAt(position, to)) continue;
		moves.push(makeMove([from, to], [], !piece.king && rowCol(to).row === crownRow(piece.colour)));
	}
	return moves;
}
function ownSquares(position) {
	const squares = [];
	for (let square = 1; square <= 32; square++) if (pieceAt(position, square)?.colour === position.turn) squares.push(square);
	return squares;
}
/**
* Every legal move for the side to move. If any jump is possible, only jumps are legal
* (captures are compulsory), but the player may pick whichever jump they like.
*/
function legalMoves(position) {
	const mine = ownSquares(position);
	const jumps = mine.flatMap((square) => jumpsFrom(position, square));
	if (jumps.length > 0) return jumps;
	return mine.flatMap((square) => stepsFrom(position, square));
}
/** True when the side to move has a capture, and so must take one. */
function mustCapture(position) {
	return ownSquares(position).some((square) => jumpsFrom(position, square).length > 0);
}
/** Makes a move (assumed legal: get it from legalMoves). Returns the new position. */
function applyMove(position, move) {
	const board = [...position.board];
	const from = move.path[0];
	const to = move.path[move.path.length - 1];
	const piece = board[from - 1];
	board[from - 1] = null;
	for (const square of move.captures) board[square - 1] = null;
	board[to - 1] = {
		colour: piece.colour,
		king: piece.king || move.crowns
	};
	const quiet = move.captures.length === 0 && !move.crowns;
	return {
		board,
		turn: otherColour(position.turn),
		quietPlies: quiet ? position.quietPlies + 1 : 0
	};
}
/** Finds a legal move from its notation, e.g. "11-15" or "15x24x31". Null if it isn't legal here. */
function findMove(position, notation) {
	return legalMoves(position).find((move) => move.notation === notation) ?? null;
}
/** Has the game ended by the rules? */
function boardResult(position) {
	const winner = otherColour(position.turn);
	if (ownSquares(position).length === 0) return {
		ending: "no-pieces",
		winner
	};
	if (legalMoves(position).length === 0) return {
		ending: "no-moves",
		winner
	};
	if (position.quietPlies >= 80) return {
		ending: "forty-moves",
		winner: null
	};
	return null;
}
/**
* Replays a whole game from the starting position. Fails if any move is illegal, or if
* a move comes after the game has already ended.
*/
function replay(moves) {
	let position = startPosition();
	const played = [];
	for (let i = 0; i < moves.length; i++) {
		const move = boardResult(position) ? null : findMove(position, moves[i]);
		if (!move) return {
			ok: false,
			badMoveIndex: i
		};
		position = applyMove(position, move);
		played.push(move);
	}
	return {
		ok: true,
		position,
		played,
		result: boardResult(position)
	};
}
//#endregion
//#region src/games/checkers/Board.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* The 64 squares in the order they're drawn, top-left first, from this player's side.
* Each is a dark square's number, or null for a light square.
*/
function cellsFor(orientation) {
	const cells = [];
	for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) cells.push(orientation === "white" ? squareAt(row, col) : squareAt(7 - row, 7 - col));
	return cells;
}
/** Where a square is drawn on the screen (0 = top row, 0 = left column) for this player. */
function screenRowCol(square, orientation) {
	const { row, col } = rowCol(square);
	return orientation === "white" ? {
		row,
		col
	} : {
		row: 7 - row,
		col: 7 - col
	};
}
function startsWith(path, start) {
	return start.every((square, i) => path[i] === square);
}
function Board({ position, orientation, canMove, lastMove, onMove, onHint }) {
	const [path, setPath] = (0, import_react.useState)([]);
	const [focused, setFocused] = (0, import_react.useState)(orientation === "red" ? 11 : 22);
	const squareRefs = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const cells = cellsFor(orientation);
	const allMoves = canMove ? legalMoves(position) : [];
	const jumpRequired = canMove && mustCapture(position);
	const movable = new Set(allMoves.map((m) => m.path[0]));
	const options = path.length > 0 ? allMoves.filter((m) => startsWith(m.path, path)) : [];
	const targets = new Set(options.map((m) => m.path[path.length]));
	const midJump = path.length > 1;
	const taken = new Set(options[0]?.captures.slice(0, path.length - 1) ?? []);
	(0, import_react.useEffect)(() => {
		setPath([]);
	}, [position, canMove]);
	function pick(move) {
		setPath([]);
		onHint("");
		onMove(move);
	}
	function choose(square) {
		if (!canMove) return;
		if (path.length > 0 && targets.has(square)) {
			const next = [...path, square];
			const routes = options.filter((m) => startsWith(m.path, next));
			if (routes.length === 1) pick(routes[0]);
			else {
				setPath(next);
				onHint("Keep jumping! Tap the next square.");
			}
			return;
		}
		const piece = pieceAt(position, square);
		if (piece?.colour === orientation && square !== path[0]) {
			if (movable.has(square)) {
				setPath([square]);
				onHint("");
			} else {
				setPath([]);
				onHint(jumpRequired ? "You have to jump when you can! Pick one of the glowing pieces." : "That piece is blocked. Try a different one.");
			}
			return;
		}
		if (piece && piece.colour !== orientation && path.length > 0) {
			onHint("To capture, tap the empty square on the other side of the piece you’re jumping.");
			return;
		}
		setPath([]);
		onHint("");
	}
	function moveFocus(event, square) {
		if (event.key === "Escape") {
			setPath([]);
			onHint("");
			return;
		}
		const { row, col } = screenRowCol(square, orientation);
		const options = {
			ArrowLeft: [[row, col - 2]],
			ArrowRight: [[row, col + 2]],
			ArrowUp: [[row - 1, col - 1], [row - 1, col + 1]],
			ArrowDown: [[row + 1, col + 1], [row + 1, col - 1]]
		}[event.key];
		if (!options) return;
		event.preventDefault();
		for (const [r, c] of options) {
			if (r < 0 || r > 7 || c < 0 || c > 7) continue;
			const next = cells[r * 8 + c];
			if (next === null) continue;
			setFocused(next);
			squareRefs.current.get(next)?.focus();
			return;
		}
	}
	function label(square) {
		const piece = pieceAt(position, square);
		const parts = [`Square ${square}`];
		const shown = midJump && square === path[0] ? null : piece;
		if (shown) parts.push(`${shown.colour} ${shown.king ? "king" : "piece"}${shown.colour === orientation ? " (yours)" : ""}`);
		if (midJump && square === path[path.length - 1]) parts.push(`your ${pieceAt(position, path[0]).king ? "king" : "piece"}, jumping`);
		if (taken.has(square)) parts.push("jumped");
		if (square === path[0] && !midJump) parts.push("selected");
		if (jumpRequired && path.length === 0 && movable.has(square)) parts.push("can jump");
		if (targets.has(square)) parts.push(jumpRequired ? "you can jump here" : "you can move here");
		return parts.join(", ");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "board-wrap",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "board board--checkers",
			role: "group",
			"aria-label": `Checkers board. You are ${orientation}.`,
			children: cells.map((square, index) => {
				if (square === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "board__square is-light",
					"aria-hidden": "true"
				}, `light-${index}`);
				let piece = pieceAt(position, square);
				if (midJump && square === path[0]) piece = null;
				if (midJump && square === path[path.length - 1]) piece = pieceAt(position, path[0]);
				const classes = ["board__square", "is-dark"];
				if (lastMove?.includes(square)) classes.push("is-last");
				if (square === path[path.length - 1]) classes.push("is-selected");
				if (targets.has(square)) classes.push(jumpRequired ? "is-jump-target" : "is-target");
				if (jumpRequired && path.length === 0 && movable.has(square)) classes.push("is-must-jump");
				if (canMove && piece?.colour === orientation) classes.push("is-mine");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: classes.join(" "),
					ref: (el) => {
						if (el) squareRefs.current.set(square, el);
						else squareRefs.current.delete(square);
					},
					tabIndex: square === focused ? 0 : -1,
					"aria-label": label(square),
					"aria-disabled": !canMove,
					onClick: () => {
						setFocused(square);
						choose(square);
					},
					onKeyDown: (event) => moveFocus(event, square),
					children: [piece && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `checker checker--${piece.colour}${piece.king ? " is-king" : ""}${taken.has(square) ? " is-taken" : ""}`,
						"aria-hidden": "true",
						children: piece.king && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "checker__crown",
							children: "♛"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "board__number",
						"aria-hidden": "true",
						children: square
					})]
				}, square);
			})
		})
	});
}
//#endregion
//#region src/games/checkers/CheckersWindow.tsx
/**
* Checkers' window. On computers, Chromebooks and iPads it changes nothing: the game sits on the hub page as before. On a
* phone (James, 30 Nov 2026) it fills the screen like chess, upright: the board as wide as the phone with the players and
* buttons under it, and a slim row on top for the way back to the hub, full screen and sound (phone.css). Held sideways, a
* card asks to turn it; past that card the board is as tall as the screen with everything else beside it.
*/
function CheckersWindow({ children }) {
	const { soundOn, setSoundOn } = useSound();
	useTouchScreen();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ckw",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ckw__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: "ckw-btn",
						href: "#/",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "⌂"
						}), " Hub"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ckw__title",
						"aria-hidden": "true",
						children: "🔴 Checkers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ckw__right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "ckw-btn" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ckw-btn",
							"aria-pressed": soundOn,
							onClick: () => setSoundOn(!soundOn),
							title: soundOn ? "Sound is on: tap to mute" : "Sound is off: tap to turn on",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: soundOn ? "🔊" : "🔇"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "cw-sr",
								children: "Sound"
							})]
						})]
					})
				]
			}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" })
		]
	});
}
//#endregion
//#region src/games/checkers/moveText.tsx
/** "15x24" becomes "15 × 24", which is easier to read. */
function pretty(notation) {
	return notation.replace(/x/g, " × ").replace("-", " – ");
}
/** Small checkers showing how many pieces a player has captured. */
function Captured({ count, colour, who }) {
	if (count === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "captured",
		"aria-label": `${who} captured ${count} piece${count === 1 ? "" : "s"}`,
		children: Array.from({ length: count }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `checker checker--${colour} checker--small` }, i))
	});
}
//#endregion
export { applyMove as a, legalMoves as c, rowCol as d, startPosition as f, Board as i, mustCapture as l, pretty as n, boardResult as o, CheckersWindow as r, findMove as s, Captured as t, replay as u };
