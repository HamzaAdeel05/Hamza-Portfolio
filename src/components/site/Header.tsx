"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { HAMark } from "@/components/hero/HAMark";
import { ambience } from "@/lib/ambience";
import { getScene, subscribeToScene } from "@/lib/journey";
import { site } from "@/lib/site";
import { HomeLink } from "./HomeLink";
import { Waterline } from "./Waterline";
import { chapterOf } from "./chapters";

const getServerScene = () => "hero" as const;

function SoundToggle() {
  const [on, setOn] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // On by default, from the first moment the browser permits it: at once, or
  // when the visitor first clicks, taps or presses a key.
  useEffect(() => {
    if (!ambience.wanted) return;
    const gestures = ["pointerdown", "pointerup", "keydown"] as const;
    const wait = new AbortController();
    const begin = () => {
      if (wait.signal.aborted) return;
      wait.abort();
      setWaiting(false);
      void ambience.start();
      setOn(true);
    };
    const onGesture = (event: Event) => {
      // The switch itself decides for itself.
      if (button.current?.contains(event.target as Node)) {
        wait.abort();
        setWaiting(false);
      } else if (navigator.userActivation?.isActive !== false) begin();
    };
    for (const name of gestures) window.addEventListener(name, onGesture, { capture: true, passive: true, signal: wait.signal });
    void ambience.allowed().then((allowed) => {
      if (wait.signal.aborted) return;
      if (allowed && !document.hidden) begin();
      else setWaiting(true);
    });
    // Once the page itself has loaded.
    const early = window.setTimeout(() => ambience.prepare(), 2500);
    return () => {
      window.clearTimeout(early);
      wait.abort();
    };
  }, []);

  // Follows the journey with a faint tone, and rests in a hidden tab.
  useEffect(() => {
    if (!on) return;
    let step = 0;
    const unsubscribe = subscribeToScene(() => ambience.chime(step++));
    const onVisibility = () => {
      if (document.hidden) ambience.stop();
      else void ambience.start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisibility);
      ambience.stop();
    };
  }, [on]);

  useEffect(() => () => ambience.dispose(), []);

  return (
    <button
      ref={button}
      type="button"
      aria-pressed={on}
      data-waiting={waiting}
      onClick={() => {
        if (!on) void ambience.start();
        ambience.remember(!on);
        setOn(!on);
      }}
      className="sound"
    >
      {/* Still water while it is silent. */}
      <svg aria-hidden viewBox="0 0 36 14" className="sound-wave">
        <path d="M0 7c3 0 3-5 6-5s3 10 6 10 3-10 6-10 3 10 6 10 3-10 6-10 3 5 6 5" />
      </svg>
      Sound
      {/* Outside the header, whose shape would cut it off. */}
      {waiting && createPortal(
        <p className="sound-hint">
          <span className="pointer-coarse:hidden">Click</span>
          <span className="hidden pointer-coarse:inline">Tap</span> anywhere for sound
        </p>,
        document.body,
      )}
    </button>
  );
}

/** Goes to the contact section, ready to type where there is a keyboard. */
function TalkLink({ onClick }: { onClick?: () => void }) {
  return (
    <HomeLink
      hash="#contact"
      className="talk"
      onClick={() => {
        onClick?.();
        if (!window.matchMedia("(pointer: fine)").matches) return;
        // After the browser has handled the link, which moves the focus too.
        window.setTimeout(() => {
          document.querySelector<HTMLInputElement>("#contact input")?.focus({ preventScroll: true });
        }, 60);
      }}
    >
      Let&rsquo;s talk
    </HomeLink>
  );
}

/** How deep each section lies, drawn as the way the menu's words step in. */
const DEPTHS = [9, 15, 22, 27, 1];
const DIVE = `M0 0${DEPTHS.map((depth, i) => {
  const before = i === 0 ? 0 : DEPTHS[i - 1];
  const [from, to] = [i === 0 ? 0 : i * 100 - 50, i * 100 + 50];
  const bend = (to - from) / 2;
  return `C${before} ${from + bend} ${depth} ${to - bend} ${depth} ${to}`;
}).join("")}`;

function DiveMenu({ chapter }: { chapter?: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <>
      <button type="button" onClick={() => menu.current?.showModal()} className="menu-trigger min-[75rem]:hidden">
        Menu
      </button>
      <dialog ref={menu} aria-label="Menu" className="dive-menu">
        <div className="flex h-11 items-center justify-between">
          <HomeLink hash="#top" onClick={close} aria-label={`${site.name}, back to top`} className="-m-2 p-2">
            <HAMark className="h-7 w-auto" />
          </HomeLink>
          <button type="button" onClick={close} className="menu-trigger">
            Close
          </button>
        </div>
        <nav aria-label="Menu" className="relative my-6 flex min-h-0 flex-1">
          <svg aria-hidden viewBox="0 0 100 500" preserveAspectRatio="none" className="dive-path">
            <path d={DIVE} vectorEffect="non-scaling-stroke" />
          </svg>
          <ul className="flex w-full flex-col">
            {site.navigation.map(({ label, href }, i) => (
              <li key={href} className="flex flex-1 items-center" style={{ paddingLeft: `${DEPTHS[i]}%` }}>
                <HomeLink hash={href} onClick={close} aria-current={chapter === href ? "true" : undefined} className="dive-stop">
                  {label}
                </HomeLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-2">
          <TalkLink onClick={close} />
          <ul className="flex gap-5 text-[13px] text-mist">
            {site.links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} className="nav-link py-2 hover:text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

export function Header() {
  const scene = useSyncExternalStore(subscribeToScene, getScene, getServerScene);
  const chapter = chapterOf(scene);
  // The hero makes its entrance first; elsewhere there is nothing to wait for.
  const arrival = usePathname() === "/" ? "3.1s" : "0.5s";
  const [delay] = useState(arrival);

  return (
    <header className="site-header reveal" style={{ animationDelay: delay }}>
      <Waterline />
      <HomeLink hash="#top" aria-label={`${site.name}, back to top`} className="header-mark">
        <HAMark className="h-7 w-auto" />
      </HomeLink>
      <nav aria-label="Main" className="hidden min-[75rem]:block">
        <ul data-chapters className="chapters">
          {site.navigation.map(({ label, href }) => (
            <li key={href}>
              <HomeLink hash={href} aria-current={chapter === href ? "true" : undefined}>
                {label}
              </HomeLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center justify-end gap-5 min-[75rem]:gap-7">
        <SoundToggle />
        <span className="hidden min-[75rem]:block">
          <TalkLink />
        </span>
        <DiveMenu chapter={chapter} />
      </div>
    </header>
  );
}
