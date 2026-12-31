import { MathUtils } from "three";
import { SCENE_ORDER, journey, scenesOf, type SceneId, type TrackId } from "@/lib/journey";
import type { FormationId } from "./formations";

/**
 * The map of the world and the flight through it. Every scene has a fixed
 * place; the camera's position is a pure function of the journey position, so
 * scrolling back retraces the same path exactly.
 */
const { atan2, cos, sin } = Math;

/** Where the HA mark stands: at the start, and again at the end. */
export const HERO_MARK_Z = -60;
const FIRST_STATION_Z = -175;
const STATION_SPACING = 105;
/** The lamps of the experience scene stand this far apart (local units). */
export const LAMP_SPACING = 26;
export const LAMP_X = 13;
const PIER_LENGTH = 5 * LAMP_SPACING;
const FIRST_DEEP = SCENE_ORDER.indexOf("about");
const LAST_DEEP = SCENE_ORDER.indexOf("education");
const BRINK = SCENE_ORDER.indexOf("brink");
export const OVERVIEW = SCENE_ORDER.indexOf("work");
const EXPERIENCE = SCENE_ORDER.indexOf("experience");
const RISE = SCENE_ORDER.indexOf("rise");
export const FINAL_MARK_Z =
  FIRST_STATION_Z - (LAST_DEEP - FIRST_DEEP) * STATION_SPACING - PIER_LENGTH - 190;

/** The seabed falls away along the route. Matches floorLevel() in seabed.glsl. */
export const SLOPE = 0.0343;
/** Past the expertise scenes the seabed drops away. Also in seabedVertex.glsl. */
const CLIFF = { top: -672, foot: -716, drop: 34 };
export const floorDrop = (z: number) => CLIFF.drop * (1 - MathUtils.smoothstep(z, CLIFF.foot, CLIFF.top));
const stationDepth = (z: number) => -17 + SLOPE * (z - FIRST_STATION_Z) - floorDrop(z);

/** Each project lies in open water beside the route, in its own depth of light. */
const PROJECT_X = 900;
const PROJECT_Z: Record<Exclude<TrackId, "home">, number> = {
  insight: -60,
  momentum: -240,
  "face-recognition": -400,
  onegpt: -300,
  finwise: -330,
  blogs: -110,
  maple54: -180,
  netflix: -640,
  mediguide: -270,
  cuibex: -480,
  alaya: -560,
  visionary: -820,
};

type Leg = {
  formation: FormationId;
  /** Which side of the frame the structure takes on wide screens. */
  side: number;
  /** Camera move while the text is read, start to end: distance (m), height
   * below the structure's centre (m), and angle around it (rad). */
  distance: [number, number];
  below: [number, number];
  orbit: [number, number];
  haze: number;
  /** How far the shards are scattered on arrival, before they assemble. */
  loose: number;
  /** Colour of the water here, and how far one can see through it. */
  tint: [number, number, number];
  clarity: number;
  /** Stays with the previous scene's structure and only moves the camera. */
  stay: boolean;
  /** Holds the structure higher in a wide window, clear of the text below it. */
  raise?: number;
};

const leg = (
  formation: FormationId,
  side: Leg["side"],
  distance: Leg["distance"],
  below: Leg["below"],
  orbit: Leg["orbit"],
  options: Partial<Leg> = {},
): Leg => ({
  formation, side, distance, below, orbit,
  haze: 0.8, loose: 0, tint: [0.35, 0.8, 1.15], clarity: 1, stay: false,
  ...options,
});

