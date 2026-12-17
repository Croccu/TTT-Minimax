/** The mark belonging to either player. */
export type Player = 'X' | 'O';
/** One board square: a player's mark or an empty cell. */
export type Cell = Player | null;
/** Zero-based square indices, read row by row. */
export type Position = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Nine cells that callers must copy rather than modify in place. */
export type Board = readonly [
  Cell,
  Cell,
  Cell,
  Cell,
  Cell,
  Cell,
  Cell,
  Cell,
  Cell,
];
/** Game outcome from the AI's perspective: loss, draw or win. */
export type Score = -1 | 0 | 1;
/** A legal move paired with its AI-perspective score under optimal continuation. */
export interface MoveEvaluation {
  move: Position;
  score: Score;
}

/** Fixed move order also determines which equally good move is selected. */
export const POSITIONS: readonly Position[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** The three rows, three columns and two diagonals that can win. */
export const WINNING_LINES: readonly (readonly Position[])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Create a fresh empty board for a new game or search. */
export function createBoard(): Board {
  return [null, null, null, null, null, null, null, null, null];
}

/** Switch the turn from X to O or from O to X. */
export function otherPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

/** Return the winning mark, or null if no winning line exists. */
export function getWinner(board: Board): Player | null {
  for (const line of WINNING_LINES) {
    const mark = board[line[0]];
    if (mark !== null && line.every((index) => board[index] === mark)) {
      return mark;
    }
  }
  return null;
}

/** A game ends when someone wins or no empty cells remain. */
export function isTerminal(board: Board): boolean {
  return getWinner(board) !== null || board.every((cell) => cell !== null);
}

/** List empty squares in index order; finished games have no legal moves. */
export function legalMoves(board: Board): Position[] {
  return isTerminal(board)
    ? []
    : POSITIONS.filter((index) => board[index] === null);
}

/** Apply a legal move to a copy, preserving the board used by other branches. */
export function makeMove(board: Board, move: Position, player: Player): Board {
  if (!legalMoves(board).includes(move)) {
    throw new Error('Lubamatu käik.');
  }
  const nextBoard: [...Board] = [...board];
  nextBoard[move] = player;
  return nextBoard;
}

/** Search every continuation and return its optimal score for the fixed aiPlayer. */
export function minimax(board: Board, player: Player, aiPlayer: Player): Score {
  const winner = getWinner(board);
  if (winner !== null) {
    return winner === aiPlayer ? 1 : -1;
  }
  if (isTerminal(board)) {
    return 0;
  }
  const maximizing = player === aiPlayer;
  // These are the lowest/highest possible scores, not heuristic estimates.
  let bestScore: Score = maximizing ? -1 : 1;
  for (const move of legalMoves(board)) {
    const nextBoard = makeMove(board, move, player);
    const score = minimax(nextBoard, otherPlayer(player), aiPlayer);
    if (maximizing ? score > bestScore : score < bestScore) {
      bestScore = score;
    }
  }
  return bestScore;
}

/** Score each legal move from the AI's perspective, including human-turn hints. */
export function evaluateMoves(
  board: Board,
  player: Player,
  aiPlayer: Player,
): MoveEvaluation[] {
  return legalMoves(board).map((move) => ({
    move,
    score: minimax(
      makeMove(board, move, player),
      otherPlayer(player),
      aiPlayer,
    ),
  }));
}

/** On the AI's turn, choose the first highest-scoring move; return null if finished. */
export function findBestMove(board: Board, aiPlayer: Player): Position | null {
  let best: MoveEvaluation | null = null;
  for (const option of evaluateMoves(board, aiPlayer, aiPlayer)) {
    if (best === null || option.score > best.score) {
      best = option;
    }
  }
  return best?.move ?? null;
}

/** Encode board and turn as text such as "XOXOOX---,X" for display and counting. */
export function serializeState(board: Board, player: Player): string {
  return `${board.map((cell) => cell ?? '-').join('')},${player}`;
}

/** Read nine X/O/- characters; validate format, not whether the board is reachable. */
export function parseBoard(text: string): Board {
  if (!/^[XO-]{9}$/.test(text)) {
    throw new Error('Laud peab sisaldama üheksat märki: X, O või -.');
  }
  // Format validation above guarantees nine valid cells. Reachability is separate.
  return [...text].map((cell) => (cell === '-' ? null : cell)) as [...Board];
}
