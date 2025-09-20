// src/Game729.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_SIZE = 4;   // default starting size for the very first game
const TARGET = 729;
const MULTIPLIER = 3;

const SPAWN_TABLE = [
  { v: 3, p: 0.4 },
  { v: 9, p: 0.4 },
  { v: 27, p: 0.2 },
];

function chooseSpawn() {
  const r = Math.random();
  let acc = 0;
  for (const { v, p } of SPAWN_TABLE) {
    acc += p;
    if (r <= acc) return v;
  }
  return 3;
}

function makeBoard(n) {
  return Array.from({ length: n }, () => Array(n).fill(0));
}
function clone(board) {
  return board.map(row => row.slice());
}
function empties(board) {
  const res = [];
  const n = board.length;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (board[r][c] === 0) res.push([r, c]);
  return res;
}
function addRandom(board) {
  const e = empties(board);
  if (e.length === 0) return board;
  const [r, c] = e[Math.floor(Math.random() * e.length)];
  const next = clone(board);
  next[r][c] = chooseSpawn();
  return next;
}
function eq(a, b) {
  const n = a.length;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (a[r][c] !== b[r][c]) return false;
  return true;
}
function rotateLeft(b) {
  const n = b.length, out = makeBoard(n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[n - 1 - c][r] = b[r][c];
  return out;
}
function rotateRight(b) {
  const n = b.length, out = makeBoard(n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out[c][n - 1 - r] = b[r][c];
  return out;
}

function compressAndMergeLine(line) {
  const a = line.filter(v => v !== 0);
  const merged = [];
  let scoreGain = 0;
  for (let i = 0; i < a.length; i++) {
    if (i < a.length - 1 && a[i] === a[i + 1]) {
      const val = a[i] * MULTIPLIER;
      merged.push(val);
      scoreGain += val;
      i++;
    } else {
      merged.push(a[i]);
    }
  }
  while (merged.length < line.length) merged.push(0);
  return { line: merged, scoreGain };
}

function moveLeft(board) {
  let gain = 0;
  const next = board.map(row => {
    const { line, scoreGain } = compressAndMergeLine(row);
    gain += scoreGain;
    return line;
  });
  return { board: next, scoreGain: gain };
}
function moveRight(board) {
  let gain = 0;
  const next = board.map(row => {
    const rev = [...row].reverse();
    const { line, scoreGain } = compressAndMergeLine(rev);
    gain += scoreGain;
    return line.reverse();
  });
  return { board: next, scoreGain: gain };
}
function moveUp(board) {
  const rot = rotateLeft(board);
  const moved = moveLeft(rot);
  return { board: rotateRight(moved.board), scoreGain: moved.scoreGain };
}
function moveDown(board) {
  const rot = rotateLeft(board);
  const moved = moveRight(rot);
  return { board: rotateRight(moved.board), scoreGain: moved.scoreGain };
}

function anyMovesLeft(board) {
  const n = board.length;
  if (empties(board).length > 0) return true;
  for (let r = 0; r < n; r++) for (let c = 0; c < n - 1; c++) if (board[r][c] === board[r][c + 1]) return true;
  for (let c = 0; c < n; c++) for (let r = 0; r < n - 1; r++) if (board[r][c] === board[r + 1][c]) return true;
  return false;
}
function reachedTarget(board) {
  for (const row of board) for (const v of row) if (v >= TARGET) return true;
  return false;
}

function tileClass(v) {
  const base =
    "rounded-xl flex items-center justify-center font-bold text-xl sm:text-2xl md:text-3xl transition-all duration-150";
  if (v === 0) return `${base} bg-gray-200 text-transparent`;
  const scale = {
    3: "bg-[#eee4da] text-[#776e65]",
    9: "bg-[#ede0c8] text-[#776e65]",
    27: "bg-[#f2b179] text-white",
    81: "bg-[#f59563] text-white",
    243: "bg-[#f67c5f] text-white",
    729: "bg-[#edc22e] text-white text-lg md:text-2xl",
    2187: "bg-[#edc53f] text-white text-lg md:text-2xl",
    6561: "bg-[#edc850] text-white text-xl md:text-3xl",
    19683: "bg-[#edcc61] text-white text-xl md:text-3xl",
    59049: "bg-[#edcf72] text-white text-xl md:text-3xl",
  };
  return `${base} ${scale[v] || "bg-black text-white"}`;
}

export default function Game729() {
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [pendingSize, setPendingSize] = useState(DEFAULT_SIZE);
  const [board, setBoard] = useState(() => {
    let b = makeBoard(DEFAULT_SIZE);
    b = addRandom(addRandom(b));
    return b;
  });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => parseInt(localStorage.getItem("best-729") || "0", 10));
  const [won, setWon] = useState(false);
  const [over, setOver] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);

  const canMove = useMemo(() => anyMovesLeft(board), [board]);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      localStorage.setItem("best-729", String(score));
    }
  }, [score, best]);

  useEffect(() => {
    if (!won && !keepPlaying && reachedTarget(board)) setWon(true);
    if (!canMove) setOver(true);
  }, [board, won, canMove, keepPlaying]);

  const reset = () => {
    const n = pendingSize;
    setSize(n);
    let b = makeBoard(n);
    b = addRandom(addRandom(b));
    setBoard(b);
    setScore(0);
    setWon(false);
    setOver(false);
    setKeepPlaying(false);
  };

  const handleMove = (dir) => {
    if (over) return;
    let moved;
    if (dir === "left") moved = moveLeft(board);
    else if (dir === "right") moved = moveRight(board);
    else if (dir === "up") moved = moveUp(board);
    else if (dir === "down") moved = moveDown(board);
    else return;

    if (!eq(board, moved.board)) {
      setBoard(addRandom(moved.board));
      setScore((s) => s + moved.scoreGain);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") handleMove("left");
      else if (e.key === "ArrowRight") handleMove("right");
      else if (e.key === "ArrowUp") handleMove("up");
      else if (e.key === "ArrowDown") handleMove("down");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const touchStart = useRef(null);
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    const adx = Math.abs(dx), ady = Math.abs(dy);
    if (Math.max(adx, ady) < 20) return;
    if (adx > ady) handleMove(dx > 0 ? "right" : "left");
    else handleMove(dy > 0 ? "down" : "up");
    touchStart.current = null;
  };

  const onExit = () => {
    window.location.href = "about:blank";
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight"> 729 Game</h1>
          <div className="flex items-center gap-2">
            <div className="bg-gray-800 text-white rounded-xl px-3 py-1 text-sm">Score: {score}</div>
            <div className="bg-gray-800 text-white rounded-xl px-3 py-1 text-sm">Best: {best}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 mb-3">
          <label className="text-sm text-gray-600">Next game size:</label>
          <select
            className="rounded-lg border px-2 py-1 text-sm"
            value={pendingSize}
            onChange={(e) => setPendingSize(parseInt(e.target.value, 10))}
          >
            {[3, 4, 5, 6].map(n => <option key={n} value={n}>{n} × {n}</option>)}
          </select>

          <div className="ml-auto text-xs text-gray-600">
            Current: <span className="font-semibold">{size}×{size}</span>
          </div>

          <button
            onClick={reset}
            className="ml-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-3 py-1 text-sm shadow"
          >
            New Game
          </button>
        </div>

        {/* Board */}
        <div className="relative select-none" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div
            className="bg-[#bbada0] p-3 rounded-2xl shadow-lg"
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
              gap: "0.75rem",
            }}
          >
            {board.map((row, r) =>
              row.map((val, c) => (
                <div key={`${r}-${c}`} className={tileClass(val)} style={{ aspectRatio: 1 }}>
                  {val !== 0 ? val : ""}
                </div>
              ))
            )}
          </div>

          {/* Overlays */}
          {(over || (won && !keepPlaying)) && (
            <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
              <div className="bg-white rounded-2xl p-6 text-center shadow-xl">
                <h2 className="text-2xl font-bold mb-2">{over ? "Game Over" : "You Win!"}</h2>

                {!over && (
                  <p className="text-sm text-gray-600 mb-3">
                    You reached {TARGET}. Keep going or start a new game.
                  </p>
                )}

                <div className="flex justify-center gap-3">
                  {over ? (
                    <>
                      <button
                        onClick={reset}
                        className="bg-gray-200 hover:bg-gray-300 rounded-xl px-3 py-1 text-sm"
                      >
                        Restart
                      </button>
                      <button
                        onClick={onExit}
                        className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-3 py-1 text-sm"
                      >
                        Exit
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => { setKeepPlaying(true); setWon(false); }}
                        className="bg-gray-200 hover:bg-gray-300 rounded-xl px-3 py-1 text-sm"
                      >
                        Continue
                      </button>
                      <button
                        onClick={reset}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-3 py-1 text-sm"
                      >
                        New Game
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-sm text-gray-600">
          Controls: Arrow keys (desktop) or swipe (mobile). Merge equal tiles to reach {TARGET}. Rule: x + x → x×3.
        </p>
      </div>
    </div>
  );
}