const LEGS: Record<SceneId, Leg> = {
  hero: leg("mark", 0, [60, 60], [0, 0], [0, 0], { haze: 1 }),
  dive: leg("mark", 0, [60, 60], [0, 0], [0, 0], { haze: 1, clarity: 1.1 }),
  // Sinking towards the light at the end of the colonnade.
  about: leg("gateway", 1, [88, 52], [-3, 1], [0.12, -0.04], { clarity: 1.15 }),
  // Circling a building site.
  web: leg("interface", 1, [76, 58], [3, 0], [0.34, -0.12], { loose: 1 }),
  ai: leg("lattice", -1, [78, 52], [5, -4], [-0.4, 0.16], { tint: [0.4, 0.72, 1.25] }),
  // A sideways track along the network.
  automation: leg("network", 1, [62, 58], [2, 3], [-0.3, 0.3]),
  // A crane shot, foundations to roof.
  software: leg("modules", -1, [66, 60], [9, -7], [0.1, 0.22], { loose: 0.7 }),
  // Over the edge: see brinkPose(). The lights come on in the dark below.
  brink: leg("lights", -1, [120, 60], [0, 0], [0, 0], { haze: 1.5, tint: [0.3, 0.7, 1.05], clarity: 1.7 }),
  work: leg("lights", -1, [58, 56], [-3.4, -3.4], [0, 0], { haze: 0.4, tint: [0.3, 0.7, 1.05], clarity: 1.2, stay: true }),

  // The face gathers out of the dark, and the camera comes close.
  visionary: leg("face", 0.62, [82, 44], [-4, 0], [0.5, 0.06], { loose: 0.35, haze: 0.5, tint: [0.42, 0.72, 1.25], clarity: 1.2 }),
  "visionary-voice": leg("voice", -1, [98, 46], [0, 0], [0, 0], { tint: [0.5, 0.66, 1.4], clarity: 0.9 }),
  "visionary-panels": leg("face", -0.9, [50, 47], [0, 0], [0.05, -0.05], { haze: 0.45, tint: [0.42, 0.72, 1.25], clarity: 1.2 }),
  "visionary-built": leg("face", 1, [74, 96], [-5, -9], [-0.34, -0.5], { haze: 0.4, tint: [0.42, 0.72, 1.25], stay: true }),

  // An open eye, with the points by which its opening is measured.
  "face-recognition": leg("eye", 0, [96, 74], [0, 0], [0.45, 0.05], { haze: 0.5, tint: [0.36, 0.72, 1.15], clarity: 1.3 }),
  "face-recognition-blink": leg("eye", 1.1, [98, 92], [0, 0], [-0.1, -0.25], { raise: 0.13, haze: 0.4, tint: [0.36, 0.72, 1.15], clarity: 1.3, stay: true }),
  "face-recognition-built": leg("eye", 1, [80, 68], [2, -2], [-0.3, -0.5], { haze: 0.5, tint: [0.36, 0.72, 1.15], clarity: 1.2, stay: true }),

  // A sentence, and the braces that are waiting for it.
  onegpt: leg("braces", 0.75, [92, 66], [-3, 0], [-0.45, -0.15], { haze: 0.5, tint: [0.34, 0.86, 1.05], clarity: 1.3 }),
  "onegpt-asked": leg("braces", -1.1, [106, 100], [0, 0], [0.1, 0.25], { raise: 0.13, haze: 0.35, tint: [0.34, 0.86, 1.05], clarity: 1.2, stay: true }),
  "onegpt-built": leg("braces", -1, [80, 66], [2, -2], [0.3, 0.5], { haze: 0.5, tint: [0.34, 0.86, 1.05], clarity: 1.2, stay: true }),

  // A dark house, and a strip of film winding through it.
  netflix: leg("reel", 0.7, [64, 44], [-6, 2], [0.5, 0], { haze: 0.5, tint: [0.5, 0.62, 1.05], clarity: 1.2 }),
  "netflix-film": leg("reel", 0, [40, 78], [0, 0], [-0.1, 0.5], { haze: 0.18, tint: [0.5, 0.62, 1.05], stay: true }),
  "netflix-built": leg("reel", 0.9, [78, 60], [-5, 4], [0.6, 0.95], { haze: 0.45, tint: [0.5, 0.62, 1.05], stay: true }),

  // A book standing open in clear, shallow water.
  blogs: leg("leaves", 0.9, [66, 50], [-13, -8], [-0.35, 0.05], { haze: 0.55, tint: [0.42, 0.8, 1.1], clarity: 1.3 }),
  "blogs-magazine": leg("leaves", 0, [92, 120], [-8, -9], [0.1, 0.6], { raise: 0.05, haze: 0.35, tint: [0.42, 0.8, 1.1], clarity: 1.2, stay: true }),
  "blogs-written": leg("leaves", 0, [120, 96], [-9, -11], [0.6, 1.1], { haze: 0.45, tint: [0.42, 0.8, 1.1], clarity: 1.2, stay: true }),

  // A front page built like a front: section upon section.
  maple54: leg("floors", 0.85, [80, 60], [13, 7], [-0.6, -0.42], { haze: 0.55, tint: [0.4, 0.8, 1.12], clarity: 1.3, loose: 0.6 }),
  "maple54-page": leg("floors", 0.98, [88, 92], [9, -10], [-0.4, -0.2], { raise: 0.1, haze: 0.3, tint: [0.4, 0.8, 1.12], clarity: 1.2, stay: true }),
  "maple54-built": leg("floors", 0.9, [70, 82], [-10, -15], [0.4, 0.7], { haze: 0.45, tint: [0.4, 0.8, 1.12], clarity: 1.2, stay: true }),

  // Shallow, bright water: scattered storefronts, then the current that takes them.
  insight: leg("field", 0.35, [74, 52], [3, -1], [-0.22, 0.12], { haze: 0.5, tint: [0.32, 0.82, 1.2], clarity: 1.3 }),
  "insight-research": leg("confluence", 0, [70, 40], [-16, -2], [0.3, 0], { haze: 0.5, tint: [0.32, 0.82, 1.2], clarity: 1.2 }),
  "insight-outreach": leg("queue", 0.8, [58, 54], [-7, -5], [0.62, 0.5], { haze: 0.5, tint: [0.32, 0.82, 1.2], clarity: 1.3 }),
  "insight-built": leg("queue", 1, [70, 84], [-6, -8], [0.4, 0.2], { haze: 0.4, tint: [0.32, 0.82, 1.2], clarity: 1.2, stay: true }),
  // From above, then down among the figures.
  finwise: leg("market", -0.9, [84, 62], [-14, -6], [0.3, 0.1], { tint: [0.28, 0.72, 1.1], clarity: 1.25 }),
  "finwise-sum": leg("market", 0.95, [70, 60], [-8, -3], [-0.15, 0.2], { haze: 0.45, tint: [0.28, 0.72, 1.1], clarity: 1.25, stay: true }),
  "finwise-built": leg("market", -1.05, [88, 72], [-10, -3], [0.3, 0.1], { haze: 0.6, tint: [0.28, 0.72, 1.1], clarity: 1.25, stay: true }),
  mediguide: leg("helix", 0, [70, 58], [2, -2], [0.42, 0.05], { raise: 0.06, tint: [0.24, 0.95, 1.0], clarity: 1.1 }),
  "mediguide-levels": leg("helix", 0, [66, 60], [0, 0], [0.05, -0.15], { raise: 0.1, haze: 0.4, tint: [0.24, 0.95, 1.0], clarity: 1.1, stay: true }),
  "mediguide-built": leg("helix", 1, [70, 60], [2, -2], [0.3, -0.3], { haze: 0.6, tint: [0.24, 0.95, 1.0], clarity: 1.1, stay: true }),
  cuibex: leg("pipeline", 0, [88, 64], [-4, 0], [-0.5, -0.12], { raise: -0.05, tint: [0.3, 0.7, 1.3] }),
  "cuibex-line": leg("pipeline", 0, [54, 54], [0, 0], [-0.4, 0.4], { raise: -0.13, haze: 0.4, tint: [0.3, 0.7, 1.3], stay: true }),
  "cuibex-built": leg("pipeline", -1, [70, 56], [-2, 2], [-0.36, 0.14], { haze: 0.6, tint: [0.3, 0.7, 1.3], stay: true }),
  // A sheet of paper, whose answers come away from it and become a table.
  momentum: leg("sheet", 0.8, [66, 48], [-9, 0], [-0.5, -0.24], { haze: 0.5, tint: [0.45, 0.85, 1.05], clarity: 1.3 }),
  "momentum-reading": leg("sheet", -0.95, [52, 84], [0, 0], [-0.1, 0.12], { haze: 0.35, tint: [0.45, 0.85, 1.05], clarity: 1.2, stay: true }),
  "momentum-built": leg("records", -0.9, [66, 92], [-12, -20], [0.36, 0.6], { haze: 0.45, tint: [0.45, 0.85, 1.05], stay: true }),
  "momentum-records": leg("records", 1, [74, 54], [-8, 4], [0.05, -0.18], { loose: 1, tint: [0.45, 0.85, 1.05], clarity: 1.2 }),
  alaya: leg("dial", 0, [96, 72], [1, 0], [0.24, 0], { tint: [0.5, 0.92, 1.1], clarity: 1.3 }),
  "alaya-lens": leg("dial", -1, [84, 74], [0, 0], [0.1, -0.1], { raise: 0.09, haze: 0.4, tint: [0.5, 0.92, 1.1], clarity: 1.3, stay: true }),
  "alaya-built": leg("dial", -1, [70, 54], [1, 0], [0.24, -0.06], { haze: 0.6, tint: [0.5, 0.92, 1.1], clarity: 1.3, stay: true }),
  // Walking the length of the pier: see pierPose().
  experience: leg("pier", 1, [30, 30], [3, 3], [0, 0], { haze: 0.75, tint: [0.28, 0.62, 1.0], clarity: 0.85 }),
  education: leg("steps", 1, [74, 58], [-5, 2], [-0.2, 0.1], { haze: 0.6, tint: [0.3, 0.7, 1.05] }),
  rise: leg("horizon", 0, [60, 60], [0, 0], [0, 0], { clarity: 1.2 }),
  contact: leg("horizon", 0, [60, 60], [0, 0], [0, 0], { haze: 0.8 }),
};

