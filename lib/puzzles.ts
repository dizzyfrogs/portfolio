export interface Puzzle {
  fen: string;
  key: string;
  lichess?: string;
}

// all white to move, mate in 2
export const PUZZLES: Puzzle[] = [
  // paul morphy
  { fen: "kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1", key: "a1a6" },
  { fen: "7k/p2R1rqp/1p6/4Q3/8/2P2P2/6PK/8 w - - 0 45", key: "d7d8", lichess: "0IXn3" },
  { fen: "1Q2r3/p2k4/2p1p1q1/2Pp4/P2P1bP1/4p2r/4R3/1R4K1 w - - 2 32", key: "b1b7", lichess: "8WUdq" },
  { fen: "8/pb6/1p2p3/4Pkpp/PPBK1p2/7P/6P1/8 w - - 3 38", key: "c4d3", lichess: "oYQCT" },
  { fen: "2B5/5Qp1/p2bp1qp/6Pk/3P4/q3B3/5PK1/8 w - - 1 47", key: "f7f3", lichess: "AES8r" },
  { fen: "1r6/7k/6p1/8/2pBp1N1/3qP2P/6P1/5RK1 w - - 4 44", key: "f1f7", lichess: "7ZdPY" },
  { fen: "8/1R3pkp/3p2p1/p2Nb1N1/6PK/3nP2P/5r2/8 w - - 2 36", key: "g5e6", lichess: "gTikj" },
  { fen: "6rk/pp3Qp1/2p2RP1/3p4/8/7P/P1q1rR1K/8 w - - 1 30", key: "f7g8", lichess: "h9fbm" },
  { fen: "rn1qkbnr/p1p2p1p/4B1p1/8/3P4/1Q2P3/PP3P1P/RNB1K1Nb w Qkq - 0 9", key: "e6f7", lichess: "x56uf" },
  { fen: "8/7p/5p2/4p1k1/3q2P1/6K1/2Q5/8 w - - 0 51", key: "c2f5", lichess: "kdAiL" },
  { fen: "8/pR6/2p1Npk1/6p1/2P2bP1/3p1P2/r7/5K2 w - - 0 52", key: "e6f8", lichess: "kyF5A" },
];
