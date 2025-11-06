"use client";

import { useMemo, useState } from "react";

type Player = "X" | "O";
type CellValue = Player | null;

const WINNING_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const getNextPlayer = (current: Player): Player => (current === "X" ? "O" : "X");

const createEmptyBoard = (): CellValue[] => Array<CellValue>(9).fill(null);

const evaluateBoard = (board: CellValue[]) => {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a] as Player,
        line,
        isFull: false,
      };
    }
  }

  const isFull = board.every((cell) => cell !== null);
  return { winner: null, line: [], isFull };
};

export default function Home() {
  const [board, setBoard] = useState<CellValue[]>(createEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [scores, setScores] = useState<{ X: number; O: number; ties: number }>({
    X: 0,
    O: 0,
    ties: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [nextFirstPlayer, setNextFirstPlayer] = useState<Player>("O");

  const handleCellClick = (index: number) => {
    if (gameOver || board[index]) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    setBoard(nextBoard);

    const { winner, line, isFull } = evaluateBoard(nextBoard);

    if (winner) {
      setGameOver(true);
      setWinningLine(line);
      setScores((prev) => ({
        ...prev,
        [winner]: prev[winner] + 1,
      }));
      return;
    }

    if (isFull) {
      setGameOver(true);
      setScores((prev) => ({
        ...prev,
        ties: prev.ties + 1,
      }));
      return;
    }

    setCurrentPlayer(getNextPlayer(currentPlayer));
  };

  const resetBoard = (firstPlayer: Player) => {
    setBoard(createEmptyBoard());
    setWinningLine([]);
    setGameOver(false);
    setCurrentPlayer(firstPlayer);
  };

  const handleNextRound = () => {
    resetBoard(nextFirstPlayer);
    setNextFirstPlayer((prev) => getNextPlayer(prev));
  };

  const handleResetAll = () => {
    resetBoard("X");
    setScores({ X: 0, O: 0, ties: 0 });
    setNextFirstPlayer("O");
  };

  const statusMessage = useMemo(() => {
    if (winningLine.length) {
      return `Player ${board[winningLine[0]]} wins!`;
    }

    if (gameOver) {
      return "It's a draw!";
    }

    return `Player ${currentPlayer}'s turn`;
  }, [board, currentPlayer, gameOver, winningLine]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-12 text-zinc-100">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 rounded-3xl border border-white/10 bg-white/10 px-6 py-10 shadow-2xl backdrop-blur-xl sm:px-12">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Tic Tac Toe
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-300 sm:text-base">
              Take turns placing marks on the 3x3 grid. Win by lining up three
              of your marks horizontally, vertically, or diagonally.
            </p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm uppercase tracking-wide text-zinc-200 shadow-inner">
            {statusMessage}
          </div>
        </header>

        <section className="grid gap-6 sm:grid-cols-[2fr_1fr]">
          <div className="flex flex-col items-center gap-5">
            <div className="grid aspect-square w-full max-w-md grid-cols-3 gap-3">
              {board.map((cell, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleCellClick(index)}
                  className={[
                    "group flex items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-5xl font-semibold uppercase text-white shadow-lg transition-all duration-200 ease-out hover:border-cyan-200/60 hover:bg-cyan-400/10 hover:shadow-xl sm:text-6xl",
                    cell
                      ? "cursor-default"
                      : "cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400",
                    winningLine.includes(index)
                      ? "border-emerald-300/70 bg-emerald-400/20 text-emerald-100"
                      : "",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "transition-transform duration-200",
                      cell ? "scale-100" : "scale-75 text-white/30 group-hover:scale-100",
                    ].join(" ")}
                  >
                    {cell ?? ""}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleNextRound}
                className="w-full rounded-full bg-cyan-500 px-6 py-2 text-sm font-semibold uppercase tracking-wider text-slate-900 transition-colors hover:bg-cyan-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                disabled={!gameOver}
              >
                Start Next Round
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="w-full rounded-full border border-white/20 px-6 py-2 text-sm font-semibold uppercase tracking-wider text-zinc-200 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
              >
                Reset Scores
              </button>
            </div>
          </div>

          <aside className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-inner">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-white">
                Scoreboard
              </h2>
              <p className="mt-1 text-sm text-zinc-300">
                Rounds alternate starting player automatically.
              </p>
            </div>
            <dl className="grid gap-4 text-sm uppercase tracking-wide text-zinc-200">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 shadow">
                <dt>Player X</dt>
                <dd className="text-xl font-semibold text-white">{scores.X}</dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 shadow">
                <dt>Player O</dt>
                <dd className="text-xl font-semibold text-white">{scores.O}</dd>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 shadow">
                <dt>Ties</dt>
                <dd className="text-xl font-semibold text-white">
                  {scores.ties}
                </dd>
              </div>
            </dl>
            <div className="rounded-2xl border border-cyan-200/40 bg-cyan-400/10 px-4 py-3 text-xs text-cyan-100">
              Tip: Tap a square to make a move. You can start a new round once
              the current game ends.
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
