"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { journey, type TrackId } from "@/lib/journey";

/** How freely each kind of element moves: sway (px), tilt (deg), drag (px). */
const KINDS = {
  title: { sway: 1.6, tilt: 0, drag: 12 },
  panel: { sway: 4.5, tilt: 0.22, drag: 22 },
  paper: { sway: 6, tilt: 0.45, drag: 30 },
};

type Floater = {
  element: HTMLElement;
  kind: (typeof KINDS)[keyof typeof KINDS];
  /** Its own clock, which stops while someone is using it. */
  time: number;
  pace: number;
  freedom: number;
  light: number;
  visible: boolean;
};

const { exp, sin } = Math;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/**
 * Suspends elements marked data-float in the water: they sway on their own,
 * trail behind the scroll and lean with the camera. Body text never moves, and
 * whatever is hovered or focused holds still. Uses the CSS translate and rotate
 * properties, which add to the reveal animations' transform.
 */
export function Buoyancy({ track }: { track: TrackId }) {
  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const scale = window.matchMedia("(pointer: coarse)").matches ? 0.6 : 1;
      const floaters = new Map<Element, Floater>();
      document.querySelectorAll<HTMLElement>(`[data-track="${track}"] [data-float]`).forEach((element, i) => {
        // From the start, so the browser can paint it before it scrolls in.
        element.style.willChange = "translate, rotate";
        floaters.set(element, {
          element,
          kind: KINDS[element.dataset.float as keyof typeof KINDS],
          // Steps of the golden ratio: no two ever move together.
          time: ((i * 0.618) % 1) * 200,
          pace: 0.8 + ((i * 0.381) % 1) * 0.5,
          freedom: 0,
          light: -1,
          visible: false,
        });
      });

      const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          floaters.get(target)!.visible = isIntersecting;
        }
      }, { rootMargin: "10%" });
      floaters.forEach(({ element }) => observer.observe(element));

      let scroll = window.scrollY;
      let drag = 0;
      let frame = 0;
      let previous = performance.now();
      const update = () => {
        // In step with the scene: neither redraws the screen without the other.
        if (journey.frame === frame) return;
        frame = journey.frame;
        const now = performance.now();
        const delta = Math.min((now - previous) / 1000, 0.05);
        previous = now;
        if (delta === 0) return;
        const speed = (window.scrollY - scroll) / window.innerHeight / delta;
        scroll = window.scrollY;
        // Water resists: things follow late and settle slowly.
        drag += (clamp(speed * 0.55, 1) - drag) * (1 - exp(-delta * 3.2));

        const submerged = Math.min(1, Math.max(0, journey.depth / 4));
        const light = submerged * (0.3 + 0.7 * exp(-Math.max(journey.depth, 0) / 32));
        for (const floater of floaters.values()) {
          if (!floater.visible) continue;
          const { element, kind } = floater;
          const inUse = element.matches(":hover, :focus-within");
          floater.freedom += ((inUse ? 0 : 1) - floater.freedom) * (1 - exp(-delta * 5));
          floater.time += delta * floater.pace * floater.freedom;
          const t = floater.time;
          const amount = kind.sway * submerged * scale;
          const x = amount * 0.7 * (sin(t * 0.31) + 0.5 * sin(t * 0.73 + 1.3)) - journey.bank * 160 * submerged * floater.freedom;
          const y = amount * (sin(t * 0.43 + 2.1) + 0.4 * sin(t * 0.97)) + drag * kind.drag * submerged * scale;
          element.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
          if (kind.tilt) {
            const tilt = kind.tilt * submerged * scale * (sin(t * 0.37 + 0.8) + 0.4 * sin(t * 0.83));
            element.style.rotate = `${tilt.toFixed(3)}deg`;
            // Repaints the whole panel, so only when it would show.
            if (Math.abs(light - floater.light) > 0.025) {
              floater.light = light;
              element.style.setProperty("--light", light.toFixed(2));
            }
          }
        }
      };
      gsap.ticker.add(update);

      return () => {
        gsap.ticker.remove(update);
        observer.disconnect();
        for (const { element } of floaters.values()) {
          element.style.translate = element.style.rotate = element.style.willChange = "";
        }
      };
    });
    return () => motion.revert();
  }, [track]);

  return null;
}
