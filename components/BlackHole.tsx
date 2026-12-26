"use client";

import { useEffect, useRef } from "react";

const RAMP = ".:-=+*o#%@";
const COLORS = 6;
const HITS = 2;
const INNER = 2.7;
const OUTER = 11;
const RING = 2.72;
const LOOP = 14;
const FRAME_MS = 1000 / 30;

const NOISE = 64;
const noise = new Float32Array(NOISE * NOISE);
for (let i = 0, seed = 7; i < noise.length; i++) {
  seed = (seed * 16807) % 2147483647;
  noise[i] = seed / 2147483647;
}

function sample(x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const at = (i: number, j: number) => noise[(j & 63) * NOISE + (i & 63)];
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
  const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
  return top * (1 - fy) + bottom * fy;
}

const gas = (r: number, turns: number) =>
  0.65 * sample(turns * 16, r * 5) + 0.35 * sample(turns * 32 + 9, r * 11);

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;

function palette(dark: boolean) {
  return Array.from({ length: COLORS }, (_, i) => {
    const t = i / (COLORS - 1);
    if (!dark) return mix([150, 156, 157], [23, 25, 26], Math.min(1, t * 1.4));
    return t < 0.5
      ? mix([140, 56, 18], [240, 132, 36], t * 2)
      : mix([240, 132, 36], [255, 226, 150], t * 2 - 1);
  });
}

