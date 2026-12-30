/**
 * Turns the ONEXA Visionary face model (a render of white lines on nothing)
 * into short 3D strokes for the "face" formation.
 * Usage: node scripts/trace-face.mjs path/to/face-cutout.webp   (needs ffmpeg)
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const [W, H, COUNT] = [720, 680, 1130];
const raw = execFileSync("ffmpeg", ["-loglevel", "error", "-i", process.argv[2], "-vf", `format=rgba,alphaextract,format=gray,scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-"], { maxBuffer: 1e8 });
const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : raw[y * W + x] / 255);

// How much ink there is around a pixel, and which way it runs.
const describe = (x, y) => {
  let [ink, xx, yy, xy] = [0, 0, 0, 0];
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const v = at(x + i, y + j);
    const gx = at(x + i + 1, y + j) - at(x + i - 1, y + j);
    const gy = at(x + i, y + j + 1) - at(x + i, y + j - 1);
    ink += v; xx += gx * gx; yy += gy * gy; xy += gx * gy;
  }
  const angle = 0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI / 2; // along the line
  const straight = Math.hypot(xx - yy, 2 * xy) / (xx + yy + 1e-6);
  return { ink: ink / 81, angle, straight };
};

const points = [];
for (let y = 6; y < H - 6; y += 2) for (let x = 6; x < W - 6; x += 2) {
  if (at(x, y) < 0.22) continue;
  points.push({ x, y, ...describe(x, y) });
}
// Joints first, then the brightest lines, never two in one place.
points.sort((a, b) => b.ink * (1.4 - b.straight) - a.ink * (1.4 - a.straight));
let kept = [];
for (let gap = 14; gap > 3; gap -= 0.5) {
  const next = [];
  const grid = new Map();
  for (const p of points) {
    const [gx, gy] = [Math.floor(p.x / gap), Math.floor(p.y / gap)];
    let free = true;
    for (let j = -1; j <= 1 && free; j++) for (let i = -1; i <= 1 && free; i++)
      for (const q of grid.get(`${gx + i},${gy + j}`) ?? []) if (Math.hypot(q.x - p.x, q.y - p.y) < gap) { free = false; break; }
    if (!free) continue;
    const key = `${gx},${gy}`;
    grid.set(key, [...(grid.get(key) ?? []), p]);
    next.push(p);
  }
  kept = next.map((p) => ({ ...p, gap }));
  if (next.length >= COUNT) break;
}
kept = kept.slice(0, COUNT);
const xs = kept.map((p) => p.x).sort((a, b) => a - b), ys = kept.map((p) => p.y).sort((a, b) => a - b);
const q = (list, t) => list[Math.floor(t * (list.length - 1))];
const [cx, cy] = [(q(xs, 0.02) + q(xs, 0.98)) / 2, (q(ys, 0.01) + q(ys, 0.99)) / 2];
const half = (q(ys, 0.99) - q(ys, 0.01)) / 2;
// x, y in heads (-1..1), angle, length, glow; whole numbers keep the file small.
const flat = kept.flatMap((p) => {
  const joint = p.straight < 0.45 && p.ink > 0.3;
  return [
    Math.round(((p.x - cx) / half) * 1000), Math.round(((cy - p.y) / half) * 1000), Math.round(-p.angle * 100),
    joint ? 0 : Math.round((p.gap / half) * 1150), Math.round(Math.min(1, 0.3 + p.ink * 1.3) * 100),
  ];
});
writeFileSync(new URL("../src/components/ocean/face.json", import.meta.url), JSON.stringify(flat));
console.log(kept.length, "strokes, gap", kept[0].gap, "width", (q(xs, 0.98) - q(xs, 0.02)) / 2 / half);