type Pose = [x: number, y: number, z: number, pitch: number, yaw: number];
type Key = { at: number; pose: Pose };

/** Text beside the 3D, or beneath it. Matches "wide" in globals.css. */
export const WIDE_ASPECT = 1.1;

/** The camera's path through one track: smooth, and a pure function of position. */
class Path {
  private readonly slopes: Pose[];

  constructor(private readonly keys: Key[]) {
    // Fritsch-Carlson slopes: smooth, and never overshooting a key.
    const secant = (i: number, c: number) =>
      (keys[i + 1].pose[c] - keys[i].pose[c]) / (keys[i + 1].at - keys[i].at);
    this.slopes = keys.map((_, i) =>
      [0, 1, 2, 3, 4].map((c) => {
        if (i === 0 || i === keys.length - 1) return 0;
        const [before, after] = [secant(i - 1, c), secant(i, c)];
        return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
      }) as Pose);
  }

  sample(position: number, target: Pose) {
    const { keys, slopes } = this;
    let i = keys.findIndex(({ at }) => at > position) - 1;
    if (i < 0) i = position <= keys[0].at ? 0 : keys.length - 2;
    const [a, b] = [keys[i], keys[i + 1]];
    const span = b.at - a.at;
    const t = MathUtils.clamp((position - a.at) / span, 0, 1);
    const [t2, t3] = [t * t, t * t * t];
    for (let c = 0; c < 5; c++) {
      target[c] =
        a.pose[c] * (2 * t3 - 3 * t2 + 1) + slopes[i][c] * span * (t3 - 2 * t2 + t) +
        b.pose[c] * (3 * t2 - 2 * t3) + slopes[i + 1][c] * span * (t3 - t2);
    }
  }
}

