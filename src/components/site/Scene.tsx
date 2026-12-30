import type { ReactNode } from "react";
import type { SceneId } from "@/lib/journey";

type SceneProps = {
  scene: SceneId;
  id?: string;
  /** Which half the text takes on wide screens. The 3D takes the other. */
  side?: "left" | "right" | "full";
  /** id of the heading that names this section. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/** One stop on the journey: HTML that also tells the 3D world what to become. */
export function Scene({ scene, id, side = "left", labelledBy, className = "", children }: SceneProps) {
  return (
    <section id={id} data-scene={scene} aria-labelledby={labelledBy} className={`scene scene-${side} ${className}`}>
      <div data-pass="scene" className="scene-body">{children}</div>
    </section>
  );
}
