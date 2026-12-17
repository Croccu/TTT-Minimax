import {
  createBoard,
  isTerminal,
  legalMoves,
  makeMove,
  otherPlayer,
  serializeState,
} from './game.ts';
import type { Board, Player } from './game.ts';

/** Tree size and timing, keeping repeated history nodes separate from unique states. */
export interface TreeStats {
  nodes: number;
  branches: number;
  terminalNodes: number;
  uniqueStates: number;
  milliseconds: number;
  estimatedBranchesPerMinute: number;
}

/** Traverse the full unpruned game tree and measure its size and elapsed time. */
export function measureTree(): TreeStats {
  let nodes = 0;
  let branches = 0;
  let terminalNodes = 0;
  const uniqueStates = new Set<string>();
  const start = performance.now();
  // Count this history node, then recursively explore its legal continuations.
  function visit(board: Board, player: Player): void {
    nodes += 1;
    uniqueStates.add(serializeState(board, player));
    if (isTerminal(board)) {
      terminalNodes += 1;
      return;
    }
    for (const move of legalMoves(board)) {
      branches += 1;
      visit(makeMove(board, move, player), otherPlayer(player));
    }
  }
  visit(createBoard(), 'X');
  const milliseconds = performance.now() - start;
  return {
    nodes,
    branches,
    terminalNodes,
    uniqueStates: uniqueStates.size,
    milliseconds,
    estimatedBranchesPerMinute: Math.round((branches / milliseconds) * 60000),
  };
}
