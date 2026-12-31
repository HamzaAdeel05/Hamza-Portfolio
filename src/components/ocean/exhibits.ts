import { showcase } from "@/lib/showcase";
import type { FormationId } from "./formations";

type Exhibit = {
  formation: FormationId;
  /** Metres it takes up, which is what decides how large it is shown. */
  size: [width: number, height: number];
  /** How it is turned at rest: around, then up and down (rad). */
  turn: [number, number];
  /** What it does once it has formed, by seconds since then. */
  live: (seconds: number) => number;
};

/** From 0 to 1 over some seconds, gently, after a pause. */
const rise = (seconds: number, after: number, over: number) => {
  const t = Math.min(1, Math.max(0, (seconds - after) / over));
  return t * t * (3 - 2 * t);
};

/** What each project is, as one object. */
const objects: Record<string, Exhibit> = {
  // The assistant's own face.
  visionary: { formation: "face", size: [19, 25], turn: [-0.2, 0], live: () => 0.5 },
  // An email, coming out of its envelope.
  insight: { formation: "letter", size: [24, 23], turn: [-0.32, 0.12], live: (s) => rise(s, 0.2, 1.8) },
  // An eye, opening.
  "face-recognition": { formation: "eye", size: [26, 15], turn: [0.2, 0], live: (s) => 0.5 * rise(s, 0.3, 1.2) },
  mediguide: { formation: "helix", size: [30, 15], turn: [0.35, 0.1], live: (s) => 0.5 + 0.5 * Math.sin(s * 0.7) },
  // The month, counted up.
  finwise: { formation: "market", size: [40, 31], turn: [0.35, 0.2], live: (s) => 0.7 * rise(s, 0, 1.6) + 0.12 * Math.sin(s * 0.5) },
  // A sentence, falling into place.
  onegpt: { formation: "braces", size: [32, 22], turn: [-0.3, 0.05], live: (s) => 0.5 * rise(s, 0.9, 2.2) },
  netflix: { formation: "reel", size: [27, 29], turn: [0.2, 0.16], live: () => 0.5 },
  blogs: { formation: "leaves", size: [28, 22], turn: [0.1, 0.3], live: () => 0.5 },
  alaya: { formation: "dial", size: [23, 23], turn: [0.4, 0], live: (s) => 0.5 + 0.3 * Math.sin(s * 0.5) },
  cuibex: { formation: "pipeline", size: [36, 19], turn: [0.6, 0.12], live: () => 0.5 },
  // The answers, coming away from the paper.
  momentum: { formation: "sheet", size: [22, 22], turn: [-0.55, 0.08], live: (s) => 0.75 * rise(s, 0.8, 2) },
  maple54: { formation: "floors", size: [28, 26], turn: [0.5, 0.25], live: () => 0.5 },
};

/** In the order of the lights. */
export const EXHIBITS = showcase.map(({ id }) => objects[id]);
