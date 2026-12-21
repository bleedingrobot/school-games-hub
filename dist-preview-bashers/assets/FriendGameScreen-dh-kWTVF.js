import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
import "./rules-BYIjcisD.js";
//#region shared/multiplayer.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The colour each side plays, as a word for the screen. */
function colourName(game, side) {
	if (game === "chess") return side === "first" ? "White" : "Black";
	return side === "first" ? "Red" : "White";
}
/** The colour code each game's board uses for a side. */
function chessColour(side) {
	return side === "first" ? "white" : "black";
}
function checkersColour(side) {
	return side === "first" ? "red" : "white";
}
/** Whose turn it is after this many moves. */
function sideToMove(plies) {
	return plies % 2 === 0 ? "first" : "second";
}
/** How many moves a side has made after this many moves in total. */
function movesBy(side, plies) {
	return side === "first" ? Math.ceil(plies / 2) : Math.floor(plies / 2);
}
/**
* Why a side can't offer a draw right now, or null if it can: all its offers are used up, or
* it must make a few more moves first. The server refuses on this, and the page uses it to
* say why the button is greyed out.
*/
function drawOfferBlock(side, offersMade, lastOfferPly, plies) {
	if (offersMade >= 3) return { problem: "draw-limit" };
	if (lastOfferPly === null) return null;
	const movesSince = movesBy(side, plies) - movesBy(side, lastOfferPly);
	return movesSince < 5 ? {
		problem: "draw-wait",
		movesLeft: 5 - movesSince
	} : null;
}
//#endregion
//#region src/multiplayer/FriendGameScreen.tsx
var import_jsx_runtime = require_jsx_runtime();
var COMMON_ENDINGS = {
	resigned: {
		won: "{them} resigned. Well played!",
		lost: "You resigned. Good effort. Have another go!"
	},
	abandoned: {
		won: "{them} didn’t move for 2 minutes, so you win.",
		lost: "You didn’t move for 2 minutes, so {them} claimed the win."
	},
	"agreed-draw": { drawn: "You both agreed to a draw." }
};
/** Show the "waiting for them" timer once their turn has gone on this long. */
var SHOW_TIMER_AFTER_MS = 3e4;
/** Remind the student it's their move once their turn has gone on this long. */
var NUDGE_AFTER_MS = 6e4;
function clock(ms) {
	const seconds = Math.max(0, Math.floor(ms / 1e3));
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
/** Ticks once a second, so timers on the screen move. */
function useTick(on) {
	const [, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!on) return;
		const timer = setInterval(() => setTick((t) => t + 1), 1e3);
		return () => clearInterval(timer);
	}, [on]);
}
function FriendGameScreen({ session, board, rows, alert, note, endings, lastMoveSound, captured }) {
	const { profile } = useAuth();
	const { soundOn } = useSound();
	const { game, mySide, opponentSide, opponent, busy, act } = session;
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [showResult, setShowResult] = (0, import_react.useState)(game.status === "finished");
	const them = opponent?.display_name ?? "Your opponent";
	const playing = game.status === "playing";
	const finished = game.status === "finished";
	const toMove = sideToMove(game.moves.length);
	const myTurn = playing && toMove === mySide;
	useTick(playing);
	const seen = (0, import_react.useRef)({
		moves: game.moves.length,
		status: game.status
	});
	(0, import_react.useEffect)(() => {
		const before = seen.current;
		seen.current = {
			moves: game.moves.length,
			status: game.status
		};
		if (!soundOn) return;
		if (game.status === "finished" && before.status !== "finished") playSound(game.winner === mySide ? "win" : "end");
		else if (game.moves.length > before.moves && sideToMove(game.moves.length - 1) !== mySide && lastMoveSound) playSound(lastMoveSound);
	}, [
		game.moves.length,
		game.status,
		game.winner,
		mySide,
		soundOn,
		lastMoveSound
	]);
	(0, import_react.useEffect)(() => {
		if (finished) setShowResult(true);
		setConfirming(false);
	}, [finished]);
	const waited = playing && game.turn_started_at ? session.serverNow() - Date.parse(game.turn_started_at) : 0;
	const canClaim = playing && !myTurn && waited >= 12e4;
	const drawBlock = drawOfferBlock(mySide, mySide === "first" ? game.first_draw_offers : game.second_draw_offers, (mySide === "first" ? game.first_offer_ply : game.second_offer_ply) ?? null, game.moves.length);
	const drawNote = !drawBlock ? null : drawBlock.problem === "draw-limit" ? `You’ve used all 3 draw offers in this game.` : `You can offer another draw after ${drawBlock.movesLeft} more ${drawBlock.movesLeft === 1 ? "move" : "moves"}.`;
	const outcome = !finished ? null : game.winner === null ? "drawn" : game.winner === mySide ? "won" : "lost";
	const headline = outcome && {
		won: {
			emoji: "🏆",
			title: "You won!"
		},
		lost: {
			emoji: "💪",
			title: `${them} won this time`
		},
		drawn: {
			emoji: "🤝",
			title: "It’s a draw!"
		}
	}[outcome];
	const explanation = outcome && game.reason && (endings[game.reason] ?? COMMON_ENDINGS[game.reason])?.[outcome]?.replaceAll("{them}", them);
	let status;
	if (headline) status = headline.title;
	else if (myTurn) status = alert ?? "Your turn";
	else status = `Waiting for ${them} to move…`;
	const iWantRematch = mySide === "first" ? game.first_wants_rematch : game.second_wants_rematch;
	const theyWantRematch = mySide === "first" ? game.second_wants_rematch : game.first_wants_rematch;
	const rematchButton = !opponent ? null : iWantRematch ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "friend-note",
		role: "status",
		children: [
			"Waiting for ",
			them,
			" to say yes to a rematch…"
		]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "button button--primary",
		disabled: busy,
		onClick: () => void act({
			action: "rematch",
			gameId: game.id
		}),
		autoFocus: true,
		children: theyWantRematch ? `Yes, rematch ${them}!` : "Rematch"
	});
	const offerFromThem = playing && game.draw_offer === opponentSide;
	const offerFromMe = playing && game.draw_offer === mySide;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "chess-game friend-game",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "chess-game__board",
			children: [board, finished && showResult && headline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "chess-result",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "result-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `chess-result__card chess-result__card--${outcome}`,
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "chess-result__save",
							children: "✓ Saved to your games"
						}),
						theyWantRematch && !iWantRematch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "friend-note",
							children: [them, " wants a rematch!"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "chess-result__buttons",
							children: [
								rematchButton,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light",
									onClick: () => setShowResult(false),
									children: "Look at the board"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/lobby",
									className: "link-button",
									children: "Back to the lobby"
								})
							]
						}),
						session.message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "chess-result__save",
							role: "alert",
							children: session.message
						})
					]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "chess-game__side",
			"aria-label": "Game information",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayerCard, {
					avatar: opponent?.avatar,
					name: them,
					colour: colourName(game.game, opponentSide),
					isTurn: playing && !myTurn,
					away: session.opponentAway,
					captured: captured?.[0]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayerCard, {
					avatar: profile?.avatar,
					name: profile?.display_name ?? "You",
					colour: `${colourName(game.game, mySide)} (you)`,
					isTurn: myTurn,
					captured: captured?.[1]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `turn-status${myTurn && alert ? " is-check" : ""}`,
					role: "status",
					"aria-live": "polite",
					children: status
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: [game.game],
					watch: finished ? game.id : null
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: [game.game],
					watch: finished ? game.id : null
				}),
				myTurn && note,
				session.live === "down" && playing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "friend-note",
					children: "📡 Live updates have dropped. We’ll keep checking for moves every few seconds."
				}),
				session.opponentAway && !canClaim && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "friend-note",
					children: [
						"😴 ",
						them,
						" seems to be away. If they don’t move within 2 minutes of their turn starting, you can claim the win."
					]
				}),
				playing && !myTurn && waited >= SHOW_TIMER_AFTER_MS && !canClaim && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "friend-note friend-note--timer",
					children: [
						"⏱ ",
						them,
						" has been thinking for ",
						clock(waited),
						". You can claim the win at 2:00."
					]
				}),
				myTurn && waited >= NUDGE_AFTER_MS && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "friend-note friend-note--timer",
					role: "alert",
					children: [
						"⏱ Your move! After 2:00, ",
						them,
						" can claim the win. (",
						clock(waited),
						" so far)"
					]
				}),
				canClaim && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Prompt, {
					label: "Claim the win",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						them,
						" hasn’t moved for ",
						clock(waited),
						". You can claim the win, or keep waiting."
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						disabled: busy,
						onClick: () => void act({
							action: "claim-win",
							gameId: game.id
						}),
						children: "🏆 Claim the win"
					})]
				}),
				offerFromThem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Prompt, {
					label: "Draw offer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"🤝 ",
						them,
						" offers a draw. Do you agree?"
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chess-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--primary",
							disabled: busy,
							onClick: () => void act({
								action: "answer-draw",
								gameId: game.id,
								accept: true
							}),
							children: "Yes, draw"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							disabled: busy,
							onClick: () => void act({
								action: "answer-draw",
								gameId: game.id,
								accept: false
							}),
							children: "No, keep playing"
						})]
					})]
				}),
				offerFromMe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "friend-note",
					children: [
						"You offered a draw. Waiting for ",
						them,
						" to answer…"
					]
				}),
				session.message && !(finished && showResult) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "chess-note",
					role: "alert",
					children: session.message
				}),
				finished ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-actions",
					children: [!showResult && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--primary",
						onClick: () => setShowResult(true),
						children: "Show result"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/lobby",
						className: "button button--light",
						children: "Lobby"
					})]
				}) : confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-confirm",
					role: "group",
					"aria-label": "Are you sure?",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Give up this game? It will count as a loss." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "chess-actions",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--danger",
							disabled: busy,
							onClick: () => void act({
								action: "resign",
								gameId: game.id
							}),
							children: "Yes, resign"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							onClick: () => setConfirming(false),
							autoFocus: true,
							children: "Keep playing"
						})]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "chess-actions",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							disabled: busy || !!game.draw_offer || !!drawBlock,
							"aria-describedby": drawNote ? "draw-note" : void 0,
							onClick: () => void act({
								action: "offer-draw",
								gameId: game.id
							}),
							children: "🤝 Offer a draw"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light",
							onClick: () => setConfirming(true),
							children: "🏳️ Resign"
						}),
						drawNote && !game.draw_offer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							id: "draw-note",
							className: "friend-note",
							children: drawNote
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "move-list",
					"aria-labelledby": "moves-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "moves-title",
						children: "Moves"
					}), rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "move-list__empty",
						children: mySide === "first" ? `You go first. ${colourName(game.game, "first")} always starts!` : `${them} goes first. ${colourName(game.game, "first")} always starts!`
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "move-list__number",
							children: [row.number, "."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.first }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: row.second ?? "" })
					] }, row.number)) })]
				})
			]
		})]
	});
}
function PlayerCard(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `player-card${props.isTurn ? " is-turn" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
				avatar: props.avatar,
				size: 48
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: props.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "player-card__colour",
				children: [props.colour, props.away && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "away-badge",
					children: " · away"
				})]
			})] }),
			props.captured
		]
	});
}
/** Something the student needs to answer. It scrolls into view, so it isn't missed below the board. */
function Prompt({ label, children }) {
	const box = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		box.current?.scrollIntoView?.({
			block: "nearest",
			behavior: "smooth"
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: box,
		className: "friend-offer",
		role: "group",
		"aria-label": label,
		children
	});
}
//#endregion
export { sideToMove as i, checkersColour as n, chessColour as r, FriendGameScreen as t };
