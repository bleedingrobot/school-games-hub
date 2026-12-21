import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { i as refreshSaveToken, o as saveAbandonedGame, s as saveBotGame } from "./botGames-D8xilbyv.js";
import { n as useSearchParams } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import "./botGame-BvHy3GAU.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import { a as Chess, i as replay, n as legalUciMoves, r as playUci, t as boardResult } from "./rules-BYIjcisD.js";
import { n as BOT_LEVELS, t as BotLevelPicker } from "./BotLevelPicker-DxhNtYPR.js";
import { t as BotPortrait } from "./BotPortrait-_ixYSjjz.js";
import { a as checkUnlocks, i as Board, n as figurine, r as ChessWindow, t as Captured } from "./moveText-CWstxt7t.js";
//#region shared/chess/botGame.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Deciding the result of a game against a bot. The website uses this to show the result
* straight away, and the server runs the very same code before saving, so a student
* can't send in a pretend win.
*/
function studentMoveCount(moves, studentColour) {
	return studentColour === "white" ? Math.ceil(moves.length / 2) : Math.floor(moves.length / 2);
}
function judgeBotGame(report) {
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
//#region src/games/chess/botPictures.ts
/** The chess bots (docs/CHESS-LOOK-PLAN.md stage 5): a chick, a robot and a wizard, each holding a chess piece. */
var CHESS_BOTS = {
	"very-easy": new URL("very-easy-CoxyXmKK.webp", import.meta.url).href,
	easy: new URL("easy-BiYrsxLO.webp", import.meta.url).href,
	medium: new URL("medium-CHE76Wr7.webp", import.meta.url).href
};
//#endregion
//#region src/games/chess/bot.ts
var BOT_SETTINGS = {
	"very-easy": {
		engine: null,
		randomMoveChance: 1
	},
	easy: {
		engine: {
			skill: 0,
			depth: 3
		},
		randomMoveChance: .2
	},
	medium: {
		engine: {
			skill: 6,
			depth: 8
		},
		randomMoveChance: 0
	}
};
/** What each bot is like, in words for students. */
var BOT_DESCRIPTIONS = {
	"very-easy": "Plays almost any move it can find. It loves grabbing pieces, but it never thinks ahead.",
	easy: "Thinks a couple of moves ahead, but often misses things. Watch out for its traps!",
	medium: "Thinks carefully and doesn’t give much away. You’ll need a plan to beat it."
};
/** A random legal move. Captures are three times as likely as other moves. */
function randomishMove(chess, random = Math.random) {
	const moves = chess.moves({ verbose: true });
	if (moves.length === 0) throw new Error("No legal moves");
	const weights = moves.map((m) => m.captured ? 3 : 1);
	let pick = random() * weights.reduce((a, b) => a + b, 0);
	for (let i = 0; i < moves.length; i++) {
		pick -= weights[i];
		if (pick < 0) return moves[i].from + moves[i].to + (moves[i].promotion ?? "");
	}
	const last = moves[moves.length - 1];
	return last.from + last.to + (last.promotion ?? "");
}
/** If the engine takes longer than this, something is wrong with it. */
var ENGINE_TIMEOUT_MS = 1e4;
var EngineTrouble = class extends Error {};
/**
* Picks the bot's next move. Always returns a legal move. If the engine breaks or takes
* far too long, it throws EngineTrouble so the page can switch to random moves.
*/
async function chooseBotMove(chess, level, engine, random = Math.random) {
	const settings = BOT_SETTINGS[level];
	if (!settings.engine || !engine || random() < settings.randomMoveChance) return randomishMove(chess, random);
	let timer;
	const tooSlow = new Promise((_, reject) => {
		timer = setTimeout(() => reject(new EngineTrouble("engine timed out")), ENGINE_TIMEOUT_MS);
	});
	try {
		const suggestion = await Promise.race([engine.bestMove(chess.fen(), settings.engine), tooSlow]);
		return suggestion && legalUciMoves(chess).includes(suggestion) ? suggestion : randomishMove(chess, random);
	} catch {
		throw new EngineTrouble("engine failed");
	} finally {
		clearTimeout(timer);
	}
}
//#endregion
//#region src/games/chess/stockfish.ts
var UciEngine = class {
	channel;
	queue = Promise.resolve();
	waiting = null;
	ready;
	constructor(channel) {
		this.channel = channel;
		channel.onLine = (line) => this.waiting?.(line);
		this.ready = this.request("uci", (line) => line === "uciok").then(() => void 0);
	}
	/** Sends a command and resolves with the first reply line that `done` accepts. */
	request(command, done) {
		return new Promise((resolve) => {
			this.waiting = (line) => {
				if (done(line)) {
					this.waiting = null;
					resolve(line);
				}
			};
			this.channel.send(command);
		});
	}
	/** One search at a time: later calls wait their turn. */
	bestMove(fen, settings) {
		const run = async () => {
			await this.ready;
			this.channel.send(`setoption name Skill Level value ${settings.skill}`);
			this.channel.send(`position fen ${fen}`);
			const move = (await this.request(`go depth ${settings.depth}`, (l) => l.startsWith("bestmove"))).split(/\s+/)[1];
			return move && move !== "(none)" ? move : null;
		};
		const result = this.queue.then(run, run);
		this.queue = result.catch(() => void 0);
		return result;
	}
	newGame() {
		this.channel.send("ucinewgame");
	}
	close() {
		this.channel.close();
	}
};
/** Starts Stockfish in a Web Worker. Returns null if this browser can't run it. */
function startBrowserStockfish() {
	try {
		const url = new URL("stockfish/stockfish-19-lite-single.js", document.baseURI);
		const worker = new Worker(url);
		const channel = {
			send: (command) => worker.postMessage(command),
			onLine: null,
			close: () => worker.terminate()
		};
		worker.onmessage = (event) => channel.onLine?.(String(event.data));
		return new UciEngine(channel);
	} catch {
		return null;
	}
}
//#endregion
//#region src/games/chess/ChessPlay.tsx
var import_jsx_runtime = require_jsx_runtime();
/** After a checkmate, the king topples and fireworks go off before the result card shows. */
var MATE_PAUSE_MS = 2200;
/** The bot always waits at least this long, so its moves don't appear instantly. */
var BOT_PAUSE_MS = {
	min: 600,
	extra: 700
};
/** The result card shows for this long before a treasure chest (a new unlock) can burst open over it. */
var CHEST_AFTER_MS = 1400;
var ENDING_TEXT = {
	checkmate: {
		won: "Checkmate! The bot’s king is trapped. Brilliant!",
		lost: "Checkmate. The bot trapped your king this time."
	},
	stalemate: { drawn: "Stalemate! It’s someone’s turn, but they have no legal moves and aren’t in check. That’s a draw." },
	"threefold-repetition": { drawn: "The same position happened three times, so it’s a draw." },
	"fifty-moves": { drawn: "50 moves each without a capture or a pawn move, so it’s a draw." },
	"not-enough-pieces": { drawn: "There aren’t enough pieces left for anyone to checkmate, so it’s a draw." },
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
function pickColour(choice) {
	if (choice !== "random") return choice;
	return Math.random() < .5 ? "white" : "black";
}
function lastMoveOf(chess) {
	const history = chess.history({ verbose: true });
	const last = history[history.length - 1];
	return last ? {
		from: last.from,
		to: last.to
	} : null;
}
function ChessPlay({ level }) {
	const { profile } = useAuth();
	const { soundOn } = useSound();
	const [, setParams] = useSearchParams();
	const [colourChoice, setColourChoice] = (0, import_react.useState)("white");
	const [game, setGame] = (0, import_react.useState)(null);
	const [thinking, setThinking] = (0, import_react.useState)(false);
	const [saveStatus, setSaveStatus] = (0, import_react.useState)(null);
	const [saveMessage, setSaveMessage] = (0, import_react.useState)("");
	const [confirming, setConfirming] = (0, import_react.useState)(null);
	const [showResult, setShowResult] = (0, import_react.useState)(false);
	const [engineBroken, setEngineBroken] = (0, import_react.useState)(false);
	const engine = (0, import_react.useRef)(null);
	const live = (0, import_react.useRef)(null);
	const abandoned = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const soundOnRef = (0, import_react.useRef)(soundOn);
	soundOnRef.current = soundOn;
	live.current = game;
	const levelInfo = BOT_LEVELS.find((l) => l.id === (game?.level ?? level));
	(0, import_react.useEffect)(() => {
		engine.current = startBrowserStockfish();
		return () => {
			engine.current?.close();
			engine.current = null;
		};
	}, []);
	const chess = (0, import_react.useMemo)(() => {
		if (!game) return new Chess();
		const replayed = replay(game.moves);
		return replayed.ok ? replayed.chess : new Chess();
	}, [game]);
	const report = (0, import_react.useCallback)((g, ending) => ({
		game: "chess",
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
		if (!(g.moves.length > (g.studentColour === "white" ? 0 : 1))) return;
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
		const judged = judgeBotGame(report(g, ending));
		if (!judged.ok) return;
		const done = {
			...g,
			judged: judged.game
		};
		setGame(done);
		setConfirming(null);
		if (judged.game.reason === "checkmate") {
			setShowResult(false);
			setTimeout(() => {
				if (live.current?.id === g.id) setShowResult(true);
			}, MATE_PAUSE_MS);
		} else setShowResult(true);
		sound(judged.game.outcome === "won" ? "win" : "end");
		save(done, ending);
	}, [
		report,
		save,
		sound
	]);
	const addMove = (0, import_react.useCallback)((g, uci) => {
		const check = replay(g.moves);
		if (!check.ok) return;
		const move = playUci(check.chess, uci);
		if (!move) return;
		const next = {
			...g,
			moves: [...g.moves, uci]
		};
		setGame(next);
		sound(check.chess.inCheck() ? "alert" : move.captured ? "capture" : "move");
		if (boardResult(check.chess)) finish(next, "finished");
	}, [finish, sound]);
	function start() {
		recordIfAbandoned();
		engine.current?.newGame();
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
	}
	const botsTurn = !!game && !game.judged && (chess.turn() === "w" ? "white" : "black") !== game.studentColour;
	const savedGameId = saveStatus === "saved" && showResult ? game?.id : void 0;
	(0, import_react.useEffect)(() => {
		if (savedGameId === void 0) return;
		const t = setTimeout(() => void checkUnlocks(), CHEST_AFTER_MS);
		return () => clearTimeout(t);
	}, [savedGameId]);
	(0, import_react.useEffect)(() => {
		if (!game || !botsTurn) return;
		let cancelled = false;
		setThinking(true);
		const pause = new Promise((resolve) => setTimeout(resolve, BOT_PAUSE_MS.min + Math.random() * BOT_PAUSE_MS.extra));
		const thinkingFor = new Chess(chess.fen());
		chooseBotMove(thinkingFor, game.level, engineBroken ? null : engine.current).catch(() => {
			setEngineBroken(true);
			return randomishMove(thinkingFor);
		}).then(async (move) => {
			await pause;
			if (cancelled || live.current?.id !== game.id) return;
			setThinking(false);
			addMove(live.current, move);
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
	if (!game) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChessWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "chess-setup",
		"aria-labelledby": "setup-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			id: "setup-title",
			className: "page-title",
			children: "♟️ Chess vs bot"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chess-setup__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotLevelPicker, {
					name: "chess-level",
					legend: "Pick your bot",
					value: level,
					onChange: (next) => setParams({ bot: next }, { replace: true })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-setup__bot has-pic",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotPortrait, {
						pictures: CHESS_BOTS,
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
							["white", "White (you go first)"],
							["black", "Black"],
							["random", "Surprise me"]
						].map(([value, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "level-picker__option",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "chess-colour",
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "chess-setup__help",
					children: [
						"How to move: tap one of your pieces, then tap a dot to move it there.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kb-hint",
							children: "With a keyboard, use the arrow keys and press Enter."
						})
					]
				})
			]
		})]
	}) });
	const judged = game.judged;
	const studentTurn = !judged && !botsTurn;
	const history = chess.history({ verbose: true });
	const rows = [];
	history.forEach((move, i) => {
		const row = Math.floor(i / 2);
		rows[row] ??= { number: row + 1 };
		rows[row][move.color === "w" ? "white" : "black"] = figurine(move.san, move.color);
	});
	const captured = (by) => history.filter((m) => m.color === by && m.captured).map((m) => ({
		type: m.captured,
		colour: by === "w" ? "b" : "w"
	}));
	const studentCode = game.studentColour === "white" ? "w" : "b";
	const botCode = studentCode === "w" ? "b" : "w";
	let status;
	if (judged) status = RESULT_HEADLINE[judged.outcome].title;
	else if (thinking || botsTurn) status = `${levelInfo.label} bot is thinking…`;
	else if (chess.inCheck()) status = "Check! Your king is under attack. Keep it safe!";
	else status = "Your turn";
	const headline = judged && RESULT_HEADLINE[judged.outcome];
	const explanation = judged && ENDING_TEXT[judged.reason]?.[judged.outcome];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChessWindow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "chess-game",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chess-game__board",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {
					chess,
					orientation: game.studentColour,
					canMove: studentTurn,
					lastMove: lastMoveOf(chess),
					onMove: (from, to, promotion) => addMove(game, from + to + (promotion ?? ""))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["chess"],
					watch: savedGameId ?? null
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
										onClick: start,
										autoFocus: true,
										children: "Play again"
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
								pictures: CHESS_BOTS,
								level: game.level,
								thinking: botsTurn && !judged
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							title: BOT_DESCRIPTIONS[game.level],
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [levelInfo.label, " bot"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "player-card__colour",
								children: game.studentColour === "white" ? "Black" : "White"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
							pieces: captured(botCode),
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
							children: [game.studentColour === "white" ? "White" : "Black", " (you)"]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Captured, {
							pieces: captured(studentCode),
							who: "You"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `turn-status${chess.inCheck() && !judged ? " is-check" : ""}`,
					role: "status",
					"aria-live": "polite",
					children: status
				}),
				engineBroken && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "chess-note",
					children: "The bot’s brain didn’t load properly, so it’s just making random moves."
				}),
				judged ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						"data-key": "enter",
						onClick: start,
						children: "Play again"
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
						children: game.studentColour === "white" ? "You go first. White always starts!" : "The bot goes first."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "move-list__number",
							children: [row.number, "."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.white }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.black ?? "" })
					] }, row.number)) })]
				})
			]
		})]
	}) });
}
//#endregion
export { ChessPlay };
