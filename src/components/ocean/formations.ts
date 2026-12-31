import { MathUtils, Quaternion, Vector3 } from "three";
import { HA_BARS, HA_BLADES } from "@/lib/haOutline";
import FACE from "./face.json";
import { LAMP_SPACING, LAMP_X } from "./route";

export type FormationId =
  | "mark" | "gateway" | "interface" | "lattice" | "network" | "modules"
  | "voice" | "market" | "helix" | "pipeline" | "records" | "dial"
  | "pier" | "steps" | "horizon"
  | "lights" | "face" | "field" | "confluence" | "queue" | "sheet"
  | "reel" | "leaves" | "floors" | "eye" | "braces" | "letter";

/** How a formation moves. Matches the MOTION_* constants in shardVertex.glsl. */
const MOTION = {
  still: 0, turn: 1, voice: 2, bars: 3, roll: 4, stream: 5, dial: 6,
  lights: 7, face: 8, confluence: 9, queue: 10, lift: 11, drift: 12, reel: 13,
  eye: 14, braces: 15, letter: 16,
} as const;

/**
 * Per shard: place = xyz + glow, size = xyz + group, spin = quaternion,
 * flow = metres it travels along its own x axis (0 = none).
 */
export type Layout = {
  motion: number;
  place: Float32Array;
  size: Float32Array;
  spin: Float32Array;
  flow: Float32Array;
};

/**
 * The overview's lights, in the order of lib/showcase.ts: the examples, then
 * a stretch of dark water, then the client projects.
 */
export const LANTERNS: [number, number, number][] = [
  [-9.5, 8, 0], [-4.4, 5.8, 0], [-11, 3.6, 0], [-6.2, 1.4, 0], [-2.2, -0.8, 0], [-8.8, -3, 0], [-4.6, -5.2, 0], [-10, -7.4, 0],
  [-10.6, -12.4, 0], [-5, -14.6, 0], [-8.8, -16.8, 0], [-3.6, -19, 0],
];

/** The face model: x, y in heads, then angle, length and glow. */
type Stroke = { x: number; y: number; z: number; angle: number; length: number; glow: number };
const strokes: Stroke[] = [];
for (let i = 0; i < FACE.length; i += 5) {
  const [x, y] = [FACE[i] / 1000, FACE[i + 1] / 1000];
  // The drawing is flat; a head is not. A shallow bowl, and a nose.
  const bowl = Math.sqrt(Math.max(0, 1 - (x / 0.74) ** 2 - (Math.max(0, Math.abs(y - 0.05)) / 1.12) ** 2));
  const nose = Math.exp(-((x / 0.1) ** 2) - ((y + 0.18) / 0.2) ** 2) * 0.17;
  const socket = Math.exp(-(((Math.abs(x) - 0.27) / 0.14) ** 2) - ((y - 0.1) / 0.09) ** 2) * 0.09;
  strokes.push({ x, y, z: bowl * 0.62 + nose - socket - 0.3, angle: FACE[i + 2] / 100, length: FACE[i + 3] / 1000, glow: FACE[i + 4] / 100 });
}

const X_AXIS = new Vector3(1, 0, 0);
const Z_AXIS = new Vector3(0, 0, 1);

/** Lays out one formation in a box of about 28 x 20 m centred on the origin. */
class Builder {
  private cursor = 0;
  private readonly layout: Layout;
  private readonly spin = new Quaternion();
  private readonly direction = new Vector3();

  constructor(private readonly count: number, motion: number) {
    this.layout = {
      motion,
      place: new Float32Array(count * 4),
      size: new Float32Array(count * 4),
      spin: new Float32Array(count * 4),
      flow: new Float32Array(count),
    };
  }

  /** Shards not yet used. */
  get left() {
    return this.count - this.cursor;
  }

  box(
    x: number, y: number, z: number,
    w: number, h: number, d: number,
    glow: number, group = -1, spin?: Quaternion, flow = 0,
  ) {
    if (this.left <= 0) return;
    const i = this.cursor++;
    this.layout.place.set([x, y, z, glow], i * 4);
    this.layout.size.set([w, h, d, group], i * 4);
    this.layout.spin.set(spin ? spin.toArray() : [0, 0, 0, 1], i * 4);
    this.layout.flow[i] = flow;
  }

  /** A straight bar between two points, optionally cut into dashes. */
  line(
    a: [number, number, number], b: [number, number, number],
    thickness: number, glow: number, group = -1, pieces = 1, fill = 1, flow = 0,
  ) {
    this.direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = this.direction.length();
    this.spin.setFromUnitVectors(X_AXIS, this.direction.normalize());
    for (let i = 0; i < pieces; i++) {
      const t = (i + 0.5) / pieces;
      this.box(
        a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t,
        (length / pieces) * fill, thickness, thickness, glow, group, this.spin, flow,
      );
    }
  }

  frame(
    x: number, y: number, z: number, w: number, h: number,
    thickness: number, glow: number, group = -1, pieces = 1,
  ) {
    const [l, r, t, b] = [x - w / 2, x + w / 2, y + h / 2, y - h / 2];
    this.line([l, t, z], [r, t, z], thickness, glow, group, pieces);
    this.line([r, t, z], [r, b, z], thickness, glow * 0.75, group, pieces);
    this.line([r, b, z], [l, b, z], thickness, glow * 0.6, group, pieces);
    this.line([l, b, z], [l, t, z], thickness, glow * 0.9, group, pieces);
  }

  /** Spare shards drift around the formation as fine dust. */
  finish(): Layout {
    while (this.left > 0) {
      const size = 0.05 + random() * 0.09;
      this.box(spread(40), spread(22), spread(24), size, size, size, 0.12 + random() * 0.3);
    }
    return this.layout;
  }
}

const random = () => MathUtils.seededRandom();
const spread = (range: number) => (random() - 0.5) * range;
const Y_AXIS = new Vector3(0, 1, 0);
const turnY = (angle: number) => new Quaternion().setFromAxisAngle(Y_AXIS, angle);
const turnZ = (angle: number) => new Quaternion().setFromAxisAngle(Z_AXIS, angle);