export class Route {
  readonly fov: number;
  readonly scale: number;
  readonly wide: boolean;
  /** Tangent of the angle between the view axis and a structure at the side. */
  private readonly aside: number;
  /** How far above the middle of the frame structures sit (rad). */
  private readonly lift: number;
  private readonly halfWidth: number;
  private readonly paths = new Map<TrackId, Path>();

  constructor(aspect: number) {
    this.wide = aspect >= WIDE_ASPECT;
    this.fov = this.wide ? 45 : 50;
    const halfWidth = Math.tan(MathUtils.degToRad(this.fov) / 2) * aspect;
    this.halfWidth = halfWidth;
    this.aside = this.wide ? halfWidth * 0.47 : 0;
    this.lift = this.wide ? 0.07 : 0.29;
    this.scale = this.wide ? Math.min(1, (halfWidth * 120) / 78) : Math.min(0.62, (halfWidth * 120) / 33);
  }

  /** Centre of a scene's structure in the world. */
  station(track: TrackId, index: number): [number, number, number] {
    const scenes = scenesOf(track);
    while (LEGS[scenes[index]].stay) index--;
    if (track !== "home") {
      const z = PROJECT_Z[track] - index * STATION_SPACING;
      return [PROJECT_X + 14 * sin(index * 1.1), stationDepth(z), z];
    }
    const { formation } = LEGS[scenes[index]];
    if (formation === "mark") return [0, 12, HERO_MARK_Z];
    if (formation === "horizon") return [0, 11.4 * this.scale, FINAL_MARK_Z];
    const n = index - FIRST_DEEP;
    const z = FIRST_STATION_Z - n * STATION_SPACING - (index > EXPERIENCE ? PIER_LENGTH : 0);
    return [14 * sin(n * 1.1), stationDepth(z), z];
  }

