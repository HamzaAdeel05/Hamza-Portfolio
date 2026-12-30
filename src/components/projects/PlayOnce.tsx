"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

/** A recording of the real application. Plays once when reached. */
export function PlayOnce({ src, poster, width, height, label, caption, className = "" }: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  caption: string;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"ready" | "playing" | "done">("ready");

  useEffect(() => {
    const element = video.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let played = false;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) element.pause();
      else if (!played && !calm) {
        played = true;
        // Browsers may refuse; the button is still there.
        element.play().catch(() => {});
      } else if (!element.ended && element.currentTime > 0) element.play().catch(() => {});
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.pause();
    };
  }, []);

  return (
    <figure className={`mt-10 ${className}`} data-reveal>
      <video
        ref={video}
        muted
        playsInline
        preload="none"
        poster={asset(poster)}
        width={width}
        height={height}
        className="recording"
        aria-label={label}
        onPlay={() => setState("playing")}
        onEnded={() => setState("done")}
      >
        <source src={asset(src)} type="video/mp4" />
      </video>
      <figcaption className="mt-3 flex items-start justify-between gap-6 text-sm text-mist">
        {caption}
        <button type="button" disabled={state === "playing"} onClick={() => void video.current?.play()} className="tab shrink-0 disabled:opacity-40">
          {state === "done" ? "Play again" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
