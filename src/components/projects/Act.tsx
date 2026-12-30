"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SceneId } from "@/lib/journey";

// Its effects run before the page's ScrollDirector does this.
gsap.registerPlugin(ScrollTrigger);

type ActProps = {
  scene: SceneId;
  /** How many windows of scrolling it lasts. */
  screens: number;
  labelledBy?: string;
  className?: string;
  /** Called with 0 to 1 while the act is on stage. */
  onProgress?: (progress: number) => void;
  children: ReactNode;
};

/** A stage that stays in view while the visitor scrolls through what happens on it. */
export function Act({ scene, screens, labelledBy, className = "", onProgress, children }: ActProps) {
  const root = useRef<HTMLElement>(null);
  const report = useRef(onProgress);
  useEffect(() => {
    report.current = onProgress;
  });

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: ({ progress }) => report.current?.(progress),
      onRefresh: ({ progress }) => report.current?.(progress),
    });
    return () => trigger.kill();
  }, []);

  return (
    <section ref={root} data-scene={scene} aria-labelledby={labelledBy} className="act" style={{ height: `${screens * 100}svh` }}>
      <div className={`act-view ${className}`}>{children}</div>
    </section>
  );
}

/** Scrolls to the middle of one of an act's equal steps. */
export const goToStep = (inside: Element, step: number, steps: number) => goToProgress(inside, (step + 0.5) / steps);

/** Scrolls to a point between an act's beginning (0) and end (1). */
export function goToProgress(inside: Element, progress: number) {
  const act = inside.closest<HTMLElement>(".act")!;
  const top = act.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top + (act.offsetHeight - window.innerHeight) * progress });
}

export const stepAt = (progress: number, steps: number) => Math.min(steps - 1, Math.floor(progress * steps));
