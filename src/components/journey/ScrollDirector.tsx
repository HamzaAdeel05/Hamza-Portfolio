"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scenesOf, setFocus, travelTo, type TrackId } from "@/lib/journey";

/** Scroll given to the flight on each side of a scene boundary (viewports). */
const FLIGHT = 0.5;

/** Turns the page's scroll offset into a position on the journey. */
function createMap(page: HTMLElement, track: TrackId) {
  const sections = scenesOf(track).map((id) =>
    page.querySelector<HTMLElement>(`[data-scene="${id}"]`)!,
  );
  let edges: number[] = [];
  let view = 1;
  let max = 1;

  return {
    measure() {
      view = window.innerHeight;
      max = Math.max(1, document.documentElement.scrollHeight - view);
      edges = sections.map((section) => section.getBoundingClientRect().top + window.scrollY);
      edges.push(document.documentElement.scrollHeight);
    },
    locate(scroll: number) {
      // The reading line: just below the middle, but reaching both page ends.
      const line =
        scroll +
        0.55 * Math.min(scroll, view) +
        0.45 * Math.max(0, view - (max - scroll));
      let i = edges.findIndex((edge) => edge > line) - 1;
      if (i < 0) i = line <= 0 ? 0 : sections.length - 1;
      const [start, end] = [edges[i], edges[i + 1]];
      const flight = Math.min(view * FLIGHT, (end - start) * 0.35);
      const [first, last] = [i === 0, i === sections.length - 1];
      const settled = [start + (first ? 0 : flight), end - (last ? 0 : flight)];
      const marks = [first ? 0 : 0.25, last ? 1 : 0.75];
      if (line < settled[0]) return i + (0.25 * (line - start)) / flight;
      if (line > settled[1]) return i + 0.75 + (0.25 * (line - settled[1])) / flight;
      return i + marks[0] + ((marks[1] - marks[0]) * (line - settled[0])) / (settled[1] - settled[0]);
    },
  };
}

let watching = false;

/**
 * Going back, the browser returns to where the visitor was. Done smoothly, that
 * would be cut short by the page being measured; so do it at once. The event
 * comes after the old page has been taken down, so this outlives every page.
 */
function returnAtOnce() {
  if (watching) return;
  watching = true;
  const root = document.documentElement;
  let timer = 0;
  window.addEventListener("popstate", () => {
    root.dataset.returning = "";
    window.clearTimeout(timer);
    timer = window.setTimeout(() => delete root.dataset.returning, 900);
  });
}

/**
 * Reads the page and reports to the journey. Elements with data-scene are the
 * stops, data-reveal fades in once, data-focus lights part of a structure.
 */
export function ScrollDirector({ track }: { track: TrackId }) {
  useEffect(returnAtOnce, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Pages left behind stay in the document, hidden: look only at this one.
    const page = document.querySelector<HTMLElement>(`[data-track="${track}"]`)!;
    const all = (selector: string) => Array.from(page.querySelectorAll<HTMLElement>(selector));
    page.style.opacity = "";
    const map = createMap(page, track);
    const update = () => travelTo(track, map.locate(window.scrollY));
    map.measure();
    update();

    const context = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: update,
        onRefresh: () => {
          map.measure();
          update();
        },
      });

      for (const element of all("[data-focus]")) {
        ScrollTrigger.create({
          trigger: element,
          start: "top 55%",
          end: "bottom 55%",
          toggleClass: "is-current",
          onToggle: ({ isActive }) => setFocus(isActive ? Number(element.dataset.focus) : -1),
        });
      }
    });

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const reveals = all("[data-reveal]");
      gsap.set(reveals, { opacity: 0, y: 26 });
      ScrollTrigger.batch(reveals, {
        start: "top 90%",
        once: true,
        onEnter: (elements) => {
          // After a jump, whatever was skipped must not queue ahead of what is seen.
          const seen = elements.filter((element) => element.getBoundingClientRect().bottom > 0);
          const skipped = elements.filter((element) => !seen.includes(element));
          if (skipped.length > 0) gsap.set(skipped, { opacity: 1, clearProps: "transform" });
          if (seen.length === 0) return;
          gsap.to(seen, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "transform",
          });
        },
      });

      // The camera moves through the text: it swells slightly and is left behind.
      for (const element of all("[data-pass]")) {
        const hero = element.dataset.pass === "hero";
        gsap.fromTo(
          element,
          { opacity: 1, scale: 1 },
          {
            opacity: 0,
            scale: hero ? 1.16 : 1.05,
            transformOrigin: hero ? "20% 60%" : "50% 100%",
            ease: "power1.in",
            scrollTrigger: hero
              ? { start: 0, end: () => window.innerHeight * 0.42, scrub: 0.4 }
              : { trigger: element, start: "bottom 48%", end: "bottom 12%", scrub: 0.4 },
          },
        );
      }
    });

    // Exhibits can change height; keep the scene boundaries accurate.
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(document.body);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.revert();
      context.revert();
    };
  }, [track]);

  return null;
}
