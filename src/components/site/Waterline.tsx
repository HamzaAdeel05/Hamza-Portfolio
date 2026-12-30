"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { journey } from "@/lib/journey";
import { JOURNEY_LENGTH, PROJECTS_POSITION, RISE, arrival, lightAt, type Span } from "./chapters";

/**
 * Metres of water above the camera while the 3D waterline passes the top of
 * the window, where the navigation is. See lensDepth() in medium.glsl.
 */
const REACHES = 0.28;
const COVERS = 0.5;

const { abs, exp, max, min } = Math;

const where = () => (journey.track === "home" ? journey.position : PROJECTS_POSITION);

/** How far the header is under water, 0 to 1. */
function submersion() {
  // Without the 3D scene nobody reports a depth: go by the section instead.
  if (journey.frame === 0) return where() > 1.6 && where() < RISE + 0.7 ? 1 : 0;
  return min(1, max(0, (journey.depth - REACHES) / (COVERS - REACHES)));
}

/**
 * The surface of the water, drawn through the navigation. In air it lies under
 * the words; as the camera dives it climbs past them, and what is below it is
 * water. The light on it marks the place in the journey.
 */
export function Waterline() {
  const light = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mark = light.current!;
    const header = mark.closest<HTMLElement>("header")!;
    const list = header.querySelector<HTMLElement>("[data-chapters]")!;
    let words: Span[] = [];
    let width = 0;
    const measure = () => {
      const origin = mark.parentElement!.getBoundingClientRect();
      width = origin.width;
      words = Array.from(list.querySelectorAll("a"), (word) => {
        const { left, right } = word.getBoundingClientRect();
        return { left: left - origin.left, right: right - origin.left };
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(header);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shown = { level: -1, sun: -1, x: -1, on: -1 };
    let position = where();
    const update = (_: number, milliseconds: number) => {
      const away = where() - position;
      position = calm || abs(away) < 0.0005 ? where() : position + away * (1 - exp(-milliseconds / 160));

      let level = submersion();
      if (calm) level = Math.round(level);
      if (abs(level - shown.level) > 0.004 || (level !== shown.level && (level === 0 || level === 1))) {
        shown.level = level;
        header.style.setProperty("--level", level.toFixed(3));
        header.dataset.water = level === 0 ? "above" : level === 1 ? "below" : "crossing";
      }
      // Daylight on the surface, as seen from this deep. In coarse steps:
      // it repaints the glass.
      const sun = Math.round(exp(-max(journey.depth, 0) / 34) * 12) / 12;
      if (sun !== shown.sun) {
        shown.sun = sun;
        header.style.setProperty("--sun", sun.toFixed(2));
      }
      // On a phone there are no words: the light runs along the whole line.
      const x = words[0]?.right > words[0]?.left
        ? lightAt(position, words)
        : width * (0.06 + (0.88 * position) / JOURNEY_LENGTH);
      if (abs(x - shown.x) > 0.2) {
        shown.x = x;
        mark.style.translate = `${x.toFixed(1)}px 0`;
      }
      const on = arrival(position);
      if (abs(on - shown.on) > 0.01 || (on !== shown.on && (on === 0 || on === 1))) {
        shown.on = on;
        mark.style.opacity = on.toFixed(2);
      }
    };
    gsap.ticker.add(update);
    return () => {
      gsap.ticker.remove(update);
      observer.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className="waterline">
      <span className="waterline-glass" />
      <span className="waterline-surface" />
      <span ref={light} className="waterline-light" />
    </div>
  );
}
