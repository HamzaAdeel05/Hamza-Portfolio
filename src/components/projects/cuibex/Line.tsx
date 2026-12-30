"use client";

import { useRef, useState } from "react";
import { setFocus } from "@/lib/journey";
import { Act, goToProgress } from "../Act";
import { Screen } from "../Screen";

/** Each stop: its capture, and the gate of the 3D pipeline it stands at. */
const stops = [
  { name: "Search", gate: 0, file: "map", wide: [1500, 1173], phone: [800, 1023], title: "It begins with a trade and a town.", text: "Deck builders in Savannah: thirteen found, twelve with a place on the map.", alt: "A map of Savannah with a marker for each business, beside a list of them" },
  { name: "Collect", gate: 1, file: "directory", wide: [1500, 713], phone: [800, 1154], title: "Directories add to the list.", text: "Websites collected there are looked over first. One of these four was turned away.", alt: "Four website addresses: two selected and one rejected" },
  { name: "Read", gate: 2, file: "evidence", wide: [1500, 815], phone: [800, 1306], title: "It reads the site, and shows its proof.", text: "Gemini says why a business fits. Every quote is checked word for word against the page.", alt: "The analysis of one website: a relevant prospect, the best-fitting service and two checked quotes" },
  { name: "Sort", gate: 3, file: "results", wide: [1500, 908], title: "Thirteen become ten.", text: "Two have no email address and wait for a person. One isn't a match.", alt: "A table of thirteen businesses: ten qualified, two needing review and one unqualified" },
  { name: "Write", gate: 4, file: "email", wide: [1500, 1445], phone: [800, 1037], title: "A first draft, open to change.", text: "Edit it, ask for another tone or start over. Nothing is rewritten unless someone asks.", alt: "The email editor, with a drafted email and buttons for rewriting it" },
  { name: "Rehearse", gate: 5, file: "campaign", wide: [1500, 364], phone: [800, 749], title: "Then a rehearsal.", text: "A dry run goes through all ten emails and sends none. Going live is a separate button.", alt: "A campaign card: ten of ten complete, with separate buttons for a dry run and for starting live" },
] as const;
const last = stops.length - 1;

export function Line() {
  const row = useRef<HTMLOListElement>(null);
  const [stop, setStop] = useState(0);

  return (
    <Act
      scene="cuibex-line"
      screens={7}
      labelledBy="cuibex-line-title"
      className="line"
      onProgress={(progress) => {
        const element = row.current;
        if (!element) return;
        const items = element.children;
        // It lingers at each stop, then moves on.
        const at = progress * last;
        const whole = Math.min(last - 1, Math.floor(at));
        const t = Math.min(1, Math.max(0, (at - whole - 0.25) / 0.5));
        const place = whole + t * t * (3 - 2 * t);
        const step = (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft;
        element.style.transform = `translate3d(${(-place * step).toFixed(1)}px, 0, 0)`;
        const next = Math.round(place);
        setStop(next);
        if (progress > 0 && progress < 1) setFocus(stops[next].gate, "cuibex-line");
      }}
    >
      <h2 id="cuibex-line-title" className="sr-only">One search, from map to rehearsal</h2>
      <ol ref={row} className="line-row">
        {stops.map((item, i) => {
          const { name, file, wide, title, text, alt } = item;
          const phone = "phone" in item ? item.phone : undefined;
          return (
            <li key={name} data-here={i === stop} aria-hidden={i !== stop}>
              <div className="line-words">
                <h3 className="heading">{title}</h3>
                <p className="body">{text}</p>
              </div>
              <Screen
                wide={{ src: `/projects/cuibex/${file}.webp`, width: wide[0], height: wide[1] }}
                narrow={phone && { src: `/projects/cuibex/${file}-phone.webp`, width: phone[0], height: phone[1] }}
                alt={alt}
                sizes="(min-aspect-ratio: 11/10) 56vw, 88vw"
              />
            </li>
          );
        })}
      </ol>
      <div className="line-foot">
        <div role="group" aria-label="Stops" className="flex flex-wrap gap-x-6 gap-y-1">
          {stops.map(({ name }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === stop} onClick={(event) => goToProgress(event.currentTarget, i / last)}>
              {name}
            </button>
          ))}
        </div>
        <p className="text-sm text-mist">The real CRM, with invented companies.</p>
      </div>
    </Act>
  );
}
