"use client";

import { useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { journey, subscribeToScene } from "@/lib/journey";

const MAX_DPR = 1.5;
/** Shading cost follows pixel count, so large windows get a lower density. */
const PIXEL_BUDGET = 2_300_000;
/** Full quality, then what a device that can't keep up falls back to. */
const QUALITY = [1, 0.85, 0.72, 0.6, 0.5];

const ACTIVE_FRAME = 1000 / 60;
/** The sea alone moves slowly enough to look the same at half the rate. */
const IDLE_FRAME = 1000 / 30;
const IDLE_AFTER = 1200;
/** Allows for displays whose refresh doesn't divide evenly. */
const SLACK = 4;
const OPENING = 6000;

const SAMPLE_FRAMES = 90;
const TOO_SLOW = 20.5;
const RETRY_AFTER = 60_000;
const INPUT = ["scroll", "wheel", "pointermove", "pointerdown", "touchmove", "keydown", "input", "resize"];

/**
 * Takes over the page's endless CSS animations. Left to run, even a one-pixel
 * line makes the browser redraw the whole window at full speed, for ever.
 */
class EndlessAnimations {
  private readonly visible = new Map<Element, boolean>();
  private readonly animations: { animation: Animation; target: Element }[] = [];
  private readonly observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) this.visible.set(target, isIntersecting);
  });

  constructor() {
    for (const animation of document.getAnimations()) {
      const { effect } = animation;
      if (!(effect instanceof KeyframeEffect) || !effect.target) continue;
      if (effect.getTiming().iterations !== Infinity) continue;
      animation.pause();
      this.animations.push({ animation, target: effect.target });
      this.observer.observe(effect.target);
    }
  }

  advance(milliseconds: number) {
    for (const { animation, target } of this.animations) {
      if (!this.visible.get(target)) continue;
      animation.currentTime = Number(animation.currentTime ?? 0) + milliseconds;
    }
  }

  release() {
    this.observer.disconnect();
    for (const { animation } of this.animations) animation.play();
  }
}

/**
 * Decides when the scene is drawn, and how finely. It shares the page's one
 * animation loop: 60 frames a second while anything is happening, 30 while
 * only the sea is moving, none in a hidden tab.
 */
export function FrameDriver({ onDensity }: { onDensity: (dpr: number) => void }) {
  const advance = useThree((state) => state.advance);
  const { width, height } = useThree((state) => state.size);
  const [level, setLevel] = useState(0);
  const lastInput = useRef(0);

  useEffect(() => {
    const density = Math.min(
      window.devicePixelRatio,
      MAX_DPR,
      Math.sqrt(PIXEL_BUDGET / Math.max(width * height, 1)),
    );
    onDensity(density * QUALITY[level]);
  }, [width, height, level, onDensity]);

  useEffect(() => {
    const onInput = () => {
      lastInput.current = performance.now();
    };
    for (const type of INPUT) window.addEventListener(type, onInput, { passive: true });

    const opened = performance.now();
    let endless = new EndlessAnimations();
    // Each page has its own; they exist once it has been laid out.
    let { track } = journey;
    let recapture = 0;
    const unsubscribe = subscribeToScene(() => {
      if (journey.track === track) return;
      track = journey.track;
      window.clearTimeout(recapture);
      recapture = window.setTimeout(() => {
        endless.release();
        endless = new EndlessAnimations();
      }, 120);
    });
    let drawn = opened;
    const draw = () => {
      const now = performance.now();
      const active = journey.moving || now - lastInput.current < IDLE_AFTER || now - opened < OPENING;
      if (now - drawn < (active ? ACTIVE_FRAME : IDLE_FRAME) - SLACK) return;
      endless.advance(Math.min(now - drawn, 100));
      drawn = now;
      journey.frame++;
      advance(now / 1000);
    };
    gsap.ticker.add(draw);
    return () => {
      gsap.ticker.remove(draw);
      unsubscribe();
      window.clearTimeout(recapture);
      endless.release();
      for (const type of INPUT) window.removeEventListener(type, onInput);
    };
  }, [advance]);

  // Lowers the resolution one step at a time on a device that can't keep up.
  // If that doesn't help, pixels aren't the limit (battery savers cap browsers
  // at 30 fps), so full quality returns.
  const before = useRef(0);
  const resting = useRef(0);
  useEffect(() => {
    let previous = 0;
    let total = 0;
    let count = -SAMPLE_FRAMES; // skips the opening, and the change itself
    const watch = () => {
      const now = performance.now();
      const interval = now - previous;
      previous = now;
      // Loading, or coming back to the tab, says nothing about speed.
      if (now < resting.current || interval > 250) return;
      if (++count <= 0) return;
      total += interval;
      if (count < SAMPLE_FRAMES) return;
      const mean = total / count;
      total = count = 0;

      if (before.current > 0 && mean > before.current * 0.93) {
        before.current = 0;
        resting.current = now + RETRY_AFTER;
        setLevel(0);
      } else if (mean > TOO_SLOW && level < QUALITY.length - 1) {
        before.current = mean;
        setLevel(level + 1);
      } else {
        before.current = 0;
      }
    };
    resting.current = Math.max(resting.current, performance.now() + (level === 0 ? OPENING : 0));
    gsap.ticker.add(watch);
    return () => gsap.ticker.remove(watch);
  }, [level]);

  return null;
}
