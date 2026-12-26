"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Chess, type Color, type PieceSymbol, type Square } from "chess.js";
import { PUZZLES } from "@/lib/puzzles";

const PIECES: Record<PieceSymbol, { glyph: string; name: string }> = {
  k: { glyph: "♚", name: "king" },
  q: { glyph: "♛", name: "queen" },
  r: { glyph: "♜", name: "rook" },
  b: { glyph: "♝", name: "bishop" },
  n: { glyph: "♞", name: "knight" },
  p: { glyph: "♟", name: "pawn" },
};

const SQUARES = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((rank) =>
  "abcdefgh".split("").map((file) => `${file}${rank}` as Square)
);

const REPLY_DELAY_MS = 500;
const TAKE_BACK_DELAY_MS = 800;
const MISSES_BEFORE_HINT = 2;

interface Slide {
  from: Square;
  to: Square;
}

function slideStyle({ from, to }: Slide): CSSProperties {
  return {
    "--dx": `${(from.charCodeAt(0) - to.charCodeAt(0)) * 100}%`,
    "--dy": `${(Number(to[1]) - Number(from[1])) * 100}%`,
  } as CSSProperties;
}

const LABEL = "absolute text-[10px] font-semibold leading-none text-[#17191a]";
const PROMPT = "White to move, mate in two.";

function describe(square: Square, piece?: { type: PieceSymbol; color: Color }): string {
  if (!piece) return square;
  return `${piece.color === "w" ? "White" : "Black"} ${PIECES[piece.type].name}, ${square}`;
}

function squareColor(dark: boolean, state: "mated" | "selected" | "last" | null): string {
  if (state === "mated") return "bg-[#d9534a]";
  if (state === "selected") return "bg-[#d9c65a]";
  if (state === "last") return dark ? "bg-[#6fa5c4]" : "bg-[#b5d3e6]";
  return dark ? "bg-[#5d8f72]" : "bg-[#e6ebe3]";
}

