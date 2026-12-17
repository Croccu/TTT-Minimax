import { useEffect, useMemo, useState } from 'react';
import {
  WINNING_LINES,
  createBoard,
  evaluateMoves,
  findBestMove,
  getWinner,
  isTerminal,
  makeMove,
  otherPlayer,
  POSITIONS,
} from '../game';
import type { Board, Player, Position } from '../game';

/** The current position and the player whose move comes next. */
interface GameState {
  board: Board;
  player: Player;
}
/** Start with an empty board and X to move, regardless of the human's side. */
const initialGame = (): GameState => ({ board: createBoard(), player: 'X' });

/** Playable board, side selection and move hints, backed by the shared engine. */
export default function Game() {
  const [game, setGame] = useState<GameState>(initialGame);
  const [human, setHuman] = useState<Player>('X');
  const [showScores, setShowScores] = useState(false);
  const { board, player } = game;
  const ai = otherPlayer(human);
  const winner = getWinner(board);
  const finished = isTerminal(board);
  const thinking = !finished && player === ai;
  const winningLine =
    WINNING_LINES.find(
      (line) =>
        winner !== null && line.every((index) => board[index] === winner),
    ) ?? [];
  // Reuse visible hints until their inputs change; this does not cache Minimax.
  const scores = useMemo(
    () =>
      showScores && !finished && !thinking
        ? evaluateMoves(board, player, ai)
        : [],
    [showScores, finished, thinking, board, player, ai],
  );

  // Let React paint before searching; cancel pending AI turns on reset or unmount.
  useEffect(() => {
    if (!thinking) {
      return;
    }
    const timer = window.setTimeout(() => {
      const move = findBestMove(board, ai);
      if (move !== null) {
        setGame({ board: makeMove(board, move, ai), player: human });
      }
    }, 100);
    return () => window.clearTimeout(timer);
  }, [thinking, board, ai, human]);

  // Clear the game, optionally switching which mark the human controls.
  function restart(nextHuman: Player = human) {
    setHuman(nextHuman);
    setGame(initialGame());
  }
  // Accept a legal human click and hand the next turn to the computer.
  function play(move: Position) {
    if (finished || thinking || board[move] !== null) {
      return;
    }
    setGame({ board: makeMove(board, move, human), player: ai });
  }
  const status = winner
    ? winner === human
      ? `Sina võitsid — ${winner}`
      : `Arvuti võitis — ${winner}`
    : finished
      ? 'Viik. Täiuslik tasakaal.'
      : thinking
        ? `Arvuti mõtleb — ${ai}`
        : `Sinu kord — ${human}`;

  return (
    <main className="game-layout">
      <section className="intro">
        <p className="eyebrow">01 / MINIMAX</p>
        <h1>
          Kolm märki.
          <br />
          Kõik võimalused.
        </h1>
        <p className="lede">
          Trips-traps-trull arvuti vastu, kes vaatab iga võimaliku mängu lõpuni.
        </p>
        <div className="settings">
          <label htmlFor="human">Sinu märk</label>
          <select
            id="human"
            value={human}
            onChange={(event) =>
              restart(event.target.value === 'O' ? 'O' : 'X')
            }
          >
            <option value="X">X — alustan mina</option>
            <option value="O">O — alustab arvuti</option>
          </select>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showScores}
              onChange={(event) => setShowScores(event.target.checked)}
            />
            Näita käikude hinnanguid
          </label>
          <button className="primary" onClick={() => restart()}>
            Uus mäng ↗
          </button>
        </div>
        <p className="small">
          X alustab alati. Täiusliku mängu korral jääb mäng viiki.
        </p>
      </section>
      <section className="board-panel" aria-label="Mäng">
        <div className="board-heading">
          <span className="eyebrow">MÄNGULAUD / 3 × 3</span>
          <span className="small">
            {board.filter((cell) => cell !== null).length} / 9
          </span>
        </div>
        <h2 role="status">{status}</h2>
        <div
          className="board"
          role="group"
          aria-label="Trips-traps-trulli mängulaud"
        >
          {POSITIONS.map((index) => {
            const option = scores.find((entry) => entry.move === index);
            const score = option?.score === 1 ? '+1' : String(option?.score);
            return (
              <button
                key={index}
                className={`cell ${board[index]?.toLowerCase() ?? ''} ${winningLine.includes(index) ? 'winning' : ''}`}
                disabled={finished || thinking || board[index] !== null}
                aria-label={`Ruut ${index + 1}: ${board[index] ?? 'tühi'}${option ? `, hinnang ${score}` : ''}`}
                onClick={() => play(index)}
              >
                <span className="cell-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{board[index]}</span>
                {option && <span className="move-score">{score}</span>}
              </button>
            );
          })}
        </div>
        <p className="small score-note">
          {showScores
            ? `Hinnang arvuti (${ai}) vaatenurgast: +1 võit, 0 viik, −1 kaotus. Sinu käigul eelistab MIN väiksemat hinnangut.`
            : 'Kolm sama märki reas, veerus või diagonaalis võidab.'}
        </p>
      </section>
      <section className="explanation">
        <p className="eyebrow">KUIDAS ARVUTI OTSUSTAB?</p>
        <div className="explanation-grid">
          <article>
            <h3>01 / Genereeri</h3>
            <p>Iga vaba ruut loob uue mänguseisu. Järgmisena käib vastane.</p>
          </article>
          <article>
            <h3>02 / Hinda</h3>
            <p>
              Arvuti võit on +1, viik 0 ja kaotus −1. Kõik jätkud otsitakse
              lõpuni.
            </p>
          </article>
          <article>
            <h3>03 / Vali</h3>
            <p>
              Arvuti maksimeerib, vastane minimeerib. Võrdsetest valitakse
              esimene ruut.
            </p>
          </article>
        </div>
        <a href="#material">Vaata konkreetset mängupuud ja koodi selgitust →</a>
      </section>
    </main>
  );
}