export default function BlackHole() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let cellW = 0;
    let cellH = 0;
    let unit = 1;
    let radius = new Float32Array(0);
    let angle = new Float32Array(0);
    let light = new Float32Array(0);
    let ring = new Float32Array(0);
    let atlas = document.createElement("canvas");
    let frame = 0;
    let last = 0;
    let time = 4;
    let visible = true;
    let odd = 0;
    const tilt = { lift: 0.1, roll: -0.13 };
    const target = { ...tilt };

    // follow each character's line of sight as gravity bends it, and note where it crosses the disk
    const trace = (firstRow = 0, everyRow = 1) => {
      const { lift, roll } = tilt;
      const nx = -Math.sin(roll) * Math.cos(lift);
      const ny = Math.cos(roll) * Math.cos(lift);
      const nz = Math.sin(lift);
      const ux = Math.cos(roll);
      const uy = Math.sin(roll);
      const wx = -nz * uy;
      const wy = nz * ux;
      const wz = nx * uy - ny * ux;

      for (let row = firstRow; row < rows; row += everyRow) {
        radius.fill(0, row * cols * HITS, (row + 1) * cols * HITS);
        for (let col = 0; col < cols; col++) {
          let x = ((col + 0.5) * cellW - (cols * cellW) / 2) / unit;
          let y = ((rows * cellH) / 2 - (row + 0.5) * cellH) / unit;
          const miss = Math.hypot(x, y);
          if (miss > 12) continue;
          ring[row * cols + col] = Math.exp(-(((miss - RING) / 0.13) ** 2));
          const maxHits = miss < RING ? 1 : HITS;
          let z = 14;
          let vx = 0;
          let vy = 0;
          let vz = -1;
          const pull = -1.5 * miss * miss;
          let side = x * nx + y * ny + z * nz;
          let hits = 0;

          for (let i = 0; i < 260 && hits < maxHits; i++) {
            const r2 = x * x + y * y + z * z;
            if (r2 < 1 || (r2 > 220 && z < 0)) break;
            const step = Math.sqrt(r2) * 0.09;
            const k = (pull / (r2 * r2 * Math.sqrt(r2))) * step;
            vx += x * k;
            vy += y * k;
            vz += z * k;
            x += vx * step;
            y += vy * step;
            z += vz * step;

            const now = x * nx + y * ny + z * nz;
            if (now * side < 0) {
              const back = (now / (now - side)) * step;
              const hx = x - vx * back;
              const hy = y - vy * back;
              const hz = z - vz * back;
              const r = Math.hypot(hx, hy, hz);
              if (r > INNER && r < OUTER) {
                const at = (row * cols + col) * HITS + hits++;
                const toward = (ny * hx - nx * hy) / r;
                const boost = (1 + toward * 0.75 * Math.sqrt(1 / r)) ** 3;
                const edge = Math.min(1, (r - INNER) * 3) * Math.min(1, (OUTER - r) / 5);
                radius[at] = r;
                angle[at] = Math.atan2(hx * wx + hy * wy + hz * wz, hx * ux + hy * uy) / (2 * Math.PI) + 1;
                light[at] = edge * boost * (INNER / r) ** 0.75;
              }
            }
            side = now;
          }
        }
      }
    };

    const buildAtlas = () => {
      const dark = document.documentElement.classList.contains("dark");
      const font = getComputedStyle(canvas).fontFamily;
      atlas = document.createElement("canvas");
      atlas.width = cellW * RAMP.length;
      atlas.height = cellH * COLORS;
      const a = atlas.getContext("2d");
      if (!a) return;
      a.font = `${cellH * 0.95}px ${font}`;
      a.textAlign = "center";
      a.textBaseline = "middle";
      palette(dark).forEach((color, row) => {
        a.fillStyle = color;
        RAMP.split("").forEach((char, col) => {
          a.fillText(char, (col + 0.5) * cellW, (row + 0.5) * cellH);
        });
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // two copies of the swirl fade in and out so the gas never winds up too tight
      const a = (time / LOOP) % 1;
      const b = (a + 0.5) % 1;
      const fade = 1 - Math.abs(2 * a - 1);

      for (let cell = 0; cell < cols * rows; cell++) {
        let sum = 0;
        let through = 1;
        for (let h = 0; h < HITS; h++) {
          const at = cell * HITS + h;
          const r = radius[at];
          if (!r) break;
          const spin = (LOOP * 0.85) / (r * Math.sqrt(r));
          const swirl =
            gas(r, angle[at] + 4 + a * spin) * fade + gas(r, angle[at] + 4.37 + b * spin) * (1 - fade);
          sum += through * light[at] * Math.max(0, swirl * 2.4 - 0.4);
          through *= 0.35;
        }
        sum += through * ring[cell] * 0.9;
        const glow = 1 - Math.exp(-sum * 1.3);
        if (glow < 0.035) continue;
        const char = Math.min(RAMP.length - 1, Math.floor(glow * RAMP.length));
        const color = Math.min(COLORS - 1, Math.floor(glow * COLORS));
        ctx.drawImage(
          atlas,
          char * cellW, color * cellH, cellW, cellH,
          (cell % cols) * cellW, Math.floor(cell / cols) * cellH, cellW, cellH
        );
      }
    };

    const tick = (now: number) => {
      frame = visible ? requestAnimationFrame(tick) : 0;
      if (now - last < FRAME_MS - 2) return;
      time += Math.min(100, now - last) / 1000;
      last = now;
      const dl = target.lift - tilt.lift;
      const dr = target.roll - tilt.roll;
      if (Math.abs(dl) + Math.abs(dr) > 0.002) {
        tilt.lift += dl * 0.08;
        tilt.roll += dr * 0.08;
        // half the rows per frame is plenty while it's moving
        trace(odd, 2);
        odd = 1 - odd;
      }
      draw();
    };

    const start = () => {
      if (still) draw();
      else if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, window.devicePixelRatio);
      const small = canvas.clientWidth < 640;
      cellW = Math.round((small ? 4 : 5) * scale);
      cellH = Math.round((small ? 7 : 8) * scale);
      cols = Math.ceil((canvas.clientWidth * scale) / cellW);
      rows = Math.ceil((canvas.clientHeight * scale) / cellH);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      unit = Math.min(canvas.width / 20, canvas.height / 9);
      radius = new Float32Array(cols * rows * HITS);
      angle = new Float32Array(cols * rows * HITS);
      light = new Float32Array(cols * rows * HITS);
      ring = new Float32Array(cols * rows);
      buildAtlas();
      trace();
      draw();
    });
    resize.observe(canvas);

    const theme = new MutationObserver(() => {
      buildAtlas();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    onScreen.observe(canvas);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.lift = 0.12 + (e.clientY / window.innerHeight - 0.5) * 0.14;
      target.roll = -0.13 + (e.clientX / window.innerWidth - 0.5) * 0.24;
    };
    if (!still) window.addEventListener("pointermove", onMove, { passive: true });

    document.fonts.ready.then(() => {
      buildAtlas();
      draw();
    });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      theme.disconnect();
      onScreen.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute pointer-events-none font-mono -translate-x-1/2 top-20 left-[calc(50%+80px)] w-[560px] h-[280px] md:top-12 md:left-[calc(50%+230px)] md:w-[1120px] md:h-[470px] [mask-image:linear-gradient(#000_50%,transparent_84%)]"
    />
  );
}
