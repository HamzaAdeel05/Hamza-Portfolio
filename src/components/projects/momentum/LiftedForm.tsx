"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { setParam } from "@/lib/journey";
import { Act } from "../Act";

/** The illustrated form, in its own units, and where each answer is written. */
const FORM = { width: 1240, height: 1754 };
const LINE = 92;
const fields: { label: string; value: string; on: [left: number, top: number, width: number] }[] = [
  { label: "Shop name", value: "Sample Shop", on: [90, 322, 420] },
  { label: "Unit number", value: "000-A", on: [810, 322, 260] },
  { label: "Nature of business", value: "Sample trade", on: [90, 462, 420] },
  { label: "Ownership status", value: "Tenant", on: [810, 462, 260] },
  { label: "Occupant name", value: "Sample Occupant", on: [90, 602, 520] },
  { label: "Area", value: "100 sq ft", on: [90, 792, 310] },
  { label: "Water connection", value: "Yes", on: [90, 982, 200] },
  { label: "Sewerage connection", value: "", on: [820, 982, 310] },
  { label: "Customers daily", value: "10", on: [90, 1172, 160] },
];

/** Offset within the act, unaffected by transforms already applied. */
function offsetIn(root: HTMLElement, element: HTMLElement) {
  let [x, y] = [0, 0];
  for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

/** Scrolling lifts the handwriting off the page and lays it down as a record. */
export function LiftedForm() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setParam("momentum", 0);
    const view = root.current!;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const inks = gsap.utils.toArray<HTMLElement>("[data-ink]", view);
      const values = gsap.utils.toArray<HTMLElement>("[data-value]", view);
      const [paper] = gsap.utils.toArray<HTMLElement>("[data-paper]", view);
      const travel = (i: number) => {
        const [from, to] = [offsetIn(view, inks[i]), offsetIn(view, values[i])];
        const scale = (values[i].offsetHeight * 1.05) / inks[i].offsetHeight;
        return { x: to.x - from.x, y: to.y - from.y, scale };
      };
      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: view.closest(".act"), start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true },
      });
      timeline.fromTo(paper, { rotate: -3.5, y: "6svh" }, { rotate: 0, y: 0, duration: 1.4 }, 0);
      timeline.to("[data-print]", { opacity: 0.34, duration: 1.2 }, 1.7);
      inks.forEach((ink, i) => {
        const at = 1.8 + i * 0.3;
        timeline
          .to(ink, { x: () => travel(i).x, y: () => travel(i).y, scale: () => travel(i).scale, duration: 1.5 }, at)
          // Blue ink belongs on paper; over the water it has to give light.
          .fromTo(ink, { filter: "brightness(1)" }, { filter: "brightness(3.4)", duration: 0.7 }, at + 0.15)
          .to(ink, { opacity: 0, duration: 0.35, ease: "none" }, at + 1.35)
          .fromTo(values[i], { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "none" }, at + 1.35);
      });
      timeline.to({}, { duration: 1.1 });
    }, view);
    return () => motion.revert();
  }, []);

  return (
    <Act scene="momentum-reading" screens={4.2} labelledBy="momentum-reading-title" className="reading" onProgress={(p) => setParam("momentum-reading", Math.min(1, Math.max(0, (p - 0.2) / 0.5)))}>
      <div ref={root} className="reading-view">
        <div className="reading-paper">
          <div data-paper className="reading-sheet">
            <Image data-print src="/projects/momentum/form-print.webp" alt="A printed property survey form, marked as a sample" {...FORM} sizes="(min-aspect-ratio: 11/10) 34vw, 60vw" loading="eager" />
            {fields.map(({ label, on: [left, top, width] }) => (
              <span
                key={label}
                data-ink
                aria-hidden
                className="reading-ink"
                style={{
                  backgroundImage: `url("${asset("/projects/momentum/form-ink.webp")}")`,
                  left: `${(left / FORM.width) * 100}%`,
                  top: `${(top / FORM.height) * 100}%`,
                  width: `${(width / FORM.width) * 100}%`,
                  height: `${(LINE / FORM.height) * 100}%`,
                  backgroundSize: `${(FORM.width / width) * 100}% auto`,
                  backgroundPosition: `${(left / (FORM.width - width)) * 100}% ${(top / (FORM.height - LINE)) * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
        <div className="reading-record">
          <h2 id="momentum-reading-title" className="heading">The writing leaves the page.</h2>
          <p className="body mt-3 max-w-[28rem]">
            Staff photograph a completed form. Google Gemini looks for the answer to each heading.
          </p>
          <dl>
            {fields.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd data-value className={value ? undefined : "is-blank"}>{value || "Left blank to check"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 max-w-[28rem] text-sm text-mist">
            It&rsquo;s told not to guess. An answer it can&rsquo;t read clearly stays empty until a person fills it in.
            <span className="reading-note"> Illustrated form with sample answers.</span>
          </p>
        </div>
      </div>
    </Act>
  );
}
