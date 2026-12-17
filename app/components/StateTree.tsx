import {
  getWinner,
  isTerminal,
  legalMoves,
  makeMove,
  minimax,
  otherPlayer,
  serializeState,
} from '../game';
import type { Board, Player } from '../game';

/** Starting position and turn for this branch of the worked example. */
interface Props {
  board: Board;
  player: Player;
}

/** Recursively draw every continuation of the small example, with X as MAX. */
export default function StateTree({ board, player }: Props) {
  const winner = getWinner(board);
  const score = minimax(board, player, 'X');
  const label = winner
    ? `${winner} võitis`
    : isTerminal(board)
      ? 'Viik'
      : `${player} / ${player === 'X' ? 'MAX' : 'MIN'}`;
  return (
    <div className="branch">
      <div className="tree-node" title={serializeState(board, player)}>
        <pre>
          {[0, 3, 6]
            .map((start) =>
              board
                .slice(start, start + 3)
                .map((cell) => cell ?? '·')
                .join(' '),
            )
            .join('\n')}
        </pre>
        <div>{label}</div>
        <strong>Hinnang: {score === 1 ? '+1' : score}</strong>
      </div>
      {!isTerminal(board) && (
        <div className="branches">
          {legalMoves(board).map((move) => (
            <div className="branch" key={move}>
              <span className="arrow">
                ↓ {player} ruutu {move + 1}
              </span>
              <StateTree
                board={makeMove(board, move, player)}
                player={otherPlayer(player)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
