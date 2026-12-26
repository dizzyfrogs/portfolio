export type Vec3 = [number, number, number];
export interface Sticker {
  pos: Vec3;
  normal: Vec3;
  face: number;
}

// faces go U D F B L R, moves are face * 3 + quarter turns - 1
export const FACES: { axis: 0 | 1 | 2; sign: 1 | -1 }[] = [
  { axis: 1, sign: 1 },
  { axis: 1, sign: -1 },
  { axis: 2, sign: 1 },
  { axis: 2, sign: -1 },
  { axis: 0, sign: -1 },
  { axis: 0, sign: 1 },
];

export const inverseMove = (move: number) => move + 2 - 2 * (move % 3);
export function moveAngle(move: number): number {
  const quarters = [1, 2, -1][move % 3];
  return -FACES[Math.floor(move / 3)].sign * quarters * (Math.PI / 2);
}

export function rotate(v: Vec3, axis: 0 | 1 | 2, angle: number): Vec3 {
  const a = (axis + 1) % 3;
  const b = (axis + 2) % 3;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const out: Vec3 = [...v];
  out[a] = v[a] * cos - v[b] * sin;
  out[b] = v[a] * sin + v[b] * cos;
  return out;
}

export function solvedStickers(): Sticker[] {
  return FACES.flatMap(({ axis, sign }, face) => {
    const stickers: Sticker[] = [];
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const pos: Vec3 = [0, 0, 0];
        const normal: Vec3 = [0, 0, 0];
        pos[axis] = normal[axis] = sign;
        pos[(axis + 1) % 3] = i;
        pos[(axis + 2) % 3] = j;
        stickers.push({ pos, normal, face });
      }
    }
    return stickers;
  });
}

export function turn(stickers: Sticker[], move: number): Sticker[] {
  const { axis, sign } = FACES[Math.floor(move / 3)];
  const angle = moveAngle(move);
  const snap = (v: Vec3) => rotate(v, axis, angle).map(Math.round) as Vec3;
  return stickers.map((s) =>
    s.pos[axis] === sign ? { ...s, pos: snap(s.pos), normal: snap(s.normal) } : s
  );
}

export function randomScramble(length = 20): number[] {
  const moves: number[] = [];
  while (moves.length < length) {
    const face = Math.floor(Math.random() * 6);
    const last = moves.length ? Math.floor(moves[moves.length - 1] / 3) : -1;
    if (face === last || (face === last - 1 && last % 2 === 1)) continue;
    moves.push(face * 3 + Math.floor(Math.random() * 3));
  }
  return moves;
}

// thistlethwaite's algorithm, based on stefan pochmann's version
const AFFECTED = [
  [0, 1, 2, 3, 0, 1, 2, 3],
  [4, 7, 6, 5, 4, 5, 6, 7],
  [0, 9, 4, 8, 0, 3, 5, 4],
  [2, 10, 6, 11, 2, 1, 7, 6],
  [3, 11, 7, 9, 3, 2, 6, 5],
  [1, 8, 5, 10, 1, 0, 4, 7],
];

const PHASE_MOVES = [262143, 259263, 74943, 74898];

const SOLVED = Array.from({ length: 40 }, (_, i) => (i < 20 ? i : 0));

function applyMove(state: number[], move: number): number[] {
  const face = Math.floor(move / 3);
  let next = state;
  for (let turns = (move % 3) + 1; turns > 0; turns--) {
    const old = next;
    next = [...old];
    for (let i = 0; i < 8; i++) {
      const corner = i > 3 ? 1 : 0;
      const target = AFFECTED[face][i] + corner * 12;
      const source = AFFECTED[face][(i & 3) === 3 ? i - 3 : i + 1] + corner * 12;
      const twist = corner ? (face < 2 ? 0 : 2 - (i & 1)) : face === 2 || face === 3 ? 1 : 0;
      next[target] = old[source];
      next[target + 20] = (old[source + 20] + twist) % (2 + corner);
    }
  }
  return next;
}
function phaseId(state: number[], phase: number): string {
  if (phase === 0) return state.slice(20, 32).join();
  if (phase === 1) {
    let slice = 0;
    for (let e = 0; e < 12; e++) slice |= (state[e] >> 3) << e;
    return `${slice},${state.slice(32).join()}`;
  }
  if (phase === 2) {
    let edges = 0;
    let corners = 0;
    let parity = 0;
    for (let e = 0; e < 12; e++) edges |= (state[e] > 7 ? 2 : state[e] & 1) << (2 * e);
    for (let c = 0; c < 8; c++) corners |= ((state[c + 12] - 12) & 5) << (3 * c);
    for (let i = 12; i < 20; i++) {
      for (let j = i + 1; j < 20; j++) parity ^= state[i] > state[j] ? 1 : 0;
    }
    return `${edges},${corners},${parity}`;
  }
  return state.join();
}

interface Node {
  state: number[];
  id: string;
  parent: Node | null;
  move: number;
  forward: boolean;
}

function pathFromRoot(node: Node): number[] {
  const moves: number[] = [];
  for (let n = node; n.parent; n = n.parent) moves.unshift(n.move);
  return moves;
}

function solvePhase(start: number[], phase: number): number[] {
  const root = (state: number[], forward: boolean): Node => ({
    state,
    id: phaseId(state, phase),
    parent: null,
    move: -1,
    forward,
  });
  const from = root(start, true);
  const goal = root(SOLVED, false);
  if (from.id === goal.id) return [];

  const seen = new Map([
    [from.id, from],
    [goal.id, goal],
  ]);
  const queue = [from, goal];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (let move = 0; move < 18; move++) {
      if (!(PHASE_MOVES[phase] & (1 << move))) continue;
      const state = applyMove(node.state, move);
      const id = phaseId(state, phase);
      const met = seen.get(id);
      if (!met) {
        const child = { state, id, parent: node, move, forward: node.forward };
        seen.set(id, child);
        queue.push(child);
      } else if (met.forward !== node.forward) {
        const there = pathFromRoot(node.forward ? node : met);
        const back = pathFromRoot(node.forward ? met : node);
        const bridge = node.forward ? move : inverseMove(move);
        return [...there, bridge, ...back.reverse().map(inverseMove)];
      }
    }
  }
  throw new Error("Unsolvable cube state");
}
export function solve(scramble: number[]): number[] {
  let state = scramble.reduce(applyMove, SOLVED);
  const solution: number[] = [];
  for (let phase = 0; phase < 4; phase++) {
    const moves = solvePhase(state, phase);
    state = moves.reduce(applyMove, state);
    solution.push(...moves);
  }
  return solution.reduce<number[]>((out, move) => {
    const last = out[out.length - 1];
    if (last === undefined || Math.floor(last / 3) !== Math.floor(move / 3)) return [...out, move];
    const turns = ((last % 3) + (move % 3) + 2) % 4;
    return turns ? [...out.slice(0, -1), Math.floor(move / 3) * 3 + turns - 1] : out.slice(0, -1);
  }, []);
}
