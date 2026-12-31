"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { SCENE_ORDER, choose, getChoice, journey, subscribeToChoice } from "@/lib/journey";
import { indexOfProject, isStory, showcase } from "@/lib/showcase";
import { useWebGL } from "@/lib/webgl";
import { DiveLink } from "./DiveLink";

const KINDS = ["Example Project", "Client Project"] as const;
const WORK = SCENE_ORDER.indexOf("work");
const WIDE = "(min-aspect-ratio: 11/10)";

/**
 * Every project at once. On wide screens each name is moored to its light in
 * the 3D scene; on tall ones the names are passed on the way down. The chosen
 * one stands in the water as an object (Exhibit.tsx), in the room left for it
 * here. Without 3D, its screen takes that place.
 */
export function Overview() {
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const chosen = useSyncExternalStore(subscribeToChoice, getChoice, () => 0);
  const current = showcase[chosen];
  const solid = useWebGL(true);
  const screen = useRef<HTMLDivElement>(null);

  // Tells the 3D scene where there is room, once the page has come to rest.
  useEffect(() => {
    const measure = () => {
      const view = root.current!.getBoundingClientRect();
      const { left, top, width, height } = screen.current!.getBoundingClientRect();
      if (width === 0) return;
      const wide = window.matchMedia(WIDE).matches;
      const above = wide ? top - view.top : parseFloat(getComputedStyle(screen.current!.parentElement!).top);
      journey.room = {
        x: (left + width / 2) / window.innerWidth,
        y: (above + height / 2) / window.innerHeight,
        width: width / window.innerWidth,
        height: height / window.innerHeight,
      };
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root.current!);
    observer.observe(screen.current!);
    return () => observer.disconnect();
  }, []);

  // Wide: keeps the names on their lights.
  useEffect(() => {
    const element = root.current!;
    const moored = Array.from(element.querySelectorAll<HTMLElement>("[data-light]"));
    const wide = window.matchMedia(WIDE);
    let frame = 0;
    let shown = "";
    const placed = new Map<HTMLElement, [number, number]>();
    const update = () => {
      const live = wide.matches && journey.frame > 0;
      if (element.dataset.moored !== String(live)) {
        element.dataset.moored = String(live);
        if (!live) {
          names.current!.style.opacity = shown = "";
          for (const item of moored) item.style.translate = "";
          placed.clear();
        }
      }
      if (!live || journey.frame === frame || journey.track !== "home" || (journey.scene !== "work" && journey.scene !== "brink")) return;
      frame = journey.frame;
      const { lights } = journey;
      // The lights come on first; their names surface once the camera is still.
      const settled = gsap.utils.clamp(0, 1, (journey.position - WORK - 0.02) / 0.2);
      const opacity = settled.toFixed(3);
      if (opacity !== shown) names.current!.style.opacity = shown = opacity;
      const row = (lights[3] - lights[1]) * window.innerHeight;
      const top = element.getBoundingClientRect().top;
      for (const item of moored) {
        const i = Number(item.dataset.light);
        const above = item.dataset.above ? row * 0.92 : 0;
        const x = lights[i * 2] * window.innerWidth;
        const y = lights[i * 2 + 1] * window.innerHeight - above - top;
        // At rest the camera only sways: write when there is something to see.
        const last = placed.get(item);
        if (last && Math.abs(last[0] - x) + Math.abs(last[1] - y) < 0.35) continue;
        placed.set(item, [x, y]);
        item.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }
    };
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);

  // Tall: whichever name is at the reading line is the one shown.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (window.matchMedia(WIDE).matches) return;
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) choose(Number((target as HTMLElement).dataset.light));
      }
    }, { rootMargin: "-62% 0px -37% 0px" });
    root.current!.querySelectorAll("li[data-light]").forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="overview-view" data-solid={solid}>
      <div ref={names} className="overview-names">
        {KINDS.map((kind) => {
          const entries = showcase.filter((entry) => entry.kind === kind);
          const first = indexOfProject(entries[0].id);
          return (
            <section key={kind} aria-labelledby={`kind-${first}`}>
              <h3 id={`kind-${first}`} data-light={first} data-above data-past={chosen > first} className="overview-kind">
                {kind}s
              </h3>
              <ul>
                {entries.map(({ id, name, summary }) => {
                  const index = indexOfProject(id);
                  const shared = {
                    className: "overview-name",
                    "data-chosen": index === chosen,
                    onPointerEnter: () => choose(index),
                    onFocus: () => choose(index),
                  };
                  const text = (
                    <>
                      <span className="overview-title">{name}</span>
                      <span className="overview-summary">{summary}</span>
                    </>
                  );
                  return (
                    <li key={id} data-light={index} data-chosen={index === chosen} data-past={index < chosen} className="overview-row">
                      {isStory(id)
                        ? <DiveLink project={id} {...shared}>{text}</DiveLink>
                        : <button type="button" onClick={() => choose(index)} {...shared}>{text}<span className="sr-only">Case study in progress</span></button>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="overview-preview">
        <div ref={screen} className="overview-screen" data-empty={!current.preview}>
          {!solid && showcase.map(({ id, preview }, i) => preview && (
            <Image key={id} src={preview.src} alt={i === chosen ? preview.alt : ""} fill sizes="(min-aspect-ratio: 11/10) 38vw, 100vw" data-shown={i === chosen} />
          ))}
          {!current.preview && <p className="overview-empty">Case study in progress</p>}
        </div>
        <div className="overview-about" aria-live="polite">
          <p className="text-sm text-ice">{current.kind}</p>
          <p className="lead mt-2">{current.summary}</p>
          {isStory(current.id)
            ? <DiveLink project={current.id} tabIndex={-1} className="overview-enter">Dive into {current.name}</DiveLink>
            : <p className="mt-5 text-sm text-mist">Case study in progress</p>}
        </div>
      </div>
    </div>
  );
}
