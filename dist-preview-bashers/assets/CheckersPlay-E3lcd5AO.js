import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { i as refreshSaveToken, o as saveAbandonedGame, s as saveBotGame } from "./botGames-D8xilbyv.js";
import { n as useSearchParams } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { o as useGameKeys } from "./kit-Bej5Vtz7.js";
import "./botGame-BvHy3GAU.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import { a as applyMove, c as legalMoves, d as rowCol, f as startPosition, i as Board, l as mustCapture, n as pretty, o as boardResult, r as CheckersWindow, s as findMove, t as Captured, u as replay } from "./moveText-BpaWXOY3.js";
import { n as BOT_LEVELS, t as BotLevelPicker } from "./BotLevelPicker-DxhNtYPR.js";
import { t as BotPortrait } from "./BotPortrait-_ixYSjjz.js";
//#region shared/checkers/botGame.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Deciding the result of a checkers game against a bot. The website uses this to show the
* result straight away, and the save-bot-game server function runs the very same code
* before saving, so a student can't send in a pretend win.
*/
function studentMoveCount(moves, studentColour) {
	return studentColour === "red" ? Math.ceil(moves.length / 2) : Math.floor(moves.length / 2);
}
function judgeCheckersGame(report) {
	if (report.moves.length > 1e3) return {
		ok: false,
		problem: "too many moves"
	};
	const replayed = replay(report.moves);
	if (!replayed.ok) return {
		ok: false,
		problem: `illegal move at ${replayed.badMoveIndex + 1}`
	};
	const studentMoves = studentMoveCount(report.moves, report.studentColour);
	const longEnough = studentMoves >= 10;
	if (replayed.result) {
		const { ending, winner } = replayed.result;
		return {
			ok: true,
			game: {
				outcome: winner === null ? "drawn" : winner === report.studentColour ? "won" : "lost",
				reason: ending,
				studentMoves,
				countsForPoints: longEnough
			}
		};
	}
	if (report.ending === "finished") return {
		ok: false,
		problem: "the game is not over"
	};
	return {
		ok: true,
		game: {
			outcome: "lost",
			reason: report.ending,
			studentMoves,
			countsForPoints: report.ending === "resigned" && longEnough
		}
	};
}
//#endregion
//#region src/games/checkers/bot.ts
var BOT_SETTINGS = {
	"very-easy": {
		depth: 1,
		followJumps: false,
		noise: 220,
		maxPositions: 5e3
	},
	easy: {
		depth: 3,
		followJumps: false,
		noise: 40,
		maxPositions: 2e4
	},
	medium: {
		depth: 8,
		followJumps: true,
		noise: 6,
		maxPositions: 4e4
	}
};
/** What each bot is like, in words for students. */
var BOT_DESCRIPTIONS = {
	"very-easy": "Only thinks about the move it’s making right now, and often just guesses. Great for learning the rules!",
	easy: "Thinks a few moves ahead, so it spots simple jumps. It still makes mistakes you can catch.",
	medium: "Thinks six or more moves ahead and sets traps. You’ll need to plan your jumps to beat it."
};
var MAN = 100;
var KING = 150;
var WIN = 1e5;
function materialAndCount(position, colour) {
	let material = 0;
	let count = 0;
	for (const piece of position.board) {
		if (piece?.colour !== colour) continue;
		material += piece.king ? KING : MAN;
		count++;
	}
	return {
		material,
		count
	};
}
/** How good the position is for `colour`. Bigger is better. */
function evaluate(position, colour) {
	let score = 0;
	const mineKings = [];
	const theirPieces = [];
	for (let square = 1; square <= 32; square++) {
		const piece = position.board[square - 1];
		if (!piece) continue;
		const sign = piece.colour === colour ? 1 : -1;
		const { row, col } = rowCol(square);
		let value = piece.king ? KING : MAN;
		if (!piece.king) {
			const progress = piece.colour === "red" ? row : 7 - row;
			value += progress * 3;
			if (progress === 0) value += 6;
		}
		if (col >= 2 && col <= 5 && row >= 2 && row <= 5) value += 4;
		score += sign * value;
		if (piece.king && sign === 1) mineKings.push(square);
		if (sign === -1) theirPieces.push(square);
	}
	const mine = materialAndCount(position, colour);
	const theirs = materialAndCount(position, colour === "red" ? "white" : "red");
	const ahead = mine.material - theirs.material;
	score += Math.sign(ahead) * (24 - mine.count - theirs.count) * 4;
	if (ahead > 0) for (const king of mineKings) {
		const k = rowCol(king);
		let nearest = 14;
		for (const square of theirPieces) {
			const t = rowCol(square);
			nearest = Math.min(nearest, Math.max(Math.abs(k.row - t.row), Math.abs(k.col - t.col)));
		}
		score -= nearest * 3;
	}
	return score;
}
var OutOfTime = class extends Error {};
function search(position, depth, alpha, beta, ply, settings, budget) {
	if (--budget.left < 0) throw new OutOfTime();
	const moves = legalMoves(position);
	if (moves.length === 0) return -1e5 + ply;
	if (position.quietPlies >= 80) return 0;
	const jumping = moves[0].captures.length > 0;
	if (depth <= 0 && !(settings.followJumps && jumping && depth > -10)) return evaluate(position, position.turn);
	moves.sort((a, b) => b.captures.length - a.captures.length || Number(b.crowns) - Number(a.crowns));
	let best = -Infinity;
	for (const move of moves) {
		const score = -search(applyMove(position, move), depth - 1, -beta, -alpha, ply + 1, settings, budget);
		if (score > best) best = score;
		if (score > alpha) alpha = score;
		if (alpha >= beta) break;
	}
	return best;
}
/** Scores every move for the side to move, looking `depth` moves ahead. */
function scoreMoves(position, moves, depth, settings, budget) {
	return moves.map((move) => -search(applyMove(position, move), depth - 1, -Infinity, Infinity, 1, settings, budget));
}
/**
* Picks the bot's next move. Always returns a legal move. It looks 1 move ahead, then 2,
* and so on up to the bot's depth, and uses the deepest look it had time to finish.
*/
function chooseCheckersMove(position, level, random = Math.random) {
	const settings = BOT_SETTINGS[level];
	const moves = legalMoves(position);
	if (moves.length === 0 || boardResult(position)) throw new Error("No legal moves");
	if (moves.length === 1) return moves[0];
	let scores = scoreMoves(position, moves, 1, settings, { left: Infinity });
	const budget = { left: settings.maxPositions };
	const minDepth = level === "medium" ? 6 : settings.depth;
	for (let depth = 2; depth <= settings.depth; depth++) {
		const thisBudget = depth <= minDepth ? { left: Infinity } : budget;
		try {
			scores = scoreMoves(position, moves, depth, settings, thisBudget);
		} catch (error) {
			if (error instanceof OutOfTime) break;
			throw error;
		}
	}
	let bestIndex = 0;
	let bestScore = -Infinity;
	scores.forEach((score, i) => {
		const noisy = Math.abs(score) > WIN / 2 ? score : score + (random() * 2 - 1) * settings.noise;
		if (noisy > bestScore) {
			bestScore = noisy;
			bestIndex = i;
		}
	});
	return moves[bestIndex];
}
//#endregion
//#region src/games/checkers/botPictures.ts
/** The checkers bots (docs/CHECKERS-LOOK-PLAN.md): a pirate crew of a chick, a robot and a kea captain, each holding a counter. */
var CHECKERS_BOTS = {
	"very-easy": new URL("very-easy-CRwckBhS.webp", import.meta.url).href,
	easy: new URL("easy-DWPY7XLP.webp", import.meta.url).href,
	medium: new URL("medium-CD6XH5Pb.webp", import.meta.url).href
};
//#endregion
//#region src/games/checkers/botThread.ts
function onThePage(position, level) {
	return new Promise((resolve) => setTimeout(() => resolve(chooseCheckersMove(position, level)), 30));
}
function startCheckersBot() {
	let worker = null;
	try {
		worker = new Worker(new URL(
			/* @vite-ignore */
			new URL("botWorker-y97M26oV.js", import.meta.url).href,
			"" + import.meta.url
		), { type: "module" });
	} catch {
		worker = null;
	}
	let nextId = 0;
	const waiting = /* @__PURE__ */ new Map();
	if (worker) {
		worker.onmessage = (event) => {
			waiting.get(event.data.id)?.(event.data.notation);
			waiting.delete(event.data.id);
		};
		worker.onerror = () => {
			worker?.terminate();
			worker = null;
			for (const answer of waiting.values()) answer(null);
			waiting.clear();
		};
	}
	return {
		async bestMove(position, level) {
			if (!worker) return onThePage(position, level);
			const id = nextId++;
			const notation = await new Promise((resolve) => {
				waiting.set(id, resolve);
				worker.postMessage({
					id,
					position,
					level
				});
			});
			return notation && findMove(position, notation) || onThePage(position, level);
		},
		close() {
			worker?.terminate();
			worker = null;
		}
	};
}
//#endregion
//#region src/games/checkers/CheckersPlay.tsx
var import_jsx_runtime = require_jsx_runtime();
/** The bot always waits at least this long, so its moves don't appear instantly. */
var BOT_PAUSE_MS = {
	min: 600,
	extra: 700
};
var ENDING_TEXT = {
	"no-pieces": {
		won: "You captured every one of the bot’s pieces. Brilliant!",
		lost: "The bot captured all of your pieces this time."
	},
	"no-moves": {
		won: "The bot’s pieces are all blocked, so it can’t move. You win!",
		lost: "All of your pieces are blocked, so you can’t move. The bot wins this time."
	},
	"forty-moves": { drawn: "40 moves each with no capture and no new king, so it’s a draw." },
	resigned: { lost: "You resigned. Good effort. Have another go!" }
};
var RESULT_HEADLINE = {
	won: {
		emoji: "🏆",
		title: "You won!"
	},
	lost: {
		emoji: "💪",
		title: "The bot won this time"
	},
	drawn: {
		emoji: "🤝",
		title: "It’s a draw!"
	}
};
var NAME = {
	red: "Red",
	white: "White"
};
function pickColour(choice) {
	if (choice !== "random") return choice;
	return Math.random() < .5 ? "red" : "white";
}
function CheckersPlay({ level }) {
	const { profile } = useAuth();
	const { soundOn } = useSound();
	const [, setParams] = useSearchParams();
	const [colourChoice, setColourChoice] = (0, import_react.useState)("red");
	const [game, setGame] = (0, import_react.useState)(null);
	const [thinking, setThinking] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)(null);
	const [saveMessage, setSaveMessage] = (0, import_react.useState)("");
	const [confirming, setConfirming] = (0, import_react.useState)(null);
	const [showResult, setShowResult] = (0, import_react.useState)(false);
	const [hint, setHint] = (0, import_react.useState)("");
	const bot = (0, import_react.useRef)(null);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const live = (0, import_react.useRef)(null);
	const abandoned = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const soundOnRef = (0, import_react.useRef)(soundOn);
	soundOnRef.current = soundOn;
	live.current = game;
	const levelInfo = BOT_LEVELS.find((l) => l.id === (game?.level ?? level));
	(0, import_react.useEffect)(() => {
		bot.current = startCheckersBot();
		return () => {
			bot.current?.close();
			bot.current = null;
		};
	}, []);
	const { position, played } = (0, import_react.useMemo)(() => {
		const result = replay(game?.moves ?? []);
		return result.ok ? result : {
			position: startPosition(),
			played: []
		};
	}, [game?.moves]);
	const report = (0, import_react.useCallback)((g, ending) => ({
		game: "checkers",
		level: g.level,
		studentColour: g.studentColour,
		moves: g.moves,
		ending
	}), []);
	const sound = (0, import_react.useCallback)((name) => {
		if (soundOnRef.current) playSound(name);
	}, []);
	/** If the student leaves part-way through (and has moved), record it as unfinished. */
	const recordIfAbandoned = (0, import_react.useCallback)(() => {
		const g = live.current;
		if (!g || g.judged || abandoned.current.has(g.id)) return;
		if (!(g.moves.length > (g.studentColour === "red" ? 0 : 1))) return;
		abandoned.current.add(g.id);
		saveAbandonedGame(report(g, "abandoned"));
	}, [report]);
	(0, import_react.useEffect)(() => {
		window.addEventListener("pagehide", recordIfAbandoned);
		return () => {
			window.removeEventListener("pagehide", recordIfAbandoned);
			recordIfAbandoned();
		};
	}, [recordIfAbandoned]);
	const save = (0, import_react.useCallback)(async (g, ending) => {
		if (abandoned.current.has(g.id)) {
			setSaveStatus("left");
			return;
		}
		setSaveStatus("saving");
		try {
			await saveBotGame(report(g, ending));
			setSaveStatus("saved");
		} catch (error) {
			setSaveMessage(error instanceof FriendlyError ? error.message : "We couldn't save this game.");
			setSaveStatus("error");
		}
	}, [report]);
	const finish = (0, import_react.useCallback)((g, ending) => {
		const judged = judgeCheckersGame(report(g, ending));
		if (!judged.ok) return;
		const done = {
			...g,
			judged: judged.game
		};
		setGame(done);
		setConfirming(null);
		setShowResult(true);
		setHint("");
		sound(judged.game.outcome === "won" ? "win" : "end");
		save(done, ending);
	}, [
		report,
		save,
		sound
	]);
	const addMove = (0, import_react.useCallback)((g, notation) => {
		const check = replay(g.moves);
		if (!check.ok) return;
		const move = findMove(check.position, notation);
		if (!move) return;
		const next = {
			...g,
			moves: [...g.moves, notation]
		};
		setGame(next);
		sound(move.crowns ? "alert" : move.captures.length > 0 ? "capture" : "move");
		const after = replay(next.moves);
		if (after.ok && after.result) finish(next, "finished");
	}, [finish, sound]);
	function start() {
		recordIfAbandoned();
		refreshSaveToken();
		setGame({
			id: Date.now(),
			level,
			studentColour: pickColour(colourChoice),
			moves: [],
			judged: null
		});
		setSaveStatus(null);
		setConfirming(null);
		setShowResult(false);
		setHint("");
	}
	/** Same bot, same colour, fresh board. */
	function rematch() {
		if (!game) return;
		refreshSaveToken();
		setGame({
			id: Date.now(),
			level: game.level,
			studentColour: game.studentColour,
			moves: [],
			judged: null
		});
		setSaveStatus(null);
		setConfirming(null);
		setShowResult(false);
		setHint("");
	}
	const botsTurn = !!game && !game.judged && position.turn !== game.studentColour;
	(0, import_react.useEffect)(() => {
		if (!game || !botsTurn) return;
		let cancelled = false;
		setThinking(true);
		const pause = new Promise((resolve) => setTimeout(resolve, BOT_PAUSE_MS.min + Math.random() * BOT_PAUSE_MS.extra));
		const thinkingAbout = position;
		bot.current ??= startCheckersBot();
		bot.current.bestMove(thinkingAbout, game.level).then(async (move) => {
			await pause;
			if (cancelled || live.current?.id !== game.id) return;
			setThinking(false);
			addMove(live.current, move.notation);
		});
		return () => {
			cancelled = true;
			setThinking(false);
		};
	}, [
		game?.id,
		game?.moves.length,
		botsTurn
	]);
	if (!game) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckersWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "chess-setup",
		"aria-labelledby": "setup-title",
		ref: rootRef,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			id: "setup-title",
			className: "page-title",
			children: "🔴 Checkers vs bot"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chess-setup__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotLevelPicker, {
					name: "checkers-level",
					legend: "Pick your bot",
					value: level,
					onChange: (next) => setParams({ bot: next }, { replace: true })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-setup__bot has-pic",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotPortrait, {
						pictures: CHECKERS_BOTS,
						level,
						big: true
					}, level), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [levelInfo.label, " bot:"] }),
						" ",
						BOT_DESCRIPTIONS[level]
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					className: "level-picker",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: "Your pieces" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "level-picker__options",
						children: [
							["red", "Red (you go first)"],
							["white", "White"],
							["random", "Surprise me"]
						].map(([value, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "level-picker__option",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "checkers-colour",
								value,
								checked: colourChoice === value,
								onChange: () => setColourChoice(value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: text })]
						}, value))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--play chess-setup__start",
					"data-key": "enter",
					onClick: start,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "▶"
					}), " Start game"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-setup__help",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "How to play:" }), " tap one of your pieces, then tap a dot to move it there. Pieces move diagonally forwards. Jump over the bot’s pieces to capture them."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "The big rule:" }),
						" if you can jump, you must! Reach the far side to get a crowned king, which can move backwards too.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kb-hint",
							children: "With a keyboard, use the arrow keys and press Enter."
						})
					] })]
				})
			]
		})]
	}) });
	const judged = game.judged;
	const studentTurn = !judged && !botsTurn;
	const jumpRequired = studentTurn && mustCapture(position);
	const rows = [];
	played.forEach((move, i) => {
		const row = Math.floor(i / 2);
		rows[row] ??= { number: row + 1 };
		rows[row][i % 2 === 0 ? "red" : "white"] = pretty(move.notation) + (move.crowns ? " ♛" : "");
	});
	const capturedBy = (colour) => played.filter((_, i) => (i % 2 === 0 ? "red" : "white") === colour).reduce((n, m) => n + m.captures.length, 0);
	const botColour = game.studentColour === "red" ? "white" : "red";
	const lastPlayed = played[played.length - 1];
	let status;
	if (judged) status = RESULT_HEADLINE[judged.outcome].title;
	else if (thinking || botsTurn) status = `${levelInfo.label} bot is thinking…`;
	else if (jumpRequired) status = "Your turn: you must jump!";
	else status = "Your turn";
	const headline = judged && RESULT_HEADLINE[judged.outcome];
	const explanation = judged && ENDING_TEXT[judged.reason]?.[judged.outcome];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckersWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "chess-game",
		ref: rootRef,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chess-game__board",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
					position,
					orientation: game.studentColour,
					canMove: studentTurn,
					lastMove: lastPlayed?.path ?? null,
					onMove: (move) => addMove(game, move.notation),
					onHint: setHint
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["checkers"],
					watch: saveStatus === "saved" && showResult ? game?.id ?? null : null
				}),
				judged && showResult && headline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "chess-result",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "result-title",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `chess-result__card chess-result__card--${judged.outcome}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "chess-result__emoji",
								"aria-hidden": "true",
								children: headline.emoji
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "result-title",
								children: headline.title
							}),
							explanation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: explanation }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "chess-result__save",
								role: "status",
								children: [
									saveStatus === "saving" && "Saving your game…",
									saveStatus === "saved" && "✓ Saved to your games",
									saveStatus === "left" && "This game was already recorded as unfinished.",
									saveStatus === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										saveMessage,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "link-button",
											onClick: () => void save(game, judged.reason === "resigned" ? "resigned" : "finished"),
											children: "Try again"
										})
									] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "chess-result__buttons",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--primary",
										"data-key": "enter",
										onClick: rematch,
										autoFocus: true,
										children: "Rematch"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "button button--light",
										"data-key": "esc",
										onClick: () => setShowResult(false),
										children: "Look at the board"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "link-button",
										onClick: () => setGame(null),
										children: "Change bot or colour"
									})
								]
							})
						]
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "chess-game__side",
			"aria-label": "Game information",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `player-card${botsTurn ? " is-turn" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "player-card__bot has-pic",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotPortrait, {
								pictures: CHECKERS_BOTS,
								level: game.level,
								thinking: botsTurn && !judged
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							title: BOT_DESCRIPTIONS[game.level],
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [levelInfo.label, " bot"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "player-card__colour",
								children: NAME[botColour]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
							count: capturedBy(botColour),
							colour: game.studentColour,
							who: "The bot"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `player-card${studentTurn ? " is-turn" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: profile?.avatar,
							size: 48
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile?.display_name ?? "You" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "player-card__colour",
							children: [NAME[game.studentColour], " (you)"]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
							count: capturedBy(game.studentColour),
							colour: botColour,
							who: "You"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `turn-status${jumpRequired ? " is-check" : ""}`,
					role: "status",
					"aria-live": "polite",
					children: status
				}),
				jumpRequired && !hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "chess-note",
					children: "When you can jump, you have to. The pieces that can jump are glowing."
				}),
				hint && !judged && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "chess-note",
					role: "alert",
					children: hint
				}),
				judged ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						"data-key": "enter",
						onClick: rematch,
						children: "Rematch"
					}), !showResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => setShowResult(true),
						children: "Show result"
					})]
				}) : confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-confirm",
					role: "group",
					"aria-label": "Are you sure?",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: confirming === "resign" ? "Give up this game? It will count as a loss." : "Start a new game? This one will count as unfinished." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chess-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--danger",
							onClick: () => confirming === "resign" ? finish(game, "resigned") : start(),
							children: confirming === "resign" ? "Yes, resign" : "Yes, start again"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							"data-key": "esc",
							onClick: () => setConfirming(null),
							autoFocus: true,
							children: "Keep playing"
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => setConfirming("new"),
						children: "New game"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: () => setConfirming("resign"),
						children: "🏳️ Resign"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "move-list",
					"aria-labelledby": "moves-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "moves-title",
						children: "Moves"
					}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "move-list__empty",
						children: game.studentColour === "red" ? "You go first. Red always starts!" : "The bot goes first. Red always starts!"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "move-list__number",
							children: [row.number, "."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.red }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.white ?? "" })
					] }, row.number)) })]
				})
			]
		})]
	}) });
}
//#endregion
export { CheckersPlay };