export default function ChessPuzzle() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * PUZZLES.length));
  const [fen, setFen] = useState(PUZZLES[index].fen);
  const [selected, setSelected] = useState<Square | null>(null);
  const [message, setMessage] = useState(PROMPT);
  const [solved, setSolved] = useState(false);
  const [slide, setSlide] = useState<Slide | null>(null);
  const [last, setLast] = useState<Slide | null>(null);
  const [misses, setMisses] = useState(0);
  const [hint, setHint] = useState<Square | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const load = (next: number, text = PROMPT, slideBack: Slide | null = null) => {
    clearTimeout(timer.current);
    setSlide(slideBack);
    setLast(null);
    setIndex(next);
    setFen(PUZZLES[next].fen);
    setSelected(null);
    setSolved(false);
    setMessage(text);
  };

  const puzzle = PUZZLES[index];
  const game = new Chess(fen);
  const moves = game.turn() === "w" ? game.moves({ verbose: true }) : [];

  const another = () => {
    const step = 1 + Math.floor(Math.random() * (PUZZLES.length - 1));
    load((index + step) % PUZZLES.length);
    setMisses(0);
    setHint(null);
  };

  const focusSquare = (square: Square) => {
    (board.current?.children[SQUARES.indexOf(square)] as HTMLElement | undefined)?.focus();
  };

  const takeBack = (text: string, square: Square, slideBack: Slide | null) => {
    setMisses(misses + 1);
    setMessage(text);
    timer.current = setTimeout(() => {
      load(index, text, slideBack);
      if (board.current?.contains(document.activeElement)) focusSquare(square);
    }, TAKE_BACK_DELAY_MS);
  };

  const showHint = () => {
    const from =
      fen === puzzle.fen
        ? (puzzle.key.slice(0, 2) as Square)
        : moves.find((m) => m.san.endsWith("#"))?.from;
    const piece = from && game.get(from);
    if (!piece) return;
    setHint(from);
    setSelected(null);
    setMessage(`Try moving the ${PIECES[piece.type].name} on ${from}.`);
    focusSquare(from);
  };

  const onSquare = (square: Square) => {
    if (!moves.some((m) => m.from === selected && m.to === square)) {
      const movable = moves.some((m) => m.from === square);
      setSelected(movable && square !== selected ? square : null);
      return;
    }

    const firstMove = fen === puzzle.fen;
    const { from, to } = game.move({ from: selected!, to: square, promotion: "q" });

    setSelected(null);
    setSlide({ from, to });
    setLast({ from, to });
    setFen(game.fen());

    if (firstMove && from + to !== puzzle.key) {
      takeBack("Black gets out of that one. Try a different first move.", from, {
        from: to,
        to: from,
      });
    } else if (firstMove) {
      setHint(null);
      setMessage("That's the move.");
      timer.current = setTimeout(() => {
        const replies = game.moves({ verbose: true });
        const reply = replies[Math.floor(Math.random() * replies.length)];
        game.move(reply);
        setSlide(reply);
        setLast(reply);
        setFen(game.fen());
        setMessage(`That's the move. Black played ${reply.from} to ${reply.to}. Now finish it.`);
      }, REPLY_DELAY_MS);
    } else if (!game.isCheckmate()) {
      const start = from === puzzle.key.slice(2) ? (puzzle.key.slice(0, 2) as Square) : from;
      setHint(null);
      takeBack("So close, but that wasn't mate. Back to the start.", start, null);
    } else {
      setHint(null);
      setSolved(true);
      setMessage(
        puzzle.lichess
          ? "Checkmate. That one came up in a real game."
          : "Checkmate. That problem is credited to Paul Morphy, from the 1800s."
      );
    }
  };

  return (
    <div className="w-full max-w-[26rem]">
      <div ref={board} className="grid grid-cols-8 border border-line" role="group" aria-label="Chess board">
        {SQUARES.map((square, i) => {
          const piece = game.get(square);
          const target = selected !== null && moves.some((m) => m.from === selected && m.to === square);
          const movable = moves.some((m) => m.from === square);
          const sliding = slide?.to === square ? slide : null;
          const mated = solved && piece?.type === "k" && piece.color === "b";
          const state = mated
            ? "mated"
            : selected === square
              ? "selected"
              : last?.from === square || last?.to === square
                ? "last"
                : null;
          const dark = (i + Math.floor(i / 8)) % 2 === 1;
          return (
            <button
              key={square}
              type="button"
              aria-disabled={!target && !movable}
              tabIndex={target || movable ? 0 : -1}
              onClick={() => onSquare(square)}
              aria-label={`${describe(square, piece)}${target ? ", move here" : ""}${mated ? ", checkmated" : ""}`}
              aria-pressed={movable ? selected === square : undefined}
              className={`relative aspect-square flex items-center justify-center select-none focus-visible:z-20 ${
                target || movable ? "" : "cursor-default"
              } ${sliding ? "z-10" : ""} ${squareColor(dark, state)}`}
            >
              {hint === square && (
                <span aria-hidden="true" className="absolute inset-0 border-4 border-[#e0701a]" />
              )}
              {square[0] === "a" && (
                <span aria-hidden="true" className={`${LABEL} top-0.5 left-0.5`}>
                  {square[1]}
                </span>
              )}
              {square[1] === "1" && (
                <span aria-hidden="true" className={`${LABEL} bottom-0.5 right-0.5`}>
                  {square[0]}
                </span>
              )}
              {piece && (
                <span
                  key={sliding ? fen : "still"}
                  aria-hidden="true"
                  style={sliding ? slideStyle(sliding) : undefined}
                  className={`absolute inset-0 flex items-center justify-center ${
                    sliding ? "chess-slide" : mated ? "chess-mated" : ""
                  } text-[clamp(1.75rem,9vw,2.6rem)] leading-none ${
                    piece.color === "w"
                      ? "text-white [-webkit-text-stroke:1.5px_#17191a] [paint-order:stroke_fill]"
                      : "text-[#17191a]"
                  }`}
                >
                  {/* FE0E keeps the pawn from turning into an emoji on phones */}
                  {PIECES[piece.type].glyph + "\uFE0E"}
                </span>
              )}
              {target && (
                <span
                  aria-hidden="true"
                  className={`absolute rounded-full ${
                    piece ? "inset-[6%] border-4 border-black/30" : "w-1/4 h-1/4 bg-black/30"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-4 mb-2">
        {message}
      </p>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <button type="button" className="link" onClick={another}>
          {solved ? "Play another" : "Try a different puzzle"}
        </button>
        {misses >= MISSES_BEFORE_HINT && !hint && moves.length > 0 && (
          <button type="button" className="link" onClick={showHint}>
            Show a hint
          </button>
        )}
        {solved && puzzle.lichess && (
          <a
            href={`https://lichess.org/training/${puzzle.lichess}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            See it on Lichess
          </a>
        )}
      </div>
    </div>
  );
}
