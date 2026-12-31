/**
 * The one link between the page and the 3D world. HTML writes to it (scroll,
 * hover, exhibits); the render loop reads it every frame. It is deliberately
 * not React state, so scrolling never re-renders anything.
 *
 * Every page is a track: a list of scenes, in the order they are scrolled.
 */
export const TRACKS = {
  home: [
    "hero", "dive", "about",
    "web", "ai", "automation", "software",
    "brink", "work",
    "experience", "education", "rise", "contact",
  ],
  visionary: ["visionary", "visionary-voice", "visionary-panels", "visionary-built"],
  insight: ["insight", "insight-research", "insight-outreach", "insight-built"],
  momentum: ["momentum", "momentum-reading", "momentum-records", "momentum-built"],
  "face-recognition": ["face-recognition", "face-recognition-blink", "face-recognition-built"],
  onegpt: ["onegpt", "onegpt-asked", "onegpt-built"],
  netflix: ["netflix", "netflix-film", "netflix-built"],
  blogs: ["blogs", "blogs-magazine", "blogs-written"],
  maple54: ["maple54", "maple54-page", "maple54-built"],
  mediguide: ["mediguide", "mediguide-levels", "mediguide-built"],
  finwise: ["finwise", "finwise-sum", "finwise-built"],
  alaya: ["alaya", "alaya-lens", "alaya-built"],
  cuibex: ["cuibex", "cuibex-line", "cuibex-built"],
} as const;

export type TrackId = keyof typeof TRACKS;
export type SceneId = (typeof TRACKS)[TrackId][number];
export const scenesOf = (track: TrackId): readonly SceneId[] => TRACKS[track];

/** The home page's scenes. */
export const SCENE_ORDER = TRACKS.home;

export const journey = {
  track: "home" as TrackId,
  scene: "hero" as SceneId,
  /**
   * Where the visitor is, in scenes: 3.5 is halfway through the fourth. From
   * n.25 to n.75 the scene is settled; between n.75 and n+1.25 the camera
   * flies to the next one. Everything in the 3D world follows from this.
   */
  position: 0,
  /** Group of shards to single out, or -1 for none. */
  focus: -1,
  /** The light singled out in the overview: an index into the showcase. */
  chosen: 0,
  /** When the visitor chose to enter that light (ms), or 0. */
  plunge: 0,
  /** Where the overview's lights are in the window (0 to 1), as x, y pairs. */
  lights: new Float32Array(24),
  /** Where the page leaves room for the chosen project: centre and size (0 to 1). */
  room: { x: 0.76, y: 0.4, width: 0.38, height: 0.42 },
  /** One live value per scene, driven by its exhibit. Usually 0 to 1. */
  params: {} as Partial<Record<SceneId, number>>,
  /** Reported back by the camera: metres of water above it, and its lean. */
  depth: -1.5,
  bank: 0,
  /** Whether the camera or a structure is still on its way somewhere. */
  moving: false,
  /** Counts drawn frames, so the page can move in step with the scene. */
  frame: 0,
};

const listeners = new Set<() => void>();

export function travelTo(track: TrackId, position: number) {
  if (track !== journey.track) journey.plunge = 0;
  journey.track = track;
  journey.position = position;
  const scenes = scenesOf(track);
  const index = Math.min(scenes.length - 1, Math.max(0, Math.floor(position)));
  const scene = scenes[index];
  if (journey.scene === scene) return;
  journey.scene = scene;
  journey.focus = -1;
  listeners.forEach((listener) => listener());
}

export function subscribeToScene(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getScene = () => journey.scene;

/** Exhibits that run on a timer pass their scene, so they can't light another. */
export function setFocus(group: number, owner?: SceneId) {
  if (owner && owner !== journey.scene) return;
  journey.focus = group;
}

export function setParam(scene: SceneId, value: number) {
  journey.params[scene] = value;
}

const choosers = new Set<() => void>();

/** Singles out one of the overview's lights. */
export function choose(index: number) {
  if (journey.chosen === index) return;
  journey.chosen = index;
  choosers.forEach((listener) => listener());
}

export function subscribeToChoice(listener: () => void) {
  choosers.add(listener);
  return () => {
    choosers.delete(listener);
  };
}

export const getChoice = () => journey.chosen;