  /** Camera pose at any position on a track. */
  sample(track: TrackId, position: number, target: Pose) {
    let path = this.paths.get(track);
    if (!path) {
      path = new Path(track === "home" ? this.homeKeys() : this.projectKeys(track));
      this.paths.set(track, path);
    }
    path.sample(position, target);
  }

  /** Point the haze and light are centred on for a settled scene. */
  lightAt(track: TrackId, index: number, dwell: number): [number, number, number] {
    const [x, y, z] = this.station(track, index);
    // The middle of the lights.
    if (track === "home" && index === OVERVIEW) return [x, y - 5.5 * this.scale, z];
    if (track === "home" && index === BRINK) {
      // Waits just past the edge, so the ground is seen to end; then sinks.
      const t = MathUtils.smoothstep(dwell, 0.12, 0.6);
      const lip = stationDepth(CLIFF.top);
      return [MathUtils.lerp(0, x, t), MathUtils.lerp(lip - 9, y - 5.5 * this.scale, t), MathUtils.lerp(CLIFF.top - 12, z, t)];
    }
    if (track !== "home" || index !== EXPERIENCE) return [x, y, z];
    return [x + LAMP_X * this.scale, y, z - dwell * PIER_LENGTH * this.scale];
  }

  private structurePose(track: TrackId, index: number, dwell: number): Pose {
    const { side, distance, below, orbit, formation, raise = 0 } = LEGS[scenesOf(track)[index]];
    // Tall windows stand back from upright structures, and hold them lower.
    const upright = !this.wide && (formation === "face" || formation === "sheet");
    const lift = upright ? 0.2 : this.lift + (this.wide ? raise : 0);
    const [x, y, z] = this.station(track, index);
    const d = MathUtils.lerp(distance[0], distance[1], dwell) * (upright ? 1.2 : 0.88);
    const drop = MathUtils.lerp(below[0], below[1], dwell);
    const angle = MathUtils.lerp(orbit[0], orbit[1], dwell) * (this.wide ? 1 : 0.6);
    const left = -side * this.aside * d;
    return [
      x + left * cos(angle) + d * sin(angle),
      y - drop,
      z - left * sin(angle) + d * cos(angle),
      atan2(drop, d) - lift,
      angle,
    ];
  }

  /** The overview is faced squarely; on tall screens the camera sinks past the lights. */
  private overviewPose(dwell: number): Pose {
    if (this.wide) return this.structurePose("home", OVERVIEW, dwell);
    const [x, y, z] = this.station("home", OVERVIEW);
    // The lights pass along the right edge, clear of the names.
    const right = x - 2.2 * this.scale - this.halfWidth * 46 + 1.4;
    return [right, y + (6 - dwell * 24) * this.scale, z + 46, -0.1, 0];
  }

  /**
   * The middle of the room the overview leaves for the chosen project, and its
   * size in metres. In a wide window it is a place to arrive at; in a tall one
   * it sinks with the camera while the names go by.
   */
  room(position: number) {
    const pose: Pose = [0, 0, 0, 0, 0];
    const at = this.wide ? OVERVIEW + 0.5 : MathUtils.clamp(position, OVERVIEW + 0.2, OVERVIEW + 0.8);
    this.sample("home", at, pose);
    const [x, y, z, pitch] = pose;
    const { room } = journey;
    const depth = this.wide ? 56 : 42;
    const tall = Math.tan(MathUtils.degToRad(this.fov) / 2) * depth * 2;
    const across = this.halfWidth * depth * 2;
    const up = (0.5 - room.y) * tall;
    return {
      centre: [
        x + (room.x - 0.5) * across,
        y + up * cos(pitch) + depth * sin(pitch),
        z + up * sin(pitch) - depth * cos(pitch),
      ] as [number, number, number],
      width: room.width * across,
      height: room.height * tall,
    };
  }

