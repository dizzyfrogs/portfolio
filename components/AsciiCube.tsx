"use client";

import { useEffect, useRef } from "react";
import {
  FACES,
  moveAngle,
  randomScramble,
  rotate,
  solve,
  solvedStickers,
  turn,
  type Vec3,
} from "@/lib/cube";

const RAMP = "oo*##%@@";
const SCRAMBLE_MS = 130;
const SOLVE_MS = 300;
const SCRAMBLED_PAUSE_MS = 1200;
const SOLVED_PAUSE_MS = 3000;
const FRAME_MS = 1000 / 30;
const CAMERA = 9;
const LIGHT: Vec3 = [-0.35, 0.75, 0.56];

const DARK = ["#e8eaea", "#f2d13c", "#43b873", "#4a8df0", "#f28a33", "#e5484d"];
const BRIGHT = ["#9aa2a4", "#c79a00", "#1f8a4f", "#2458b8", "#d96a10", "#c0272d"];

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export default function AsciiCube() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stickers = solvedStickers();
    let queue: number[] = [];
    let solution: number[] = [];
    let moveMs = 0;
    let elapsed = 0;
    let wait = 1500;
    let visible = true;
    let yaw = -0.62;
    let pitch = 0.5;
    let frame = 0;
    let last = 0;
    let cellW = 1;
    let cellH = 1;
    let cols = 0;
    let rows = 0;
    let faces = new Int8Array(0);
    let shades = new Uint8Array(0);

    const draw = () => {
      const size = canvas.width;
      const colors = document.documentElement.classList.contains("dark") ? DARK : BRIGHT;
      const eye = rotate(rotate([0, 0, CAMERA], 0, -pitch), 1, -yaw);
      const move = queue[0];
      const active = FACES[move === undefined ? 0 : Math.floor(move / 3)];
      const { axis } = active;
      const angle = move === undefined ? 0 : moveAngle(move) * ease(Math.min(1, elapsed / moveMs));
      faces.fill(-1);

      const quad = (center: Vec3, normal: Vec3, half: Vec3, face: number, spin: (v: Vec3) => Vec3) => {
        const n = spin(normal);
        const c = spin(center);
        if (dot(n, [eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]]) <= 0) return;
        const facing = normal.findIndex((v) => v !== 0);
        const a = (facing + 1) % 3;
        const b = (facing + 2) % 3;
        const points = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([da, db]) => {
          const corner: Vec3 = [...center];
          corner[a] += da * half[a];
          corner[b] += db * half[b];
          const [x, y, z] = rotate(rotate(spin(corner), 1, yaw), 0, pitch);
          const scale = (size * 1.72) / (CAMERA - z);
          return [(size / 2 + x * scale) / cellW, (size / 2 - y * scale) / cellH];
        });
        const lit = dot(rotate(rotate(n, 1, yaw), 0, pitch), LIGHT);
        const shade = Math.min(RAMP.length - 1, Math.floor(Math.max(0, lit) * RAMP.length * 1.05));

        const xs = points.map((p) => p[0]);
        const ys = points.map((p) => p[1]);
        for (let row = Math.max(0, Math.floor(Math.min(...ys))); row < Math.min(rows, Math.max(...ys)); row++) {
          for (let col = Math.max(0, Math.floor(Math.min(...xs))); col < Math.min(cols, Math.max(...xs)); col++) {
            const signs = points.map(([x, y], i) => {
              const [x2, y2] = points[(i + 1) % 4];
              return (x2 - x) * (row + 0.5 - y) - (y2 - y) * (col + 0.5 - x) > 0;
            });
            if (signs.every((s) => s === signs[0])) {
              faces[row * cols + col] = face;
              shades[row * cols + col] = shade;
            }
          }
        }
      };

      const layers = eye[axis] > 0.5 ? [-1, 0, 1] : eye[axis] < -0.5 ? [1, 0, -1] : [-1, 1, 0];
      for (const layer of layers) {
        const spin = (v: Vec3) =>
          move !== undefined && layer === active.sign ? rotate(v, axis, angle) : v;
        for (const face of FACES) {
          const normal: Vec3 = [0, 0, 0];
          const center: Vec3 = [0, 0, 0];
          const half: Vec3 = [1.5, 1.5, 1.5];
          normal[face.axis] = face.sign;
          half[axis] = 0.5;
          center[axis] = layer;
          center[face.axis] += face.sign * half[face.axis];
          quad(center, normal, half, -1, spin);
        }
        for (const s of stickers) {
          if (s.pos[axis] !== layer) continue;
          const center = s.pos.map((p, i) => p + s.normal[i] * 0.5) as Vec3;
          quad(center, s.normal, [0.44, 0.44, 0.44], s.face, spin);
        }
      }

      ctx.clearRect(0, 0, size, size);
      ctx.font = `500 ${cellH * 1.2}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      faces.forEach((face, i) => {
        if (face < 0) return;
        ctx.fillStyle = colors[face];
        ctx.fillText(RAMP[shades[i]], ((i % cols) + 0.5) * cellW, (Math.floor(i / cols) + 0.5) * cellH);
      });
    };

    const step = (dt: number) => {
      if (wait > 0) {
        wait -= dt;
        return;
      }
      if (!queue.length) {
        if (solution.length) {
          queue = solution;
          solution = [];
          moveMs = SOLVE_MS;
        } else {
          queue = randomScramble();
          solution = solve(queue);
          moveMs = SCRAMBLE_MS;
        }
        elapsed = 0;
        return;
      }
      elapsed += dt;
      if (elapsed < moveMs) return;
      elapsed = 0;
      stickers = turn(stickers, queue[0]);
      queue = queue.slice(1);
      if (!queue.length) wait = solution.length ? SCRAMBLED_PAUSE_MS : SOLVED_PAUSE_MS;
    };

    const tick = (now: number) => {
      frame = visible ? requestAnimationFrame(tick) : 0;
      if (now - last < FRAME_MS - 2) return;
      const dt = Math.min(100, now - last);
      last = now;
      if (!from) yaw += dt * 0.0003;
      step(dt);
      draw();
    };

    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !still && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    onScreen.observe(canvas);

    let from: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      from = { x: e.clientX, y: e.clientY };
    };
    const drag = (e: PointerEvent) => {
      if (!from) return;
      yaw += (e.clientX - from.x) * 0.012;
      pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - from.y) * 0.012));
      from = { x: e.clientX, y: e.clientY };
      if (!frame) draw();
    };
    const up = () => {
      from = null;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", drag);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, window.devicePixelRatio);
      canvas.width = canvas.height = canvas.clientWidth * scale;
      const small = canvas.clientWidth < 200;
      cellW = (small ? 3 : 4) * scale;
      cellH = (small ? 5 : 7) * scale;
      cols = Math.ceil(canvas.width / cellW);
      rows = Math.ceil(canvas.height / cellH);
      faces = new Int8Array(cols * rows);
      shades = new Uint8Array(cols * rows);
      draw();
    });
    resize.observe(canvas);

    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.fonts.ready.then(draw);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      onScreen.disconnect();
      theme.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="float-right w-36 ml-4 -mt-3 md:order-last md:w-[240px] md:m-0 aspect-square font-mono touch-pan-y cursor-grab active:cursor-grabbing"
    />
  );
}
