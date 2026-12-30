import type { SceneId } from "@/lib/journey";

/** Open water: scroll with nothing to read, so the camera has the stage. */
export function Passage({ scene }: { scene: SceneId }) {
  return <div aria-hidden data-scene={scene} className="passage" />;
}