  /** Ground lines [x, z, x, z] from the camera to each structure and past it. */
  sightlines(): [number, number, number, number][] {
    const lines: [number, number, number, number][] = [];
    for (let index = FIRST_DEEP; index <= LAST_DEEP; index++) {
      if (index === BRINK) continue;
      for (let dwell = 0; dwell <= 1; dwell += 0.25) {
        const [cx, , cz] = index === EXPERIENCE ? this.pierPose(dwell) : this.structurePose("home", index, dwell);
        const [x, , z] = this.lightAt("home", index, dwell);
        lines.push([cx, cz, x + (x - cx) * 0.2, z + (z - cz) * 0.2]);
      }
    }
    // The way over the edge.
    const [x, , z] = this.station("home", OVERVIEW);
    lines.push([0, CLIFF.top + 60, x, z]);
    return lines;
  }

  /** Walks past the lamps, keeping the current one 30 m ahead. */
  private pierPose(dwell: number): Pose {
    const [x, y, z] = this.lightAt("home", EXPERIENCE, dwell);
    return [x - (this.wide ? this.aside * 40 : 4), y - 3, z + 30, atan2(3.5, 30) - this.lift, 0];
  }

  private projectKeys(track: TrackId): Key[] {
    return scenesOf(track).flatMap((_, index) =>
      [0, 0.5, 1].map((dwell) => ({ at: index + 0.25 + dwell / 2, pose: this.structurePose(track, index, dwell) })));
  }

  private homeKeys(): Key[] {
    const surface = this.wide ? 0.088 : -0.165;
    const end = FINAL_MARK_Z + 60;
    const keys: Key[] = [];
    const add = (at: number, ...pose: Pose) => keys.push({ at, pose });

    // Above the ocean: glide forward and down, HA passing overhead.
    add(0, 0, 1.5, 0, surface, 0);
    add(0.75, 0, 1.3, -9, surface * 0.75, 0);
    add(1.25, 0, 0.95, -21, surface * 0.4, 0);
    // The crossing is slow, so the waterline is seen to climb the lens.
    add(1.38, 0, 0.42, -26, 0.03, 0);
    add(1.5, 0, -0.42, -30, 0.1, 0);
    // Below: look up at the light through the moving surface. Water only lets
    // the sky in through a cone overhead, so the camera has to tilt this far.
    add(1.58, 0, -1.9, -35.5, 0.72, 0);
    add(1.74, 0, -5.5, -44, 0.95, 0);
    add(1.95, 0, -10, -58, 0.62, 0);

    for (let index = FIRST_DEEP; index <= LAST_DEEP; index++) {
      if (index === BRINK) {
        // Low over the ground towards the edge, out past it, and down.
        const edge = stationDepth(CLIFF.top + 30);
        const [x] = this.station("home", OVERVIEW);
        add(index + 0.22, 0, edge - 1, CLIFF.top + 74, -0.1, 0);
        add(index + 0.42, x * 0.3, edge - 3.5, CLIFF.top + 34, -0.3, 0);
        add(index + 0.6, x * 0.6, edge - 5, CLIFF.top + 6, -0.62, 0);
        add(index + 0.82, x * 0.85, edge - 15, CLIFF.top - 16, -0.5, 0);
        continue;
      }
      const steps = index === EXPERIENCE ? 5 : 2;
      for (let step = 0; step <= steps; step++) {
        const dwell = step / steps;
        const pose = index === EXPERIENCE
          ? this.pierPose(dwell)
          : index === OVERVIEW ? this.overviewPose(dwell) : this.structurePose("home", index, dwell);
        keys.push({ at: index + 0.25 + dwell / 2, pose });
      }
    }

    // Up towards the light, through the surface, and out onto a calm sea.
    add(RISE + 0.2, 0, -44, end + 92, 0.36, 0);
    add(RISE + 0.42, 0, -15, end + 42, 0.8, 0);
    add(RISE + 0.58, 0, -3.2, end + 25, 0.72, 0);
    add(RISE + 0.68, 0, -0.42, end + 20, 0.1, 0);
    add(RISE + 0.78, 0, 0.42, end + 15, 0.06, 0);
    add(RISE + 1.1, 0, 1.3, end + 5, surface * 0.9, 0);
    add(RISE + 1.35, 0, 1.5, end, surface, 0);
    add(RISE + 2, 0, 1.5, end, surface, 0);
    return keys;
  }
}

