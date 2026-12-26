"use client";

import dynamic from "next/dynamic";

// keeps chess.js out of every other page
const ChessPuzzle = dynamic(() => import("./ChessPuzzle"), {
  ssr: false,
  loading: () => <div className="w-full max-w-[26rem] aspect-square border border-line" />,
});

export default ChessPuzzle;
