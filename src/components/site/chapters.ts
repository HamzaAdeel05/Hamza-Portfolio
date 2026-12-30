import { SCENE_ORDER, type SceneId } from "@/lib/journey";
import { site } from "@/lib/site";

/** The first scene of each navigation item, in the order of site.navigation. */
const FIRST_SCENES = ["about", "web", "brink", "experience", "rise"] as const;
/** Where each item begins on the journey, and after the last, where it ends. */
const STARTS = [...FIRST_SCENES.map((scene) => SCENE_ORDER.indexOf(scene)), SCENE_ORDER.length];
/** The camera flies between scenes this far on each side of a boundary. */
const FLIGHT = 0.25;

/** The navigation item a scene belongs to, or undefined before the first. */
export function chapterOf(scene: SceneId) {
  const index = (SCENE_ORDER as readonly SceneId[]).indexOf(scene);
  if (index < 0) return "#work"; // a project's own page
  return site.navigation.findLast((_, i) => index >= STARTS[i])?.href;
}

export type Span = { left: number; right: number };

/**
 * Where the light stands for a journey position: it crosses each word while
 * its section is read, and moves on to the next as the camera does.
 */
export function lightAt(position: number, words: Span[]) {
  const inset = ({ left, right }: Span) => {
    const margin = (right - left) * 0.2;
    return [left + margin, right - margin];
  };
  for (let i = words.length - 1; i >= 0; i--) {
    const [enter, leave] = inset(words[i]);
    const begin = STARTS[i] + FLIGHT;
    const end = STARTS[i + 1] - (i === words.length - 1 ? 0 : FLIGHT);
    if (position >= begin) {
      const along = Math.min(1, (position - begin) / (end - begin));
      const next = words[i + 1];
      if (position <= end || !next) return enter + (leave - enter) * along;
      const t = Math.min(1, (position - end) / (FLIGHT * 2));
      return leave + (inset(next)[0] - leave) * t * t * (3 - 2 * t);
    }
  }
  return inset(words[0])[0];
}

/** 0 before the first section, 1 once it has arrived. */
export const arrival = (position: number) =>
  Math.min(1, Math.max(0, (position - STARTS[0] + 0.4) / 0.5));
/** Where a project's page counts as being on the home journey. */
export const PROJECTS_POSITION = SCENE_ORDER.indexOf("work") + 0.6;
export const RISE = SCENE_ORDER.indexOf("rise");
export const JOURNEY_LENGTH = SCENE_ORDER.length;
