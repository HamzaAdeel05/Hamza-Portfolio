"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { setParam } from "@/lib/journey";
import { Act, goToStep, stepAt } from "../Act";

/** Frames of the real recording. The names and colours of the states are the app's. */
const states = [
  { name: "Camera on", color: "#ffffff", present: 0, text: "Two people sit down in front of it. So far, that is all it knows.", alt: "The camera view: two people, not yet recognised" },
  { name: "Verifying", color: "#a9b8cb", present: 0, text: "Each face gets a frame, and is compared with the eight people enrolled.", alt: "Both faces framed in grey and labelled Verifying" },
  { name: "Please blink", color: "#ffb02e", present: 0, text: "It has a name for both of us. A photograph could get this far, so nobody is marked yet.", alt: "Both faces framed in orange, with their names and the words please blink" },
  { name: "Marked", color: "#35d47b", present: 2, text: "We blinked. Only now does the count move.", alt: "Both faces framed in green, with their names and the word marked" },
];
/** How much of the act a lid needs to close, or to open again. */
const LID = 0.045;

/** The picture and the eye behind it close together, and open on what comes next. */
export function Blink() {
  const view = useRef<HTMLDivElement>(null);
  const [state, setState] = useState(0);

  return (
    <Act
      scene="face-recognition-blink"
      screens={5}
      labelledBy="face-blink-title"
      className="blink"
      onProgress={(progress) => {
        setState(stepAt(progress, states.length));
        const nearest = Math.min(states.length - 1, Math.max(1, Math.round(progress * states.length))) / states.length;
        const t = Math.min(1, Math.abs(progress - nearest) / LID);
        const open = t * t * (3 - 2 * t);
        view.current?.style.setProperty("--open", open.toFixed(3));
        setParam("face-recognition-blink", open / 2);
      }}
    >
      <h2 id="face-blink-title" className="sr-only">From a face to a mark in the register</h2>
      <div ref={view} className="blink-view">
        {states.map(({ name, alt }, i) => (
          <Image key={name} src={`/projects/face/step-${i + 1}.webp`} alt={alt} aria-hidden={i !== state} data-here={i === state} width={1104} height={620} sizes="(min-aspect-ratio: 11/10) 58vw, 130vw" />
        ))}
        <span aria-hidden className="blink-lid" />
        <span aria-hidden className="blink-lid" />
      </div>
      <div className="blink-words">
        <p className="blink-count"><span>{states[state].present}</span> of 8 present</p>
        <div className="blink-states">
          {states.map(({ name, color, text }, i) => (
            <div key={name} data-here={i === state} aria-hidden={i !== state}>
              <h3 className="heading" style={{ color }}>{name}</h3>
              <p className="body mt-3">{text}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="What the software shows" className="flex flex-wrap gap-x-5 gap-y-1">
          {states.map(({ name }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === state} onClick={(event) => goToStep(event.currentTarget, i, states.length)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Act>
  );
}
