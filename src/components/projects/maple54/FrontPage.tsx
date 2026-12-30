"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Act, goToProgress } from "../Act";

const PAGE = { width: 1100, height: 10266 };

/** What to look at, and how far down the page it begins (0 to 1). */
const notes = [
  { name: "Arrive", from: 0, title: "It opens with the visitor's problem.", text: "The first links are written in the visitor's words: I need an SEO team, I need a designer." },
  { name: "Services", from: 0.085, title: "Choose a service, and the page answers.", text: "Lists on the left change what's on the right, for services and for a dozen advertising channels." },
  { name: "Design", from: 0.29, title: "The same idea, laid out differently.", text: "Design services open in the middle of their own grid. Search has its own set of topics below." },
  { name: "Hire", from: 0.54, title: "A talent desk.", text: "Fourteen kinds of developer and designer, each with its own reasons to hire." },
  { name: "Ask", from: 0.79, title: "It ends with people and questions.", text: "Answers unfold in place, before a footer that leads everywhere else." },
];

/** The entire front page, taken from the running site, moving with the scroll. */
export function FrontPage() {
  const strip = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState(0);

  return (
    <Act
      scene="maple54-page"
      screens={6}
      labelledBy="maple54-page-title"
      onProgress={(progress) => {
        const element = strip.current;
        if (!element) return;
        const hidden = element.offsetHeight - element.parentElement!.offsetHeight;
        element.style.transform = `translate3d(0, ${(-progress * hidden).toFixed(1)}px, 0)`;
        setNote(notes.findLastIndex(({ from }) => progress >= from));
      }}
    >
      <h2 id="maple54-page-title" className="sr-only">The front page, top to bottom</h2>
      <div className="maple-window">
        <div ref={strip} className="maple-strip">
          <Image src="/projects/maple54/page.webp" alt="The Maple 54 front page: services, advertising channels, design, search, hiring, AI, and frequently asked questions" {...PAGE} sizes="(min-aspect-ratio: 11/10) 50vw, 90vw" />
        </div>
      </div>
      <div className="maple-notes">
        <div className="relative">
          {notes.map(({ name, title, text }, i) => (
            <div key={name} className="maple-note" data-here={i === note} aria-hidden={i !== note}>
              <h3 className="heading">{title}</h3>
              <p className="body mt-3">{text}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="Parts of the page" className="maple-cues">
          {notes.map(({ name, from }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === note} onClick={(event) => goToProgress(event.currentTarget, from + 0.01)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Act>
  );
}
