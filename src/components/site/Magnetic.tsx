"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import gsap from "gsap";

/** Draws a primary action slightly towards the cursor, making it easier to hit. */
export function Magnetic({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLSpanElement>(null);

  const move = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    gsap.to(inner.current, {
      x: (event.clientX - box.left - box.width / 2) * 0.22,
      y: (event.clientY - box.top - box.height / 2) * 0.32,
      duration: 0.5,
      ease: "power3.out",
    });
  };
  const release = () => gsap.to(inner.current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" });

  return (
    <span className="-m-4 inline-block p-4" onPointerMove={move} onPointerLeave={release}>
      <span ref={inner} className="inline-block">
        {children}
      </span>
    </span>
  );
}
