(function() {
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
	//#endregion
	//#region src/games/checkers/bot.ts
	const BOT_SETTINGS = {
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
	const MAN = 100;
	const KING = 150;
	const WIN = 1e5;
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
	//#region src/games/checkers/botWorker.ts
	self.onmessage = (event) => {
		const { id, position, level } = event.data;
		try {
			self.postMessage({
				id,
				notation: chooseCheckersMove(position, level).notation
			});
		} catch {
			self.postMessage({
				id,
				notation: null
			});
		}
	};
	//#endregion
})();