const builders: Record<FormationId, (count: number) => Layout> = {
  /** Invisible specks lying on the HA mark: where every shard comes from. */
  mark(count) {
    const b = new Builder(count, MOTION.still);
    const pieces = [...HA_BLADES, ...HA_BARS];
    while (b.left > 0) {
      const piece = pieces[Math.floor(random() * pieces.length)];
      const [p, q, r, s] = piece;
      const [u, v] = [random(), random()];
      const x = MathUtils.lerp(MathUtils.lerp(p[0], q[0], u), MathUtils.lerp(s[0], r[0], u), v);
      const y = MathUtils.lerp(MathUtils.lerp(p[1], q[1], u), MathUtils.lerp(s[1], r[1], u), v);
      b.box(x * 2.05, y * 2.05 - 3.6, 0, 0.14, 0.14, 0.14, 0.8);
    }
    return b.finish();
  },

  /** About: a colonnade of portals leading down into the dark. */
  gateway(count) {
    const b = new Builder(count, MOTION.still);
    for (let i = 0; i < 9; i++) {
      const depth = i / 8;
      const w = 17 - i * 0.2;
      const x = Math.sin(i * 0.42) * 1.6;
      b.frame(x, 0, 12 - i * 13, w, 19, 0.2 + depth * 0.28, 0.35 + depth * 0.65, i, 7);
    }
    for (let i = 0; i < 26; i++) {
      b.box(Math.sin((i / 3) * 0.42) * 1.6, -9.6, 14 - i * 4, 6.5, 0.1, 0.5, 0.3 + i * 0.022);
    }
    b.box(1.2, -1, -118, 5, 17, 0.4, 1);
    return b.finish();
  },

  /** Web: an interface being built, layer in front of layer. */
  interface(count) {
    const b = new Builder(count, MOTION.turn);
    const tiles = (
      x: number, y: number, z: number, columns: number, rows: number,
      cell: number, glow: number, group: number,
    ) => {
      for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows; r++) {
          b.box(
            x + (c - (columns - 1) / 2) * cell, y + (r - (rows - 1) / 2) * cell, z,
            cell * 0.8, cell * 0.8, 0.12, glow * (0.55 + 0.45 * random()), group,
          );
        }
      }
    };
    b.frame(0, 0, 0, 25, 17, 0.16, 0.8, 0, 10);
    b.line([-12.5, 6.7, 0], [12.5, 6.7, 0], 0.1, 0.5, 0, 12);
    for (let i = 0; i < 3; i++) b.box(-11.4 + i * 0.9, 7.6, 0, 0.42, 0.42, 0.2, 0.9, 1);
    for (let i = 0; i < 4; i++) b.box(5 + i * 2, 7.6, 0.6, 1.3, 0.16, 0.12, 0.6, 1);
    // Headline and copy.
    b.box(-6.2, 3.8, 2.2, 9.4, 0.95, 0.25, 1, 2);
    b.box(-7.5, 2.2, 2.2, 6.8, 0.95, 0.25, 0.95, 2);
    for (let i = 0; i < 4; i++) b.box(-6.6 - (i % 2) * 0.6, 0.5 - i * 0.62, 1.4, 8.4 - (i % 2) * 1.4, 0.14, 0.12, 0.45, 3);
    b.box(-9.2, -2.9, 2.8, 3.4, 1, 0.25, 0.9, 4);
    tiles(6.2, 1.6, 3.4, 15, 13, 0.62, 0.6, 5);
    b.frame(6.2, 1.6, 3.4, 10, 8.8, 0.12, 0.9, 5, 5);
    for (let i = 0; i < 3; i++) {
      b.frame(-7.8 + i * 7.9, -6, 1.6 + i * 1.1, 7, 3.2, 0.12, 0.7, 6, 3);
      tiles(-7.8 + i * 7.9, -6, 1.6 + i * 1.1, 9, 3, 0.6, 0.4, 6 + (i === 2 ? 1 : 0));
    }
    return b.finish();
  },

  /** AI: a lit core inside linked shells of nodes. */
  lattice(count) {
    const b = new Builder(count, MOTION.turn);
    b.box(0, 0, 0, 1.7, 1.7, 1.7, 1, 0, turnZ(Math.PI / 4));
    const shells = [
      { radius: 4.2, nodes: 26, size: 0.3, glow: 0.95 },
      { radius: 9.4, nodes: 92, size: 0.26, glow: 0.7 },
    ];
    for (const { radius, nodes, size, glow } of shells) {
      const points = Array.from({ length: nodes }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / nodes;
        const angle = i * 2.39996;
        const r = Math.sqrt(1 - y * y);
        return [Math.cos(angle) * r * radius, y * radius, Math.sin(angle) * r * radius] as [number, number, number];
      });
      points.forEach((p, i) => {
        const group = i % 8;
        b.box(p[0], p[1], p[2], size, size, size, glow, group);
        points
          .map((q, j) => ({ q, j, d: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 }))
          .filter(({ j }) => j > i)
          .sort((m, n) => m.d - n.d)
          .slice(0, 3)
          .forEach(({ q }) => b.line(p, q, 0.055, glow * 0.45, group));
        // Signals travelling between the core and each node.
        if (radius < 5 || i % 3 === 0) {
          b.line([0, 0, 0], p, 0.03, 0.28, group);
          b.box(p[0] / 2, p[1] / 2, p[2] / 2, 0.4, 0.13, 0.13, 1, group,
            new Quaternion().setFromUnitVectors(X_AXIS, new Vector3(...p).normalize()), radius * 0.95);
        }
      });
    }
    return b.finish();
  },

  /** Automation: systems passing information to one another. */
  network(count) {
    const b = new Builder(count, MOTION.still);
    const nodes: [number, number, number][] = [
      [-13, 0, 0], [-6.5, 6, -2], [-6, -5.5, 2], [0, 0.6, 4],
      [5.5, 7, -3], [6.5, -6, 1], [9, 1, 3], [14, -1.5, -1],
    ];
    const links = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [3, 6], [4, 6], [5, 7], [6, 7], [2, 5]];
    nodes.forEach(([x, y, z], g) => {
      const s = g === 3 ? 3 : 2;
      b.frame(x, y, z, s, s, 0.13, 0.9, g, 2);
      b.frame(x, y, z - 1.4, s, s, 0.08, 0.4, g, 2);
      b.box(x, y, z, s * 0.34, s * 0.34, 0.5, 1, g);
    });
    for (const [from, to] of links) {
      const [p, q] = [nodes[from], nodes[to]];
      b.line(p, q, 0.05, 0.34, from, 14, 0.7);
      const direction = new Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      const length = direction.length();
      const spin = new Quaternion().setFromUnitVectors(X_AXIS, direction.normalize());
      for (let i = 0; i < 9; i++) {
        b.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2,
          0.55, 0.17, 0.17, 1, to, spin, length);
      }
    }
    return b.finish();
  },

  /** Software: modules that lock together into one structure. */
  modules(count) {
    const b = new Builder(count, MOTION.turn);
    for (let layer = 0; layer < 8; layer++) {
      const y = -8.4 + layer * 2.4;
      const n = layer < 3 ? 4 : layer < 6 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (layer > 0 && random() < 0.16) continue;
          const [x, z] = [(i - (n - 1) / 2) * 3.1, (j - (n - 1) / 2) * 3.1];
          const lit = random();
          b.box(x, y, z, 2.7, 1.9, 2.7, lit > 0.78 ? 0.75 : 0.03 + lit * 0.05, layer);
          const [w, d] = [1.36, 1.36];
          b.line([x - w, y + 0.96, z + d], [x + w, y + 0.96, z + d], 0.08, 0.9, layer);
          b.line([x + w, y + 0.96, z - d], [x + w, y + 0.96, z + d], 0.08, 0.55, layer);
          b.line([x - w, y + 0.96, z - d], [x - w, y + 0.96, z + d], 0.08, 0.55, layer);
          b.line([x + w, y - 0.96, z + d], [x + w, y + 0.96, z + d], 0.06, 0.4, layer);
        }
      }
    }
    return b.finish();
  },

  /** Vanessa: a voice, as rings of sound. */
  voice(count) {
    const b = new Builder(count, MOTION.voice);
    [{ r: 4.6, n: 90, w: 1.6 }, { r: 7.4, n: 130, w: 2 }, { r: 10, n: 170, w: 1.1 }].forEach(({ r, n, w }, ring) => {
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        b.box(Math.cos(angle) * r, Math.sin(angle) * r, -ring * 1.5, w, 0.13, 0.13, 1 - ring * 0.3, ring, turnZ(angle));
      }
    });
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      b.box(Math.cos(angle) * 2.5, Math.sin(angle) * 2.5, 1, 0.12, 0.42, 0.12, 1, 0, turnZ(angle));
    }
    return b.finish();
  },

  /** FinWise: figures standing in the dark, and the line through them. */
  market(count) {
    const b = new Builder(count, MOTION.bars);
    const value = (c: number, r: number) =>
      2.2 + Math.sin(c * 0.42 + r * 0.7) * 1.3 + Math.sin(c * 0.19 - r * 0.35) * 1.8 + c * 0.16;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 30; c++) {
        const h = Math.max(0.3, value(c, r) * (1 + r * 0.16));
        b.box(-14.5 + c, -9.5 + h / 2, 10 - r * 4.4, 0.34, h, 0.34, 0.14 + 0.5 * random() ** 3 + (r === 3 ? 0.3 : 0), Math.floor(c / 7.5));
      }
    }
    for (let c = 0; c < 29; c++) {
      const y = (i: number) => -1.5 + value(i, 3) * 1.45;
      b.line([-14.5 + c, y(c), 0], [-13.5 + c, y(c + 1), 0], 0.17, 1, Math.floor(c / 7.5));
      b.box(-14.5 + c, y(c), 0, 0.36, 0.36, 0.36, 1, Math.floor(c / 7.5));
    }
    return b.finish();
  },

  /** Face Recognition: an eye, and the six points that say how far it is open. */
  eye(count) {
    const b = new Builder(count, MOTION.eye);
    const lid = (x: number, height: number) => height * (1 - (x / 12) ** 2);
    // group 1 closes: the lids, the points and the lines between them.
    for (const height of [6.4, -4.4]) {
      for (let layer = 0; layer < 3; layer++) {
        const pieces = 62;
        for (let i = 0; i < pieces; i++) {
          const [x0, x1] = [-12 + (i / pieces) * 24, -12 + ((i + 1) / pieces) * 24];
          const [y0, y1] = [lid(x0, height), lid(x1, height)];
          const grow = 1 + layer * 0.09;
          b.line([x0 * grow, y0 * grow, -layer * 1.3], [x1 * grow, y1 * grow, -layer * 1.3], layer ? 0.1 : 0.24, layer ? 0.5 - layer * 0.12 : 1, 1, 1, layer ? 0.55 : 1.02);
        }
      }
      for (const x of [-4.2, 4.2]) b.box(x, lid(x, height), 0.6, 0.8, 0.8, 0.8, 1, 1);
    }
    for (const x of [-12, 12]) b.box(x, 0, 0.6, 0.8, 0.8, 0.8, 1, 1);
    for (const x of [-4.2, 4.2]) b.line([x, lid(x, -4.4), 0.6], [x, lid(x, 6.4), 0.6], 0.08, 0.7, 1, 13, 0.55);
    b.line([-12, 0, 0.6], [12, 0, 0.6], 0.08, 0.45, 1, 34, 0.55);
    // group 2 is seen only between the lids.
    for (const [r, n, size, glow] of [[4.7, 74, 0.2, 0.75], [4.1, 60, 0.12, 0.4], [3.4, 48, 0.12, 0.3], [2, 34, 0.24, 0.9]]) {
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        b.box(Math.cos(angle) * r, 0.6 + Math.sin(angle) * r, -1.4 + (4.7 - r) * 0.3, size, size * 1.7, size, glow, 2, turnZ(angle));
      }
    }
    return b.finish();
  },

  /** OneGPT: a loose sentence, which falls into place between two braces. */
  braces(count) {
    const b = new Builder(count, MOTION.braces);
    const half: [number, number][] = [[3, 9.4], [1.3, 9], [0.4, 7.9], [0.2, 6.2], [0.2, 2.8], [-0.2, 1.3], [-1.9, 0]];
    for (const side of [1, -1]) {
      for (const up of [1, -1]) {
        for (let i = 0; i < half.length - 1; i++) {
          for (const z of [0, -1.1]) {
            const [p, q] = [half[i], half[i + 1]];
            b.line([side * (p[0] - 12.4), up * p[1], z], [side * (q[0] - 12.4), up * q[1], z], z ? 0.16 : 0.5, z ? 0.4 : 0.95, 0, i === 3 ? 5 : 3, 0.9);
          }
        }
      }
    }
    // Rows of code. flow is a letter's place in the sentence, from 1.
    const rows = [[-8.4, 9, 13], [-8.4, 14, 2], [-5.8, 8, 9], [-5.8, 15, 0], [-8.4, 3, 0]];
    let letter = 0;
    rows.forEach(([left, first, second], row) => {
      for (let i = 0; i < first + second; i++) {
        const x = left + (i + (i >= first ? 1.2 : 0)) * 0.64;
        b.box(x, 5.4 - row * 2.7, 0, 0.44, 0.5 + 0.55 * random(), 0.24, i >= first ? 1 : 0.55, 1, undefined, ++letter);
      }
    });
    return b.finish();
  },

  /** MediGuide: a slow, breathing double helix. */
  helix(count) {
    const b = new Builder(count, MOTION.roll);
    const steps = 92;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const x = -14 + t * 28;
      const angle = t * Math.PI * 5;
      const r = 5.4 * (0.72 + 0.28 * Math.sin(t * Math.PI));
      const [y, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
      const group = Math.floor(t * 7.99);
      for (const sign of [1, -1]) {
        b.box(x, y * sign, z * sign, 0.5, 0.42, 0.42, 0.9, group);
        b.box(x + 0.15, y * sign * 1.12, z * sign * 1.12, 0.12, 0.12, 0.12, 0.6, group);
      }
      if (i % 3 === 0) b.line([x, y, z], [x, -y, -z], 0.07, 0.36, group, 6, 0.72);
    }
    return b.finish();
  },

  /** CUIBEX: records streaming through seven gates, disorder to order. */
  pipeline(count) {
    const b = new Builder(count, MOTION.stream);
    for (let g = 0; g < 7; g++) {
      const x = -13.2 + g * 4.4;
      const h = 17 - g * 1.5;
      b.frame(x, 0, 0, 0.9, h, 0.12, 0.8, g, 5);
      b.frame(x, 0, -2.4, 0.9, h, 0.07, 0.35, g, 3);
    }
    while (b.left > 90) {
      b.box(spread(1), spread(15), spread(7), 0.74, 0.3, 0.07, 0.35 + random() * 0.6, -1, undefined, 34);
    }
    return b.finish();
  },

  /** Momentum: paper records settling into rows and columns. */
  records(count) {
    const b = new Builder(count, MOTION.still);
    const [columns, rows] = [9, 22];
    for (let r = 0; r < rows; r++) {
      const y = 9 - r * 0.86;
      for (let c = 0; c < columns; c++) {
        const header = r === 0;
        const width = c === 0 ? 1.4 : 2.7;
        const x = c === 0 ? -13.4 : -14.2 + c * 3.05;
        const ink = header ? 1 : 0.2 + random() ** 2 * 0.7;
        b.box(x, y, 0, width * (header ? 1 : 0.45 + random() * 0.5), header ? 0.42 : 0.24, 0.08, ink, c % 4);
      }
      b.line([-14.4, y - 0.43, -0.3], [13.2, y - 0.43, -0.3], 0.03, 0.4, -1, 4);
    }
    for (let i = 0; i < 160 && b.left > 40; i++) {
      b.box(-14 + (i % 40) * 0.7, -10.2, 0.4 + Math.floor(i / 40), 0.5, 0.08, 0.5, 0.35);
    }
    return b.finish();
  },

  /** Alaya: the measured dial of a trial lens. */
  dial(count) {
    const b = new Builder(count, MOTION.dial);
    // group 0 stays still, group 1 turns as the lens moves.
    for (let i = 0; i < 180; i++) {
      const angle = (i / 180) * Math.PI * 2;
      const major = i % 15 === 0;
      const medium = i % 5 === 0;
      const length = major ? 1.7 : medium ? 1.05 : 0.55;
      const r = 9.8 - length / 2;
      b.box(Math.cos(angle) * r, Math.sin(angle) * r, 0, length, major ? 0.16 : 0.08, 0.1, major ? 1 : medium ? 0.7 : 0.4, 0, turnZ(angle));
    }
    const ring = (r: number, n: number, thickness: number, glow: number, z: number, group: number) => {
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        b.box(Math.cos(angle) * r, Math.sin(angle) * r, z, thickness, ((Math.PI * 2 * r) / n) * 1.04, thickness, glow, group, turnZ(angle));
      }
    };
    ring(10.3, 120, 0.12, 0.8, 0, 0);
    ring(6.6, 90, 0.2, 0.9, 1.5, 1);
    ring(2.5, 54, 0.14, 1, 2.5, 1);
    for (let i = 0; i < 110; i++) {
      const angle = (i / 110) * Math.PI * 2;
      const r = 3.1 + ((i * 7) % 5) * 0.12;
      const end = 5.9 - ((i * 11) % 7) * 0.22;
      b.box(Math.cos(angle) * ((r + end) / 2), Math.sin(angle) * ((r + end) / 2), 1.8, end - r, 0.05, 0.05, 0.42, 1, turnZ(angle));
    }
    b.line([-8.2, 0, 3], [-3, 0, 3], 0.17, 1, 1);
    b.line([3, 0, 3], [8.2, 0, 3], 0.17, 1, 1);
    return b.finish();
  },

  /** Experience: six lamps on a pier, one per chapter. */
  pier(count) {
    const b = new Builder(count, MOTION.still);
    const lamp = (i: number) => [LAMP_X, -i * LAMP_SPACING];
    for (let i = 0; i < 6; i++) {
      const [x, z] = lamp(i);
      const h = 10.5;
      b.line([x, -11.5, z], [x, -11.5 + h, z], 0.16, 0.45, i, 12);
      b.line([x - 1.2, -11.5 + h, z], [x + 1.2, -11.5 + h, z], 0.16, 0.8, i, 3);
      b.box(x, -10 + h, z, 1, 1.9, 1, 1, i);
      b.frame(x, -10 + h, z + 0.7, 1.7, 2.6, 0.08, 0.7, i, 2);
      if (i < 5) {
        const [nx, nz] = lamp(i + 1);
        b.line([x, -11.4, z], [nx, -11.4, nz], 0.1, 0.3, i, 14, 0.6);
      }
    }
    return b.finish();
  },

  /** Education: three rising terraces. */
  steps(count) {
    const b = new Builder(count, MOTION.still);
    for (let i = 0; i < 3; i++) {
      const h = 4 + i * 5;
      const x = -8.5 + i * 8.4;
      for (let j = 0; j < 40; j++) {
        b.box(x - 3.6 + (j % 20) * 0.38, -10.5 + h / 2, j < 20 ? 1 : -3, 0.09, h, 0.09, 0.2 + (j < 20 ? 0.22 : 0), i);
      }
      b.frame(x, -10.5 + h / 2, 1.2, 7.8, h, 0.14, 0.9, i, 8);
      b.box(x, -10.5 + h, -1, 7.8, 0.2, 4.4, 0.8, i);
    }
    return b.finish();
  },

  /** The overview: points of light, each holding its project folded up. */
  lights(count) {
    const b = new Builder(count, MOTION.lights);
    const share = Math.floor((count - 60) / LANTERNS.length);
    const ring = (n: number, r: number, put: (x: number, y: number, angle: number, i: number) => void) => {
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        put(Math.cos(angle) * r, Math.sin(angle) * r, angle, i);
      }
    };
    LANTERNS.forEach(([ox, oy, oz], g) => {
      const put = (x: number, y: number, z: number, w: number, h: number, glow: number, angle = 0, d = 0.06) =>
        b.box(ox + x, oy + y, oz + z, w, h, d, glow, g, angle ? turnZ(angle) : undefined);
      const end = b.left - share;
      const some = (n: number) => Math.max(3, Math.round((n * share) / 112));
      if (g === 0) {
        // The face.
        const step = strokes.length / share;
        for (let i = 0; i < share; i++) {
          const s = strokes[Math.floor(i * step)];
          put(s.x * 2.5, s.y * 2.5, s.z * 2, Math.max(0.09, s.length * 3.4), 0.055, 0.9, s.angle);
        }
      } else if (g === 1) {
        // An envelope, front and back, and the fold of its flap.
        const n = some(14);
        for (const [z, glow] of [[0.3, 1], [-0.3, 0.45]]) {
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n - 0.5;
            for (const side of [1, -1]) {
              put(t * 4.2, side * 1.3, z, 4.2 / n, 0.06, glow);
              if (i % 2) put(side * 2.1, t * 2.6, z, 0.06, 5.2 / n, glow);
            }
          }
        }
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n;
          for (const side of [1, -1]) put(side * 2.1 * (1 - t), 1.3 - t * 1.5, 0.35, 2.6 / n, 0.07, 1, side * 0.62);
        }
      } else if (g === 2) {
        // Contours, tightening towards the middle of a face.
        for (const [r, n] of [[0.6, 14], [1.15, 24], [1.7, 32], [2.2, 40]]) {
          ring(some(n), r, (x, y, angle) => put(x * 0.76, y, (2.2 - r) * 0.6, 0.05, (r * 5.4) / some(n), 0.85, angle));
        }
      } else if (g === 3) {
        const n = some(26);
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const angle = t * Math.PI * 3;
          for (const sign of [1, -1]) put(-2.3 + t * 4.6, Math.sin(angle) * sign, Math.cos(angle) * sign, 0.15, 0.15, 0.95);
          if (i % 2) put(-2.3 + t * 4.6, 0, 0, 0.04, Math.abs(Math.sin(angle)) * 2, 0.4);
        }
      } else if (g === 4) {
        const n = some(12);
        for (let i = 0; i < n; i++) {
          const h = 0.8 + Math.abs(Math.sin(i * 0.9 + 0.5)) * 2 + i * 0.09;
          for (let j = 0; j < 4; j++) put(-2.2 + (i * 4.4) / (n - 1), -1.7 + h / 2, -j * 0.45, 0.12, h, 0.9 - j * 0.2);
          put(-2.2 + (i * 4.4) / (n - 1), -1.6 + h, 0.1, 0.22, 0.05, 1);
        }
      } else if (g === 5) {
        // Lines of writing.
        for (let r = 0; r < 8; r++) {
          let x = -2.2;
          for (let i = 0; x < 2 - ((r * 5) % 4) * 0.5; i++) {
            const w = 0.18 + ((i * 7 + r * 3) % 5) * 0.12;
            put(x + w / 2, 1.6 - r * 0.46, 0, w, 0.09, 0.5 + ((i + r) % 3) * 0.24);
            x += w + 0.13;
          }
        }
      } else if (g === 6) {
        // Three frames of film.
        for (let f = 0; f < 3; f++) {
          const x = (f - 1) * 1.62;
          for (const side of [1, -1]) {
            put(x, side * 0.85, 0, 1.5, 0.05, 0.85);
            put(x + side * 0.75, 0, 0, 0.05, 1.7, 0.6);
            const holes = some(9);
            for (let i = 0; i < holes; i++) put(x - 0.7 + (i * 1.4) / (holes - 1), side * 1.12, 0, 0.09, 0.15, 1);
          }
          for (let i = 0; i < 4; i++) put(x - 0.45 + i * 0.3, -0.5 + ((i * 3 + f) % 4) * 0.13, 0, 0.2, 0.05, 0.6);
        }
      } else if (g === 7) {
        // An open book.
        const rows = some(13);
        for (const side of [1, -1]) {
          put(side * 2.1, 0, 0.5, 0.05, 2.9, 0.7);
          for (let r = 0; r < rows; r++) {
            for (let i = 0; i < 3; i++) put(side * (0.42 + i * 0.58), 1.3 - (r * 2.6) / (rows - 1), 0.15 * i, r ? 0.36 + ((r + i) % 3) * 0.08 : 0.5, 0.055, r ? 0.65 : 1);
          }
        }
        put(0, 0, -0.1, 0.05, 2.9, 1);
      } else if (g === 11) {
        // Sections of a page, stacked.
        for (let f = 0; f < 6; f++) {
          const [y, w] = [1.8 - f * 0.72, 3.4 - (f % 2) * 0.5];
          for (const z of [0.4, -0.4]) {
            put(0, y + 0.24, z, w, 0.05, 0.9);
            put(0, y - 0.24, z, w, 0.05, 0.5);
            put(w / 2, y, z, 0.05, 0.48, 0.6);
            put(-w / 2, y, z, 0.05, 0.48, 0.6);
          }
          const blocks = 2 + (f % 3);
          for (let i = 0; i < blocks; i++) put(-w / 2 + ((i + 0.5) * w) / blocks, y, 0.4, (w / blocks) * 0.6, 0.12, 0.75);
        }
      } else if (g === 8) {
        ring(some(48), 2.1, (x, y, angle, i) => put(x, y, 0, i % 4 ? 0.2 : 0.5, 0.05, i % 4 ? 0.5 : 1, angle));
        ring(some(34), 1.35, (x, y, angle) => put(x, y, 0.4, 0.07, 0.24, 0.9, angle));
        ring(some(16), 0.45, (x, y, angle) => put(x, y, 0.8, 0.07, 0.17, 1, angle));
      } else if (g === 9) {
        // A sweep, and what it finds.
        for (const r of [0.8, 1.5, 2.2]) {
          const n = some(r * 13);
          for (let i = 0; i < n; i++) {
            const angle = 0.3 + (i / n) * 2.5;
            put(Math.cos(angle) * r, Math.sin(angle) * r - 0.9, 0, 0.05, 0.19, 0.75, angle);
          }
        }
        for (let i = 0; i < 9; i++) put(Math.cos(0.6 + i * 0.23) * (0.9 + ((i * 5) % 4) * 0.35), Math.sin(0.6 + i * 0.23) * (0.9 + ((i * 5) % 4) * 0.35) - 0.9, 0.2, 0.19, 0.19, 1, 0.78);
        for (let i = 0; i < 9; i++) put(-0.1 - i * 0.12, -0.8 + i * 0.22, 0, 0.05, 0.22, 1, 0.5);
      } else {
        // A sheet, and the table it becomes.
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 4; c++) put(-1.75 + c * 1.12, 1.6 - r * 0.52, c * 0.1, 0.45 + ((r * 3 + c * 5) % 4) * 0.13, 0.12, r ? 0.45 + ((r + c) % 3) * 0.2 : 1);
          put(-0.05, 1.34 - r * 0.52, -0.1, 4.4, 0.025, 0.4);
        }
      }
      // What is left over thickens the light.
      while (b.left > end && b.left > 0) put(spread(0.5), spread(0.5), spread(0.5), 0.09, 0.09, 0.5);
    });
    return b.finish();
  },

  /** Visionary: Hamza's own face model, stroke by stroke. */
  face(count) {
    const b = new Builder(count, MOTION.face);
    const step = strokes.length / Math.min(strokes.length, count - 40);
    for (let i = 0; i < strokes.length; i += step) {
      const { x, y, z, angle, length, glow } = strokes[Math.floor(i)];
      if (length === 0) b.box(x * 11.5, y * 11.5, z * 11.5, 0.3, 0.3, 0.3, 1, 0, turnZ(Math.PI / 4));
      else b.box(x * 11.5, y * 11.5, z * 11.5, length * 11.5 * Math.min(step, 1.5), 0.085, 0.085, glow, 0, turnZ(angle));
    }
    return b.finish();
  },

  /** Insight: businesses as they are found, scattered and unconnected. */
  field(count) {
    const b = new Builder(count, MOTION.drift);
    const fronts = Math.floor((count - 150) / 9);
    for (let i = 0; i < fronts; i++) {
      const [x, y, z] = [spread(46), 4 + spread(19), 9 - random() * 46];
      const w = 1.1 + random() * 1.1;
      const h = w * (0.7 + random() * 0.3);
      const g = i % 60;
      const glow = 0.35 + random() ** 2 * 0.65;
      // A sign, an awning, a window and a door: 9 pieces.
      b.frame(x, y, z, w, h, 0.05, glow, g, 1);
      b.box(x, y + h * 0.3, z + 0.05, w * 0.92, h * 0.13, 0.05, glow * 1.15, g);
      b.frame(x - w * 0.18, y - h * 0.12, z, w * 0.38, h * 0.34, 0.04, glow * 0.7, g, 1);
    }
    return b.finish();
  },

  /** Insight: everything drawn into one current. */
  confluence(count) {
    const b = new Builder(count, MOTION.confluence);
    while (b.left > 40) {
      const angle = random() * Math.PI * 2;
      const r = 9 + random() * 15;
      b.box(Math.cos(angle) * r, spread(15) + 2, Math.sin(angle) * r, 0.5 + random() * 0.4, 0.08, 0.16 + random() * 0.2, 0.55 + random() * 0.45, -1, undefined, 1);
    }
    return b.finish();
  },

  /** Insight, in the overview: one email, rising out of its envelope. */
  letter(count) {
    const b = new Builder(count, MOTION.letter);
    const [w, h, base] = [21, 12.5, -3.6];
    const [left, right, top, bottom] = [-w / 2, w / 2, base + h / 2, base - h / 2];
    // Front and back of the envelope, and the folds that meet in the middle.
    b.frame(0, base, 1.1, w, h, 0.2, 1, 0, 16);
    b.frame(0, base, -1.1, w, h, 0.11, 0.4, 0, 12);
    for (const [x, y] of [[left, top], [right, top], [left, bottom], [right, bottom]]) b.line([x, y, 1.1], [x, y, -1.1], 0.12, 0.6, 0, 3);
    const fold = base - 0.9;
    b.line([left, top, 1.2], [0, fold - 0.6, 1.5], 0.2, 1, 0, 14);
    b.line([right, top, 1.2], [0, fold - 0.6, 1.5], 0.2, 1, 0, 14);
    b.line([left, bottom, 1.2], [-2.2, fold + 0.2, 1.4], 0.1, 0.5, 0, 12);
    b.line([right, bottom, 1.2], [2.2, fold + 0.2, 1.4], 0.1, 0.5, 0, 12);
    // The flap, open behind the letter.
    b.line([left, top, -1.1], [0, top + 5.5, -5], 0.1, 0.2, 0, 14);
    b.line([right, top, -1.1], [0, top + 5.5, -5], 0.1, 0.2, 0, 14);
    // The letter: a heading, who it is for, what it says, and one thing to press.
    const [paper, tall, middle] = [16.5, 15, 3.6];
    b.frame(0, middle, 0, paper, tall, 0.13, 0.9, 1, 14);
    b.frame(0, middle, -0.3, paper, tall, 0.07, 0.35, 1, 10);
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      b.box(-6 + Math.cos(angle) * 1.05, 9 + Math.sin(angle) * 1.05, 0.2, 0.1, 0.2, 0.1, 1, 1, turnZ(angle));
    }
    b.box(-0.6, 9.45, 0.2, 7.6, 0.5, 0.1, 1, 1);
    b.box(-1.8, 8.45, 0.2, 5.2, 0.2, 0.08, 0.55, 1);
    for (let r = 0; r < 7; r++) {
      let x = -7;
      const end = [7, 6.2, 7, 3.5, 6.8, 6.4, 1.5][r];
      for (let i = 0; x < end; i++) {
        const word = 0.55 + ((i * 7 + r * 3) % 5) * 0.32;
        b.box(x + word / 2, 6.7 - r * 0.95, 0.2, word, 0.2, 0.08, 0.5 + ((i + r) % 3) * 0.2, 2);
        x += word + 0.32;
      }
    }
    // What carries it: light streaming past on either side.
    for (let i = 0; i < 70; i++) b.box(-3 + spread(6), spread(19), -5 - random() * 7, 0.7 + random() * 1.6, 0.045, 0.045, 0.6, 0, undefined, 30);
    return b.finish();
  },

  /** Insight: approved emails, leaving one at a time. */
  queue(count) {
    const b = new Builder(count, MOTION.queue);
    const spacing = 5.2;
    const n = 10;
    const length = spacing * n;
    for (let i = 0; i < n; i++) {
      const x = -26 + (i + 0.5) * spacing;
      const [w, h] = [3.6, 2.4];
      const put = (dx: number, dy: number, z: number, bw: number, bh: number, glow: number, spin?: Quaternion) =>
        b.box(x + dx, dy, z, bw, bh, 0.06, glow, -1, spin, length);
      for (const [z, dim] of [[0, 1], [-0.5, 0.35]]) {
        for (let j = 0; j < 4; j++) {
          put(-w / 2 + ((j + 0.5) * w) / 4, h / 2, z, w / 4, 0.09, dim);
          put(-w / 2 + ((j + 0.5) * w) / 4, -h / 2, z, w / 4, 0.09, dim * 0.8);
        }
        put(-w / 2, 0, z, 0.09, h, dim * 0.9);
        put(w / 2, 0, z, 0.09, h, dim * 0.9);
      }
      const flap = Math.hypot(w / 2, h * 0.52);
      const tilt = Math.atan2(h * 0.52, w / 2);
      put(-w / 4, h * 0.24, 0.1, flap, 0.08, 0.95, turnZ(-tilt));
      put(w / 4, h * 0.24, 0.1, flap, 0.08, 0.95, turnZ(tilt));
      put(0, h * -0.04, 0.16, 0.34, 0.34, 1, turnZ(Math.PI / 4));
    }
    // The line they travel along.
    for (let i = 0; i < 90; i++) b.box(-26 + i * 0.45, -2.3, 0, 0.26, 0.04, 0.04, 0.3);
    return b.finish();
  },

  /** Momentum: a filled-in form. Group 0 is printed; the rest is handwriting. */
  sheet(count) {
    const b = new Builder(count, MOTION.lift);
    const [w, h] = [15, 20];
    for (const z of [0, -0.35]) b.frame(0, 0, z, w, h, 0.1, z ? 0.3 : 0.8, 0, 12);
    b.box(-3.6, 8.3, 0, 6, 0.55, 0.08, 0.9, 0);
    let answer = 1;
    for (let r = 0; r < 8; r++) {
      const y = 6.4 - r * 2.05;
      const columns = [2, 2, 1, 3, 3, 2, 1, 1][r];
      const cell = (w - 1.6) / columns;
      for (let c = 0; c < columns; c++) {
        const left = -w / 2 + 0.8 + c * cell;
        b.box(left + cell * 0.18, y + 1, 0, cell * 0.36, 0.13, 0.05, 0.5, 0);
        for (let j = 0; j < 5; j++) b.box(left + (j + 0.5) * cell * 0.18, y, 0, cell * 0.18, 0.05, 0.05, 0.55, 0);
        // Handwriting: short strokes that never quite line up.
        const strokesHere = Math.round((count > 900 ? 26 : 12) * (0.6 + random() * 0.5));
        let x = left + 0.2;
        for (let j = 0; j < strokesHere && x < left + cell * 0.78; j++) {
          const lean = 0.9 + spread(1.5);
          b.box(x, y + 0.42 + spread(0.2), 0.12, 0.42 + random() * 0.32, 0.085, 0.06, 1, answer, turnZ(lean));
          x += 0.17 + random() * 0.13;
        }
        answer++;
      }
    }
    return b.finish();
  },

  /** Netflix: a strip of film, frame after frame. */
  reel(count) {
    const b = new Builder(count, MOTION.reel);
    const frames = 18;
    const step = 5.2;
    const length = frames * step;
    // Two strips where there are shards enough.
    const strips = count > 900 ? [0, -8.4] : [0];
    for (const drop of strips) {
      for (let f = 0; f < frames; f++) {
        const x = f * step + (drop ? step / 2 : 0);
        const dim = drop ? 0.4 : 1;
        const put = (dx: number, dy: number, w: number, h: number, glow: number, z = 0) =>
          b.box(x + dx, drop + dy, z, w, h, 0.06, glow * dim, -1, undefined, length);
        for (const side of [1, -1]) {
          for (let i = 0; i < 3; i++) put(-1.6 + i * 1.6, side * 1.55, 1.5, 0.08, 0.95);
          for (let i = 0; i < 6; i++) put(-2.15 + i * 0.86, side * 2.05, 0.34, 0.3, 0.75);
          put(side * 2.38, 0, 0.08, 3.1, 0.7);
        }
        // What is in the picture: a horizon, and someone in front of it.
        const high = ((f * 5) % 7) * 0.14 - 0.5;
        for (let i = 0; i < 4; i++) put(-1.7 + i * 1.12, high + Math.sin(f + i) * 0.12, 0.85, 0.05, 0.42);
        put(-0.9 + ((f * 3) % 5) * 0.42, -0.72, 0.3, 1.35, 1, 0.12);
      }
    }
    return b.finish();
  },

  /** Blogs: a book standing open, its pages fanned and full of lines. */
  leaves(count) {
    const b = new Builder(count, MOTION.still);
    const pages = 9;
    const share = Math.floor((count - 60) / pages);
    const [w, h] = [9.5, 13.5];
    for (let p = 0; p < pages; p++) {
      const angle = Math.PI * (0.04 + (0.92 * p) / (pages - 1));
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      const spin = turnY(angle);
      const face = 0.45 + 0.55 * Math.abs(c);
      const end = b.left - share;
      const put = (u: number, v: number, bw: number, bh: number, glow: number) =>
        b.box(u * c, v, -u * s + 2, bw, bh, 0.05, glow * face, -1, spin);
      for (let i = 0; i < 4; i++) {
        put(0.5 + ((i + 0.5) * w) / 4, h / 2, w / 4, 0.07, 0.9);
        put(0.5 + ((i + 0.5) * w) / 4, -h / 2, w / 4, 0.07, 0.7);
      }
      put(0.5 + w, 0, 0.07, h, 1);
      // A headline, a picture on some pages, then columns of text.
      put(3.6, h / 2 - 1.3, 5, 0.42, 1);
      put(2.6, h / 2 - 2.1, 3, 0.42, 1);
      let v = h / 2 - 3.3;
      const leading = count > 900 ? 0.52 : 0.95;
      for (let r = 0; v > -h / 2 + 0.7 && b.left > end; r++, v -= leading) {
        for (let column = 0; column < 2; column++) {
          let u = 1.3 + column * 4.5;
          const edge = u + (r % 6 === 5 ? 2 : 3.8);
          for (let i = 0; u < edge && b.left > end; i++) {
            const word = Math.min(0.5 + ((i * 5 + r * 3 + p) % 5) * 0.24, edge - u);
            put(u + word / 2, v, word, 0.1, 0.45 + ((i + r) % 3) * 0.16);
            u += word + 0.24;
          }
        }
      }
    }
    return b.finish();
  },

  /** Maple 54: the sections of a front page, as the floors of a building. */
  floors(count) {
    const b = new Builder(count, MOTION.still);
    const heights = [3.6, 1.5, 3, 2.4, 3.4, 2, 2.6, 1.6, 2.8];
    const share = Math.floor((count - 60) / heights.length);
    let top = 12.6;
    heights.forEach((h, f) => {
      const end = b.left - share;
      const y = top - h / 2;
      const w = 15 - (f % 3) * 0.9;
      for (const z of [2.6, -2.6]) b.frame(0, y, z, w, h, 0.08, z > 0 ? 0.95 : 0.4, f, 3);
      for (const x of [w / 2, -w / 2]) {
        b.line([x, y + h / 2, 2.6], [x, y + h / 2, -2.6], 0.06, 0.5, f, 2);
        b.line([x, y - h / 2, 2.6], [x, y - h / 2, -2.6], 0.06, 0.35, f, 2);
      }
      // Each floor is laid out its own way, as the page's sections are.
      const columns = [2, 8, 3, 1, 4, 3, 5, 4, 2][f];
      const cell = (w - 1) / columns;
      for (let c = 0; c < columns; c++) {
        const x = -w / 2 + 0.5 + (c + 0.5) * cell;
        b.box(x, y + h * 0.26, 2.65, cell * 0.62, 0.16, 0.06, 1, f);
        for (let r = 0; r < 12 && b.left > end; r++) {
          const v = y + h * 0.26 - 0.42 - r * 0.32;
          if (v < y - h / 2 + 0.25) break;
          for (let i = 0; i < 2; i++) b.box(x - cell * 0.18 + i * cell * 0.34, v, 2.65, cell * (0.18 + ((r + i + c) % 3) * 0.05), 0.07, 0.05, 0.5, f);
        }
      }
      top -= h + 0.45;
    });
    return b.finish();
  },

  /** Contact: everything comes to rest on the horizon. */
  horizon(count) {
    const b = new Builder(count, MOTION.still);
    while (b.left > 0) {
      const t = spread(2);
      const x = Math.sign(t) * Math.pow(Math.abs(t), 1.6) * 60;
      const near = Math.exp(-Math.abs(x) / 24);
      b.box(x, -11.1 + random() * 0.25, -40, 0.5 + random() * 1.8, 0.07, 0.1, near * (0.25 + random() * 0.6));
    }
    return b.finish();
  },
};

const cache = new Map<string, Layout>();

/** Layouts are built the first time they are needed, then kept. */
export function getLayout(id: FormationId, count: number): Layout {
  const key = `${id}:${count}`;
  let layout = cache.get(key);
  if (!layout) {
    // Seeded, so each formation is identical on every visit.
    MathUtils.seededRandom(11 + id.length * 7);
    layout = builders[id](count);
    cache.set(key, layout);
  }
  return layout;
}