/** Live values for this frame. Written only by SceneDirector. */
export const stage = {
  track: "home" as TrackId,
  position: 0,
  mark: 1,
  markZ: HERO_MARK_Z,
  /** True while the HA mark, not the shards, is what lights the water. */
  litByMark: true,
  light: [0, 8.4, HERO_MARK_Z] as [number, number, number],
  /** Fades to 0 while the light moves from the mark to the shards and back. */
  presence: 1,
  haze: 1,
  shards: 0,
  /** 1 for the overview, whose lights are single points across a wide area. */
  scattered: 0,
  /** How many of the overview's lights have come on, 0 to 1. */
  kindle: 0,
  from: 0,
  to: 0,
  morph: 0,
  loose: 0,
  param: 0.5,
  dawn: 0,
  clarity: 1,
  tint: [0.35, 0.8, 1.15] as [number, number, number],
};

const { smoothstep, lerp } = MathUtils;

/**
 * Works out everything but the camera for a position on a track. Intro runs
 * from 0 to 1 as a project's page opens: its structure assembles.
 */
export function poseStage(route: Route, track: TrackId, position: number, intro: number) {
  const home = track === "home";
  const scenes = scenesOf(track);
  const last = scenes.length - 1;
  const shifted = MathUtils.clamp(position - 0.25, 0, home ? last : last + 0.5);
  const from = Math.min(Math.floor(shifted), last);
  const to = Math.min(from + 1, last);
  const blend = smoothstep(shifted - from, 0.5, 1);
  const dwell = Math.min((shifted - from) * 2, 1);
  const [a, b] = [LEGS[scenes[from]], LEGS[scenes[to]]];

  stage.track = track;
  stage.position = position;
  stage.from = from;
  stage.to = to;
  // The shards fly ahead, so there is something to arrive at.
  stage.morph = b.stay ? 0 : smoothstep(shifted - from, 0.5, 0.9);
  stage.loose = Math.max(a.loose * (1 - smoothstep(dwell, 0, 0.55)) * (1 - blend), b.loose * blend, 1 - intro);
  stage.haze = lerp(a.haze, b.haze, blend);
  stage.clarity = lerp(a.clarity, b.clarity, blend);
  for (let i = 0; i < 3; i++) stage.tint[i] = lerp(a.tint[i], b.tint[i], blend);

  const nearEnd = home && position > RISE - 0.05;
  const nearStart = home && position < 2;
  stage.shards = home ? smoothstep(position, 1.86, 2.06) : 1;
  stage.kindle = smoothstep(position, BRINK + 0.42, BRINK + 0.95);
  stage.markZ = nearEnd ? FINAL_MARK_Z : HERO_MARK_Z;
  stage.litByMark = nearEnd || nearStart;
  stage.mark = !home ? 0 : nearEnd ? smoothstep(position, RISE, RISE + 0.35) : 1 - smoothstep(position, 2, 2.2);
  stage.presence = !home
    ? intro
    : nearEnd
      ? smoothstep(position, RISE - 0.05, RISE + 0.3)
      : nearStart
        ? 1 - smoothstep(position, 1.92, 2)
        : smoothstep(position, 2, 2.12) * (1 - smoothstep(position, RISE - 0.25, RISE - 0.05));
  stage.dawn = home ? smoothstep(position, RISE + 0.1, RISE + 1) : 0;

  stage.scattered = lerp(Number(a.formation === "lights"), Number(b.formation === "lights"), stage.morph);

  if (stage.litByMark) {
    stage.light = [0, 8.4, stage.markZ];
  } else {
    const [p, q] = [route.lightAt(track, from, dwell), route.lightAt(track, to, 0)];
    stage.light = [0, 1, 2].map((c) => lerp(p[c], q[c], stage.morph)) as typeof stage.light;
  }
}

export const formationOf = (track: TrackId, index: number) => LEGS[scenesOf(track)[index]].formation;
