// Engine regression tests: rules, optimal scores and exhaustive opponent continuations.
import { describe, expect, it } from 'vitest';
import {
  WINNING_LINES,
  createBoard,
  evaluateMoves,
  findBestMove,
  getWinner,
  isTerminal,
  legalMoves,
  makeMove,
  minimax,
  otherPlayer,
  parseBoard,
  serializeState,
} from '../app/game';
import type { Board, Player } from '../app/game';
import { measureTree } from '../app/tree';

describe('game rules', () => {
  it('recognizes all winning lines for both players', () => {
    for (const player of ['X', 'O'] as const) {
      for (const line of WINNING_LINES) {
        const board: [...Board] = [...createBoard()];
        for (const index of line) {
          board[index] = player;
        }
        expect(getWinner(board)).toBe(player);
        expect(legalMoves(board)).toEqual([]);
      }
    }
  });
  it('generates moves and distinguishes an ongoing board from a draw', () => {
    expect(legalMoves(createBoard())).toHaveLength(9);
    expect(isTerminal(createBoard())).toBe(false);
    const draw = parseBoard('XOXXOOOXX');
    expect(getWinner(draw)).toBeNull();
    expect(isTerminal(draw)).toBe(true);
    expect(legalMoves(draw)).toEqual([]);
    expect(minimax(draw, 'O', 'X')).toBe(0);
    expect(findBestMove(draw, 'X')).toBeNull();
  });
  it('copies boards, rejects occupied/terminal moves, and serializes states', () => {
    const original = createBoard();
    const next = makeMove(original, 4, 'X');
    expect(original[4]).toBeNull();
    expect(next[4]).toBe('X');
    expect(() => makeMove(next, 4, 'O')).toThrow();
    expect(() => makeMove(parseBoard('XXXOO----'), 8, 'O')).toThrow();
    expect(serializeState(next, 'O')).toBe('----X----,O');
    expect(() => parseBoard('invalid')).toThrow();
  });
});

describe('Minimax', () => {
  it('scores wins before full-board draws and always uses AI perspective', () => {
    const win = parseBoard('XOXOXOOXX');
    expect(minimax(win, 'O', 'X')).toBe(1);
    expect(minimax(win, 'O', 'O')).toBe(-1);
  });
  it('reproduces all three worked-example scores without changing the board', () => {
    const board = parseBoard('XOXOOX---');
    const original = [...board];
    expect(evaluateMoves(board, 'X', 'X')).toEqual([
      { move: 6, score: -1 },
      { move: 7, score: 0 },
      { move: 8, score: 1 },
    ]);
    expect(findBestMove(board, 'X')).toBe(8);
    expect(board).toEqual(original);
    expect(minimax(makeMove(board, 6, 'X'), 'O', 'O')).toBe(1);
  });
  it('blocks threats and breaks equal scores by ascending position', () => {
    expect(findBestMove(parseBoard('XX--O----'), 'O')).toBe(2);
    expect(minimax(createBoard(), 'X', 'X')).toBe(0);
    expect(findBestMove(createBoard(), 'X')).toBe(0);
  });
  for (const ai of ['X', 'O'] as const) {
    it(`never loses as ${ai} against any opponent continuation`, () => {
      let endings = 0;
      // Follow the AI's chosen strategy while branching over every opponent reply.
      function explore(board: Board, player: Player): void {
        expect(getWinner(board)).not.toBe(otherPlayer(ai));
        if (isTerminal(board)) {
          endings += 1;
          return;
        }
        const chosen = player === ai ? findBestMove(board, ai) : null;
        const moves =
          player === ai ? (chosen === null ? [] : [chosen]) : legalMoves(board);
        expect(moves.length).toBeGreaterThan(0);
        for (const move of moves) {
          expect(legalMoves(board)).toContain(move);
          explore(makeMove(board, move, player), otherPlayer(player));
        }
      }
      explore(createBoard(), 'X');
      expect(endings).toBeGreaterThan(0);
    });
  }
});

it('counts complete histories separately from unique states', () => {
  const stats = measureTree();
  expect(stats).toMatchObject({
    nodes: 549946,
    branches: 549945,
    terminalNodes: 255168,
    uniqueStates: 5478,
  });
  expect(stats.milliseconds).toBeGreaterThan(0);
});
